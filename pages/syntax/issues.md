#### The Pattern Matching Illusion - Pattern matching looks like it provides type safety, but it only matches **exact structures**:

<div class="grid grid-cols-2 gap-8">
<div>

##### **This looks bulletproof...**
```elixir
def handle_cast({:task_complete, worker_id, result}, state) do
  new_results = [result | state.results]
  new_count = state.count + 1
  check_and_forward(%{state | results: new_results, count: new_count})
end

def handle_cast({:status_update, info}, state) do
  updated_state = Map.put(state, :update, info)
  check_and_forward(updated_state)
end
```

</div>
<div>

##### **Until any of these arrive:**
```elixir
# ALL of these cause FunctionClauseError

# Missing field
{:task_complete, worker_id}

# Extra field  
{:task_complete, worker_id, result, timestamp}

# Case mismatch
{:Task_Complete, worker_id, result}

# String vs atom
{"task_complete", worker_id, result}

# Wrong message name
{:task_done, worker_id, result}
```

</div>
</div>

<div class="text-center mt-6 text-xl font-bold" style="color: white;">
**One wrong field = process crash**
</div>

---

#### Message Protocol Fragility -Small changes and typos become runtime bombs:

<div class="grid grid-cols-2 gap-8">
<div>

##### **Expected Message Formats:**
```elixir
# From Workers (all same handler)
GenServer.cast(:process_5, 
  {:task_complete, "worker_1", %{data: "ok"}})

# From Process 2  
GenServer.cast(:process_5, 
  {:status_update, %{status: :running}})
```

</div>
<div>

##### **Common Violations That Crash:**
```elixir
# All cause FunctionClauseError

# Typo in message name
GenServer.cast(:process_5, 
  {:task_done, "worker_1", "ok"})

# Missing required field
GenServer.cast(:process_5, 
  {:task_complete, "worker_1"})

# Wrong data type
GenServer.cast(:process_5, 
  {:task_complete, 42, "not_a_map"})

# Extra parameter
GenServer.cast(:process_5, 
  {:task_complete, "worker_1", "ok", :extra})
```

</div>
</div>

<div class="bg-red-50 p-4 rounded border-l-4 border-red-500 mt-6" style="color: black;">
**No compiler protection against message protocol violations**
</div>

---

#### State Corruption Risks - Your code makes assumptions about state that can be violated:

<div class="grid grid-cols-2 gap-8">
<div>

##### **Code Assumes State Structure:**
```elixir
def handle_cast({:task_complete, worker_id, result}, state) do
  # Assumes state.count is an integer
  new_count = state.count + 1
  # Assumes state.results is a list
  new_results = [result | state.results]
  check_and_forward(%{state | count: new_count, results: new_results})
end

def ready_to_send?(state) do
  # Assumes state.results is a list and state.count exists
  length(state.results) >= 3 and state.count > 0
end
```

</div>
<div>

##### **State Can Be Corrupted:**
```elixir
# Wrong type for count
state = %{count: "five", results: [1, 2, 3]}
# 💥 ArithmeticError: bad argument in arithmetic expression

# Wrong type for results  
state = %{count: 3, results: "not_a_list"}
# 💥 ArgumentError: argument error

# Missing fields
state = %{wrong: "fields"}
# 💥 KeyError: key :count not found

# Nil values
state = %{count: nil, results: nil}
# 💥 Multiple crashes waiting to happen
```

</div>
</div>

<div class="bg-red-50 p-4 rounded border-l-4 border-red-500 mt-6" style="color: black;">
**No guarantees about state structure integrity across restarts or hot code upgrades**
</div>

---

#### Cross-Process Communication Chaos - Process contracts are invisible and unenforceable:

<div class="grid grid-cols-2 gap-8">
<div>

##### **Process 5 Expects Specific Formats:**
```elixir
# From Process 2 - expects map with :status
def handle_cast({:status_update, info}, state) do
  # Code assumes info.status exists
  current_status = info.status
  log_status(current_status)
  updated_state = Map.put(state, :update, info)
  check_and_forward(updated_state)
end

# From Workers - expects specific worker_id format
def handle_cast({:task_complete, worker_id, result}, state) do
  # Code might use worker_id in string operations
  worker_name = "#{worker_id}_completed"
  Logger.info("Task completed by #{worker_name}")
  new_results = [result | state.results]
  new_count = state.count + 1
  check_and_forward(%{state | results: new_results, count: new_count})
end
```

</div>
<div>

##### **But Other Processes Can Send Anything:**
```elixir
# Process 2 sends wrong format
GenServer.cast(:process_5, 
  {:status_update, "just a string"})
# 💥 KeyError: key :status not found

# Process 2 sends wrong field name  
GenServer.cast(:process_5, 
  {:status_update, %{state: :running}})
# 💥 KeyError: key :status not found

# Worker sends nil worker_id
GenServer.cast(:process_5, 
  {:task_complete, nil, %{data: "ok"}})
# 💥 ArgumentError in string interpolation

# Worker sends integer instead of string
GenServer.cast(:process_5, 
  {:task_complete, 42, %{data: "ok"}})
# Works until string interpolation fails
```

</div>
</div>

<div class="bg-red-50 p-4 rounded border-l-4 border-red-500 mt-6" style="color: black;">
**No way to enforce contracts between processes - each process is an island**
</div>
