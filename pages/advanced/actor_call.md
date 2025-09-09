---
theme: default
background: https://images.unsplash.com/photo-1551434678-e076c223a692?w=1920&h=1080&fit=crop
class: text-center
highlighter: shiki
lineNumbers: false
info: |
  ## actor.call() Deep Dive
  Timeout strategies, performance considerations, and advanced request-response patterns
drawings:
  persist: false
transition: slide-left
title: actor.call() Deep Dive - Type-Safe Request-Response Patterns
mdc: true
---

# Request-Response Deep Dive
## Mastering `actor.call()` for Production Systems

Timeout strategies, performance optimization, and advanced patterns

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer" hover="bg-white bg-opacity-10">
    Let's dive deep into actor.call()! <carbon:arrow-right class="inline"/>
  </span>
</div>

---

# Understanding actor.call()

## The Synchronous Bridge in an Asynchronous World

<div class="grid grid-cols-2 gap-8 mt-8">

<div>

### **What happens under the hood**
```gleam
actor.call(subject, waiting: 1000, sending: Get)
```

1. **Create reply subject** automatically
2. **Send message** with reply subject included  
3. **Block and wait** for response
4. **Handle timeout** if no response
5. **Return typed result** to caller

</div>

<div>

### **Type-safe guarantees**
- ✅ **Request type** matches actor's message type
- ✅ **Response type** inferred from reply subject
- ✅ **Timeout handling** built into return type
- ✅ **No runtime surprises** - all verified at compile time

</div>

</div>

<div class="mt-8 p-4 bg-blue-50 rounded">
<strong>🎯 Key Insight:</strong> actor.call() is synchronous message passing with compile-time safety
</div>

---

# Timeout Strategies

## Choosing the Right Timeout for Different Scenarios

<div class="grid grid-cols-3 gap-6">

<div class="p-4 bg-green-50 rounded-lg">

### **Fast Operations**
```gleam
// Quick database lookups
let user = actor.call(
  db_actor,
  waiting: 100,
  sending: GetUser(user_id)
)
```
**50-500ms**  
Cache hits, memory lookups

</div>

<div class="p-4 bg-yellow-50 rounded-lg">

### **Medium Operations**
```gleam
// API calls, disk I/O
let data = actor.call(
  api_actor,
  waiting: 5000,
  sending: FetchData(endpoint)
)
```
**1-10 seconds**  
Network requests, file operations

</div>

<div class="p-4 bg-red-50 rounded-lg">

### **Long Operations**
```gleam
// Heavy processing
let report = actor.call(
  processor,
  waiting: 60_000,
  sending: GenerateReport(params)
)
```
**30+ seconds**  
Data processing, batch jobs

</div>

</div>

---

# Timeout Error Handling

## Graceful Degradation with Proper Error Handling

```gleam
pub type DatabaseError {
  Timeout
  ConnectionFailed
  QueryError(String)
}

// Robust error handling pattern
fn get_user_with_fallback(user_id: Int) -> Result(User, DatabaseError) {
  case actor.call(primary_db, waiting: 2000, sending: GetUser(user_id)) {
    Ok(user) -> Ok(user)
    Error(CallTimeout(_)) -> {
      // Try backup database
      case actor.call(backup_db, waiting: 5000, sending: GetUser(user_id)) {
        Ok(user) -> Ok(user)
        Error(CallTimeout(_)) -> Error(Timeout)
        Error(other) -> Error(ConnectionFailed)
      }
    }
    Error(other) -> Error(QueryError("Primary DB failed"))
  }
}
```

---

# Circuit Breaker Pattern

## Protecting Against Cascade Failures

```gleam
pub type CircuitState {
  Closed    // Normal operation
  Open      // Failing, reject calls
  HalfOpen  // Testing recovery
}

pub type CircuitBreakerActor {
  CircuitBreakerActor(
    state: CircuitState,
    failure_count: Int,
    last_failure: Int,
    failure_threshold: Int,
    recovery_timeout: Int
  )
}

fn call_with_circuit_breaker(
  circuit: Subject(CircuitMessage),
  target: Subject(TargetMessage),
  message: TargetMessage,
  timeout: Int
) -> Result(Response, CircuitError) {
  case actor.call(circuit, waiting: 100, sending: CheckState) {
    Open -> Error(CircuitOpen)
    Closed | HalfOpen -> {
      case actor.call(target, waiting: timeout, sending: message) {
        Ok(response) -> {
          actor.send(circuit, RecordSuccess)
          Ok(response)
        }
        Error(_) -> {
          actor.send(circuit, RecordFailure)
          Error(CallFailed)
        }
      }
    }
  }
}
```

---

# Performance Considerations

## When to Use actor.call() vs Async Messaging

<div class="grid grid-cols-2 gap-8">

<div>

### **Use actor.call() when:**
- ✅ **Need the response** to continue
- ✅ **Sequential operations** required
- ✅ **User-facing requests** where you must wait
- ✅ **Configuration/setup** operations
- ✅ **Health checks** and status queries

### **Example:**
```gleam
// Must have user data to proceed
let user = actor.call(db, waiting: 1000, sending: GetUser(id))
let permissions = calculate_permissions(user)
render_dashboard(user, permissions)
```

</div>

<div>

### **Avoid actor.call() when:**
- ❌ **Fire-and-forget** operations
- ❌ **Bulk operations** with many calls
- ❌ **Background processing** 
- ❌ **Event notifications**
- ❌ **High-throughput** scenarios

### **Better async approach:**
```gleam
// Don't wait for each notification
list.each(users, fn(user) {
  actor.send(notifier, SendEmail(user.email, message))
})

// Process results asynchronously
actor.send(processor, ProcessBatch(items))
```

</div>

</div>

---

# Bulk Operations Pattern

## Efficient Handling of Multiple Requests

<div class="grid grid-cols-2 gap-8">

<div>

### **❌ Inefficient: Sequential Calls**
```gleam
// This blocks on each call
let users = list.map(user_ids, fn(id) {
  actor.call(db, waiting: 1000, sending: GetUser(id))
})
// Takes 1000ms × number of users!
```

</div>

<div>

### **✅ Efficient: Batch Operations**
```gleam
// Send one request for all users
let users = actor.call(
  db, 
  waiting: 5000, 
  sending: GetUsers(user_ids)
)

// Or use async + collect pattern
list.each(user_ids, fn(id) {
  actor.send(collector, RequestUser(id))
})
let users = actor.call(
  collector, 
  waiting: 5000, 
  sending: GetResults
)
```

</div>

</div>

---

# Advanced Pattern: Request Pooling

## Combining Multiple Requests for Efficiency

```gleam
pub type PoolMessage {
  Request(query: String, reply: Subject(Result(Data, Error)))
  Flush
}

pub type RequestPool {
  RequestPool(
    pending: List(#(String, Subject(Result(Data, Error)))),
    last_flush: Int,
    batch_size: Int,
    max_wait_ms: Int
  )
}

fn handle_pool_message(pool: RequestPool, message: PoolMessage) -> actor.Next(RequestPool, PoolMessage) {
  case message {
    Request(query, reply) -> {
      let new_pending = [#(query, reply), ..pool.pending]
      let updated_pool = RequestPool(..pool, pending: new_pending)
      
      case list.length(new_pending) >= pool.batch_size {
        True -> {
          flush_batch(updated_pool)
          actor.continue(RequestPool(..updated_pool, pending: []))
        }
        False -> actor.continue(updated_pool)
      }
    }
    
    Flush -> {
      flush_batch(pool)
      actor.continue(RequestPool(..pool, pending: []))
    }
  }
}
```

---

# Advanced Pattern: Result Caching

## Smart Caching with TTL and Invalidation

```gleam
pub type CacheMessage {
  Get(key: String, reply: Subject(Option(CachedValue)))
  Set(key: String, value: CachedValue, ttl_ms: Int)
  Invalidate(key: String)
  Cleanup  // Remove expired entries
}

pub type CachedValue {
  CachedValue(data: String, expires_at: Int)
}

// Smart cached call pattern
fn cached_call(
  cache: Subject(CacheMessage),
  target: Subject(TargetMessage), 
  key: String,
  message: TargetMessage,
  ttl_ms: Int
) -> Result(Response, Error) {
  // Check cache first
  case actor.call(cache, waiting: 100, sending: Get(key)) {
    Ok(Some(cached)) -> Ok(cached.data)
    Ok(None) -> {
      // Cache miss - call target
      case actor.call(target, waiting: 5000, sending: message) {
        Ok(response) -> {
          actor.send(cache, Set(key, response, ttl_ms))
          Ok(response)
        }
        Error(e) -> Error(e)
      }
    }
    Error(_) -> {
      // Cache unavailable - direct call
      actor.call(target, waiting: 5000, sending: message)
    }
  }
}
```

---

# Advanced Pattern: Request Deduplication

## Avoiding Duplicate Work for Identical Requests

```gleam
pub type DedupeMessage {
  Request(key: String, request: TargetMessage, reply: Subject(Result(Response, Error)))
  Complete(key: String, result: Result(Response, Error))
}

pub type DedupeState {
  DedupeState(
    in_flight: dict.Dict(String, List(Subject(Result(Response, Error)))),
    target: Subject(TargetMessage)
  )
}

fn handle_dedupe(state: DedupeState, message: DedupeMessage) -> actor.Next(DedupeState, DedupeMessage) {
  case message {
    Request(key, request, reply) -> {
      case dict.get(state.in_flight, key) {
        Ok(existing_replies) -> {
          // Request already in flight - add to waiting list
          let updated_replies = [reply, ..existing_replies]
          let updated_in_flight = dict.insert(state.in_flight, key, updated_replies)
          actor.continue(DedupeState(..state, in_flight: updated_in_flight))
        }
        Error(Nil) -> {
          // First request for this key - start it
          let updated_in_flight = dict.insert(state.in_flight, key, [reply])
          actor.send(state.target, request)
          actor.continue(DedupeState(..state, in_flight: updated_in_flight))
        }
      }
    }
    
    Complete(key, result) -> {
      case dict.get(state.in_flight, key) {
        Ok(replies) -> {
          // Send result to all waiting callers
          list.each(replies, fn(reply) { process.send(reply, result) })
          let updated_in_flight = dict.delete(state.in_flight, key)
          actor.continue(DedupeState(..state, in_flight: updated_in_flight))
        }
        Error(Nil) -> actor.continue(state)
      }
    }
  }
}
```

---

# Performance Best Practices

## Optimizing Request-Response Patterns

<div class="grid grid-cols-2 gap-8">

<div>

### **Do:**
- ✅ **Set appropriate timeouts** for operation type
- ✅ **Use batch operations** for multiple requests
- ✅ **Implement circuit breakers** for external services
- ✅ **Cache frequently requested data**
- ✅ **Deduplicate identical requests**
- ✅ **Monitor call latencies** and success rates

</div>

<div>

### **Don't:**
- ❌ **Chain many sequential calls** without need
- ❌ **Use very short timeouts** for network operations
- ❌ **Ignore timeout errors** - handle gracefully
- ❌ **Call actors in tight loops** without batching
- ❌ **Forget to profile** call patterns under load

</div>

</div>

---

# Monitoring and Observability

## Tracking Request-Response Performance

```gleam
// Instrumented call wrapper
fn monitored_call(
  subject: Subject(message),
  timeout: Int,
  message_fn: fn(Subject(reply)) -> message,
  operation_name: String
) -> Result(reply, CallError) {
  let start_time = get_timestamp()
  
  case actor.call(subject, waiting: timeout, sending: message_fn) {
    Ok(result) -> {
      let duration = get_timestamp() - start_time
      metrics.record_success(operation_name, duration)
      Ok(result)
    }
    Error(CallTimeout(_)) -> {
      metrics.record_timeout(operation_name, timeout)
      Error(Timeout)
    }
    Error(other) -> {
      metrics.record_error(operation_name, other)
      Error(CallFailed)
    }
  }
}

// Usage
let user = monitored_call(
  db_actor,
  1000,
  fn(reply) { GetUser(user_id, reply) },
  "database.get_user"
)
```

---


