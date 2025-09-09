---
theme: default
background: https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&h=1080&fit=crop
class: text-center
highlighter: shiki
lineNumbers: false
info: |
  ## Gleam OTP Subjects
  Understanding how to create and use subjects in Gleam's type-safe actor system
drawings:
  persist: false
transition: slide-left
title: Gleam OTP Subjects - Creating and Using
mdc: true
---

# Gleam OTP Subjects
## Creating and Using Type-Safe Communication Channels

Understanding the foundation of Gleam's actor model

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer" hover="bg-white bg-opacity-10">
    Let's explore subjects! <carbon:arrow-right class="inline"/>
  </span>
</div>

---

# What Are Subjects?

Subjects are **typed communication channels** that enable safe message passing between processes.

<div class="grid grid-cols-2 gap-8 mt-8">

<div>

## Key Properties
- **Type-safe**: Only accept specific message types
- **Process-owned**: Each subject belongs to one process
- **Compile-time verified**: No runtime message errors
- **Reference-based**: Use Erlang references internally

</div>

<div>

## Two Types of Subjects

```gleam
pub opaque type Subject(message) {
  // Anonymous subject (PID + Reference)
  Subject(owner: Pid, tag: Reference)
  
  // Named subject (registered name)
  NamedSubject(name: Name(message))
}
```

</div>

</div>

---

# Creating Anonymous Subjects

The most common way to create subjects for inter-process communication.

```gleam {all|2-4|6-8|10-12}
import gleam/erlang/process

// Create a new subject for this process
let my_subject = process.new_subject()
// Type: Subject(a) - can accept any message type initially

// Send messages to the subject
process.send(my_subject, "Hello, World!")
process.send(my_subject, 42)

// The subject becomes typed based on usage
// Now it's Subject(String) or Subject(Int)
let typed_subject: Subject(String) = process.new_subject()
```

<div class="mt-6 p-4 bg-blue-50 rounded">
<strong>💡 Key Point:</strong> Subjects are typed by their message parameter, ensuring only valid messages can be sent.
</div>

---

# Receiving Messages from Subjects

Use `process.receive()` to get messages from your own subjects.

```gleam {all|1-3|5-9|11-15}
// Create a subject and send ourselves a message
let subject = process.new_subject()
process.send(subject, "Hello from myself!")

// Receive the message (blocking)
case process.receive(subject, within: 1000) {
  Ok(message) -> io.println("Received: " <> message)
  Error(Nil) -> io.println("Timeout - no message received")
}

// Only the owning process can receive!
// Other processes can only send to this subject
spawn(fn() {
  // This would be a compile error - can't receive from another process's subject
  // process.receive(subject, within: 1000)  // ❌ Won't compile
})
```

---

# Creating Named Subjects

Named subjects allow process discovery through registered names.

```gleam {all|2-4|6-8|10-14|16-18}
import gleam/erlang/process
// Create a name (do this at startup, never dynamically!)
let worker_name = process.new_name("worker_process")

// Register this process with the name
let named_subject = process.named_subject(worker_name)

// Other processes can send to the named subject
spawn(fn() {
  // Look up the named subject
  case process.named_subject_lookup(worker_name) {
    Ok(subject) -> process.send(subject, "Hello named process!")
    Error(Nil) -> io.println("Process not found")
  }
})

// Receive messages normally
case process.receive(named_subject, within: 1000) {
  Ok(msg) -> io.println("Named process got: " <> msg)
  Error(Nil) -> io.println("No message")
}
```

<div class="mt-4 p-4 bg-yellow-50 rounded">
<strong>⚠️ Warning:</strong> Never create names dynamically! Names are Erlang atoms and too many will crash the VM.
</div>

---

# Practical Example: Simple Counter

Let's build a counter process that accepts increment and get commands.

```gleam {all|1-5|7-18|20-27}
// Define our message types
pub type CounterMessage {
  Increment
  GetCount(reply_to: Subject(Int))
  Shutdown
}

// Counter process loop
fn counter_loop(count: Int, subject: Subject(CounterMessage)) {
  case process.receive(subject, within: 5000) {
    Ok(Increment) -> {
      counter_loop(count + 1, subject)
    }
    Ok(GetCount(reply_to)) -> {
      process.send(reply_to, count)
      counter_loop(count, subject)
    }
    Ok(Shutdown) -> {
      io.println("Counter shutting down with final count: " <> int.to_string(count))
    }
    Error(Nil) -> counter_loop(count, subject)  // Timeout, continue
  }
}

// Start the counter
pub fn start_counter() -> Subject(CounterMessage) {
  let subject = process.new_subject()
  spawn(fn() { counter_loop(0, subject) })
  subject
}
```

---

# Using the Counter

Now let's see how to interact with our counter process.

```gleam {all|2-4|6-8|10-15|17-18}
pub fn main() {
  // Start our counter process
  let counter = start_counter()

  // Send some increment messages
  process.send(counter, Increment)
  process.send(counter, Increment)
  process.send(counter, Increment)

  // Get the current count
  let reply_subject = process.new_subject()
  process.send(counter, GetCount(reply_subject))
  
  case process.receive(reply_subject, within: 1000) {
    Ok(count) -> io.println("Current count: " <> int.to_string(count))
    Error(Nil) -> io.println("Failed to get count")
  }

  // Shutdown the counter
  process.send(counter, Shutdown)
}
```

<div class="mt-6 p-4 bg-green-50 rounded">
<strong>✅ Output:</strong> Current count: 3<br/>Counter shutting down with final count: 3
</div>

---

# BEAM VM: The Actor Model Architecture

```mermaid
graph TD
    subgraph schedulers ["BEAM VM Schedulers"]
        S1["<b>Scheduler 1</b><br/>(CPU Core 1)"]
        S2["<b>Scheduler 2</b><br/>(CPU Core 2)"]
        S3["<b>Scheduler 3</b><br/>(CPU Core 3)"]
    end
    
    subgraph processpool ["Process Pool - Millions of Lightweight Actors"]
        subgraph active ["Active Processes"]
            P1["<b>Process 1</b>"]
            P2["<b>Process 2</b>"]
            P3["<b>Process 3</b>"]
        end
        
        subgraph more ["More Processes"]
            P4["<b>Process 4</b>"]
            P5["<b>Process 5</b>"]
        end
        
        subgraph workers ["Workers"]
            W1["<b>Worker 1</b>"]
            W2["<b>Worker 2</b>"]
            W3["<b>Worker 3</b>"]
        end
    end
    
    schedulers --- processpool
    
    %% Scheduler assignments
    S3 -.-> P1
    S1 -.-> W1
    S1 -.-> W2
    S1 -.-> W3
    S1 -.-> P4
    S2 -.-> P5
    S2 -.-> P2
    S3 -.-> P3
    
    %% Message flow
    P1 --> P3
    W1 --> P5
    W2 --> P5
    W3 --> P5
    P4 --> P5
    P2 --> P3
    P5 --> P3
    
    style schedulers fill:#1e293b,stroke:#000000,stroke-width:4px,color:#ffffff
    style processpool fill:#0f172a,stroke:#000000,stroke-width:4px,color:#ffffff
    style active fill:#334155,stroke:#000000,stroke-width:3px,color:#ffffff
    style more fill:#334155,stroke:#000000,stroke-width:3px,color:#ffffff
    style workers fill:#334155,stroke:#000000,stroke-width:2px,color:#ffffff
    
    style S1 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    style S2 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    style S3 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    
    style P1 fill:#ffffff,stroke:#1e40af,stroke-width:4px,color:#000000
    style P2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style P3 fill:#ffffff,stroke:#0FFF00, stroke-width:4px,color:#000000
    style P4 fill:#ffffff,stroke:#7c3aed,stroke-width:4px,color:#000000
    style P5 fill:#ffffff,stroke:#FFFF00,stroke-width:4px,color:#000000
    
    style W1 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W3 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    
    %% Line styling - scheduler assignments (dotted, black)
    linkStyle 1 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 2 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 3 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 4 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 5 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 6 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 7 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 8 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    
    linkStyle 9 stroke:#008000,stroke-width:5px
    linkStyle 10 stroke:#008000,stroke-width:5px
    linkStyle 11 stroke:#008000,stroke-width:5px
    linkStyle 12 stroke:#008000,stroke-width:5px
    linkStyle 13 stroke:#008000,stroke-width:5px
    linkStyle 14 stroke:#008000,stroke-width:5px
    linkStyle 15 stroke:#008000,stroke-width:5px
```

<div class="grid grid-cols-2 gap-1 mt-1 text-xs">
<div class="text-center">
**Dotted lines**: Scheduler work assignment
</div>
<div class="text-center">
**Solid arrows**: Message passing between processes
</div>
</div>

<div class="text-center mt-2 text-sm font-semibold text-blue-600">
**Key Insight**: Each process failure is isolated → System remains stable
</div>

---

# Next: Advanced Type-Safe Patterns

## 🏗️ Actor Framework
**Structured processes** with typed state management and builder patterns for safe actor construction

## 🔄 Request-Response with `actor.call()`
**Compile-time guarantees** for synchronous communication and typed RPC that eliminates runtime errors

## 📡 Message Selectors
**Type-safe multi-subject** message handling with transformation and non-blocking patterns

<div class="mt-12 text-center">
<span class="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer" hover="bg-blue-700">
Ready for the advanced stuff! 🎯
</span>
</div>

---

# Quick Reference

```gleam
// Creating subjects
let subject = process.new_subject()                    // Anonymous
let named = process.named_subject(process.new_name("worker")) // Named

// Sending messages  
process.send(subject, message)                         // Fire and forget

// Receiving messages
case process.receive(subject, within: 1000) {          // Blocking receive
  Ok(msg) -> // handle message
  Error(Nil) -> // timeout
}

// Named subject lookup
case process.named_subject_lookup(name) {
  Ok(subject) -> // found it
  Error(Nil) -> // not registered
}

// Process spawning
spawn(fn() { 
  // process code here
})
```
