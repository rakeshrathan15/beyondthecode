---
title: ThreadPoolExecutor fills the queue before adding threads
summary: Why maxPoolSize often never kicks in, and how to size a pool that degrades gracefully under load.
date: 2026-10-12
category: Java Concurrency
difficulty: Advanced
tags: [java, concurrency, executors, performance]
playground: thread-pool
hero: pool-order
---

## What problem are we solving?

You configure a pool with `corePoolSize = 2` and `maxPoolSize = 4`, expecting four threads under load. In production you only ever see two, while tasks pile up waiting. Slide to 6 tasks in the figure above: the extra threads start only once the queue is full.

> **Analogy:** A bank with two permanent cashiers and a waiting area with three chairs. When customers arrive, the manager fills the chairs *before* calling in temporary cashiers. Only when every chair is taken do the temps come in, and when they are busy too, customers are turned away.

## The order is core, queue, max

On every `execute(task)`, `ThreadPoolExecutor` decides in this order:

1. Fewer than `corePoolSize` threads? **Start a new thread**, even if others are idle.
2. Otherwise, try to **put the task in the queue**.
3. Queue full? Start a new thread, up to `maxPoolSize`.
4. Already at `maxPoolSize`? **Reject** the task.

## The unbounded queue trap

```compare-java
// Queue capacity Integer.MAX_VALUE: max is never used,
// a traffic spike becomes an OutOfMemoryError
ExecutorService pool = Executors.newFixedThreadPool(4);
=====
// Bounded queue: the pool grows to 16, then pushes back
var pool = new ThreadPoolExecutor(
    4, 16, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),
    new ThreadPoolExecutor.CallerRunsPolicy());
```

> **Common mistake:** Assuming Spring's executor is bounded. `ThreadPoolTaskExecutor` defaults its queue capacity to `Integer.MAX_VALUE`, and Spring Boot's auto-configured executor uses 8 core threads with an unbounded queue. Set `spring.task.execution.pool.queue-capacity` if you rely on `max-size`.

## What happens when everything is full

| Policy | What happens |
|---|---|
| `AbortPolicy` (default) | Throws `RejectedExecutionException` |
| `CallerRunsPolicy` | The submitting thread runs the task itself, which slows the producer down |
| `DiscardPolicy` | Silently drops the new task |
| `DiscardOldestPolicy` | Drops the oldest queued task and retries |

Threads above the core size are terminated after `keepAliveTime` with no work, so the pool shrinks back after a spike.

> **Deep dive: Where do virtual threads fit?**
> For blocking I/O on Java 21+, `Executors.newVirtualThreadPerTaskExecutor()` creates a cheap virtual thread per task, so most pool sizing goes away. Protect slow downstream systems with a `Semaphore` that limits concurrent calls, instead of a pool size.

## When to use what

| Workload | Choice |
|---|---|
| CPU-bound work | Fixed pool of about the number of cores, bounded queue |
| Blocking I/O on Java 21+ | Virtual threads plus a semaphore |
| Bursty background jobs | Bounded queue with `CallerRunsPolicy` |

> **Interview takeaway:** Core threads first, then the queue, then extra threads up to max, then rejection. An unbounded queue means max is never reached and memory becomes the limit. Bound the queue and choose a rejection policy deliberately.
