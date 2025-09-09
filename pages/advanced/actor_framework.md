---
theme: default
background: https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1920&h=1080&fit=crop
class: text-center
highlighter: shiki
lineNumbers: false
info: |
  ## Gleam Actor Framework
  Advanced type-safe patterns with structured processes and builder patterns
drawings:
  persist: false
transition: slide-left
title: Gleam Actor Framework - Type-Safe Structured Processes
mdc: true
---

# Actor Framework
## Beyond Raw Subjects - Structured Type-Safe Processes

Moving from manual process management to structured actors with built-in patterns

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer" hover="bg-white bg-opacity-10">
    Show me the Actor framework! <carbon:arrow-right class="inline"/>
  </span>
</div>

---

# What is the Actor Framework?

The Actor framework provides **higher-level abstractions** over raw subjects and processes.

<div class="grid grid-cols-2 gap-8 mt-8">

<div>

## **Raw Subjects** (What we've seen)
```gleam
// Manual process management
let subject = process.new_subject()
process.spawn(fn() {
  counter_loop(0, subject)
})
```

**You handle everything yourself**

</div>

<div>

## **Actor Framework** (Higher level)
```gleam
// Structured actor with builder pattern
let assert Ok(actor) = 
  actor.new(0)
  |> actor.on_message(handle_message)
  |> actor.start
```

**Framework manages the complexity**

</div>

</div>

---

# Actor Builder Pattern

<div class="text-center mb-8">

## Simple Counter Actor

</div>

```gleam
// Message types (same as before)
pub type CounterMessage {
  Increment
  Get(reply_with: Subject(Int)) 
  Shutdown
}

// Builder pattern construction
pub fn start_counter() -> Result(Subject(CounterMessage), actor.StartError) {
  actor.new(0)                           // Initial state
  |> actor.on_message(handle_message)    // Message handler  
  |> actor.start                         // Start the actor
}
```

<div class="mt-6 p-4 bg-blue-50 rounded">
<strong>✅ Key Benefits:</strong> Composable construction, type-safe initialization, error handling built-in
</div>

---

# Actor.Next - State Transitions

<div class="grid grid-cols-3 gap-4 mb-6">

<div class="p-3 bg-green-50 rounded text-center">

### `continue(state)`
**Keep running**

</div>

<div class="p-3 bg-red-50 rounded text-center">

### `stop()`
**Graceful exit**

</div>

<div class="p-3 bg-yellow-50 rounded text-center">

### `stop_abnormal(reason)`
**Error termination**

</div>

</div>

```gleam
fn handle_message(state: Int, message: CounterMessage) -> actor.Next(Int, CounterMessage) {
  case message {
    Increment -> actor.continue(state + 1)
    Get(reply) -> {
      process.send(reply, state)
      actor.continue(state)
    }
    Shutdown -> actor.stop()
  }
}
```

<div class="mt-4 p-3 bg-green-50 rounded text-sm">
<strong>🎯 Explicit Control:</strong> Compiler ensures you handle all state transitions
</div>

---

# Type-Safe Request-Response

## `actor.call()` provides compile-time guaranteed RPC

<div class="grid grid-cols-2 gap-8">

<div>

### **Function Signature**
```gleam
pub fn call(
  subject: Subject(message),
  waiting timeout: Int,
  sending make_message: fn(Subject(reply)) -> message,
) -> reply
```

</div>

<div>

### **Usage Example**
```gleam
let count = actor.call(
  counter_subject,
  waiting: 1000,
  sending: fn(reply) { Get(reply) }
)
```

</div>

</div>

<div class="mt-8 p-4 bg-green-50 rounded">
<strong>✅ Compile-time guarantees:</strong> Correct message type, proper reply handling, timeout management
</div>

---

# Advanced Features Overview

<div class="grid grid-cols-2 gap-8">

<div>

## **Custom Initializers**

```gleam
actor.new_with_initialiser(5000, fn(subject) {
  // Setup resources first
  let database = connect_to_db()
  let state = AppState(db: database)
  
  actor.initialised(state)
  |> actor.on_message(handle_message)
  |> actor.returning(subject)
  |> Ok
})
```

**Initialize resources before starting**

</div>

<div>

## **Custom Selectors**

```gleam
actor.new_with_selector(fn(subject) {
  let selector = process.new_selector()
  |> process.selecting(subject, UserMessage)
  |> process.selecting_system_messages(SystemMessage)
  
  // Handle multiple message sources
})
```

**Handle multiple message sources**

</div>

</div>

---

### Real-World Example: File Processor

<div class="text-center mb-6">

## Core Message Types

</div>

```gleam
pub type FileMessage {
  ProcessFile(path: String, reply: Subject(Result(String, String)))
  GetStats(reply: Subject(ProcessorStats))
  ClearStats
  Shutdown
}

pub type ProcessorStats {
  ProcessorStats(files_processed: Int, total_size: Int)
}
```

<div class="mt-8 text-center">
<span @click="$slidev.nav.next" class="px-3 py-2 bg-blue-600 text-white rounded cursor-pointer" hover="bg-blue-700">
See the implementation →
</span>
</div>

---

### File Processor: Message Handler

```gleam
fn handle_file_message(
  state: ProcessorState, 
  message: FileMessage
) -> actor.Next(ProcessorState, FileMessage) {
  case message {
    ProcessFile(path, reply) -> {
      case process_file(path, state.temp_dir) {
        Ok(result) -> {
          process.send(reply, Ok(result))
          actor.continue(update_stats(state, path))
        }
        Error(error) -> {
          process.send(reply, Error(error))
          actor.continue(state)
        }
      }
    }
    
    GetStats(reply) -> {
      process.send(reply, state.stats)
      actor.continue(state)
    }
    
    ClearStats -> actor.continue(reset_stats(state))
    Shutdown -> actor.stop()
  }
}
```

---

### Using the File Processor

```gleam
// Start the actor
let assert Ok(processor) = start_file_processor("/tmp/gleam", 10_000_000)

// Process a file synchronously  
let result = actor.call(
  processor,
  waiting: 30_000,
  sending: fn(reply) { ProcessFile("data.csv", reply) }
)

case result {
  Ok(content) -> io.println("Processed: " <> content)
  Error(error) -> io.println("Failed: " <> error)
}

// Get statistics
let stats = actor.call(processor, waiting: 1000, sending: GetStats)
io.println("Files processed: " <> int.to_string(stats.files_processed))
```

---

# Actor Framework Benefits

<div class="grid grid-cols-2 gap-8">

<div>

## **Structured Patterns**

- ✅ **Builder pattern** - composable construction
- ✅ **State transitions** - explicit lifecycle control  
- ✅ **Request-response** - built-in call/reply
- ✅ **Resource management** - custom initializers
- ✅ **Error handling** - graceful vs abnormal termination

</div>

<div>

## **Type Safety**

- ✅ **Compile-time verification** - no runtime message errors
- ✅ **Exhaustive matching** - handle all state transitions
- ✅ **Type-safe RPC** - guaranteed request/response types
- ✅ **Integration ready** - works with supervision trees

</div>

</div>

<div class="mt-8 text-center text-lg font-semibold text-blue-600">
**Actor Framework = Raw Subject power + Structured patterns + Type safety**
</div>

---

# When to Choose Each Approach

<div class="grid grid-cols-3 gap-6">

<div class="text-center p-6 bg-blue-50 rounded-lg">

### **Raw Subjects**
<div class="text-4xl mb-4">🔧</div>

**Use for:**
- Learning OTP concepts
- Maximum control needed
- Custom routing
- Performance critical

</div>

<div class="text-center p-6 bg-green-50 rounded-lg">

### **Actor Framework**
<div class="text-4xl mb-4">🏗️</div>

**Use for:**
- Production applications
- Standard patterns
- Team development  
- Maintainable code

</div>

<div class="text-center p-6 bg-purple-50 rounded-lg">

### **Both Together**
<div class="text-4xl mb-4">⚡</div>

**Use for:**
- Complex applications
- Mixed requirements
- Best of both worlds

</div>

</div>

---

# Next: Request-Response Deep Dive

## 🔄 Coming Up: `actor.call()` Patterns
- **Timeout strategies** and error handling
- **Performance considerations** for synchronous calls
- **Advanced request-response** patterns

<div class="mt-12 text-center">
<span class="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer" hover="bg-blue-700">
Continue to Request-Response patterns! 🚀
</span>
</div>
