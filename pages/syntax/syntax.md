# Module Definition: Process 5
<div class="grid grid-cols-2 gap-8">
<div>

## **Erlang**
```erlang
-module(process_5).
-behaviour(gen_server).
-export([start_link/0]).
start_link() ->
    gen_server:start_link(
        {local, process_5}, 
        ?MODULE, 
        #{results => [], count => 0}, 
        []
    ).
```

</div>
<div>

## **Elixir**
```elixir
defmodule Process5 do
  use GenServer
  def start_link(_opts) do
    GenServer.start_link(
      __MODULE__, 
      %{results: [], count: 0}, 
      name: :process_5
    )
  end
end
```

</div>
</div>

---

# Message Handling: Multiple Message Types
<div class="grid grid-cols-2 gap-8">
<div>

## **Erlang**
```erlang
%% From Workers
handle_cast({task_complete, WorkerId, Result}, State) ->
    NewResults = [Result | maps:get(results, State)],
    NewCount = maps:get(count, State) + 1,
    NewState = State#{results => NewResults, count => NewCount},
    check_and_forward(NewState);

%% From Process 2
handle_cast({status_update, Info}, State) ->
    Updated = State#{update => Info},
    check_and_forward(Updated).
```

</div>
<div>

## **Elixir**
```elixir
# From Workers
def handle_cast({:task_complete, worker_id, result}, state) do
  new_results = [result | state.results]
  new_count = state.count + 1
  new_state = %{state | results: new_results, count: new_count}
  check_and_forward(new_state)
end

# From Process 2
def handle_cast({:status_update, info}, state) do
  updated_state = Map.put(state, :update, info)
  check_and_forward(updated_state)
end
```

</div>
</div>

---

# Forward Logic: Aggregation Complete
<div class="grid grid-cols-2 gap-8">
<div>

## **Erlang**
```erlang
check_and_forward(State) ->
    case ready_to_send(State) of
        true -> 
            gen_server:cast(process_3, {batch_ready, State}),
            {noreply, reset_state()};
        false -> 
            {noreply, State}
    end.
ready_to_send(State) ->
    Results = maps:get(results, State),
    Count = maps:get(count, State),
    length(Results) >= 3 andalso Count > 0.
reset_state() ->
    #{results => [], count => 0}.
```

</div>
<div>

## **Elixir**
```elixir
defp check_and_forward(state) do
  if ready_to_send?(state) do
    GenServer.cast(:process_3, {:batch_ready, state})
    {:noreply, reset_state()}
  else
    {:noreply, state}
  end
end
defp ready_to_send?(state) do
  length(state.results) >= 3 and state.count > 0
end
defp reset_state do
  %{results: [], count: 0}
end
```

</div>
</div>

<div class="text-center mt-8 text-lg font-bold" style="color: white;">
**Same aggregation logic, same runtime type risks in both languages**
</div>
