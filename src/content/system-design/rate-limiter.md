---
title: Design a rate limiter
summary: Token buckets, where to enforce limits, and keeping counts correct across many instances.
date: 2026-12-01
category: Building blocks
difficulty: Intermediate
tags: [rate-limiting, redis, api-gateway]
interactive: token-bucket
---

## Requirements

- Limit each API key to an average rate, for example 5 requests per second, while allowing short bursts.
- Answer rejected calls with `429 Too Many Requests` and a `Retry-After` header.
- Work across many application instances, adding less than a few milliseconds per request.

## Choosing an algorithm

| Algorithm | Behaviour | Trade-off |
|---|---|---|
| Fixed window | Count per calendar second or minute | Allows double the rate at window edges |
| Sliding window log | Store every timestamp | Exact, but memory grows with traffic |
| Sliding window counter | Weighted blend of two windows | Close approximation, cheap |
| **Token bucket** | Tokens refill at a steady rate up to a capacity | Allows bursts up to the capacity, simple state |

A token bucket needs only two values per client: the current token count and the last refill time. Try it in the simulator above: a burst drains the bucket, then requests succeed again at the refill rate.

## Where to enforce it

- **API gateway** (Spring Cloud Gateway, Nginx, a cloud gateway): rejects traffic before it reaches services. The default choice for per-client limits.
- **Inside the service** (Resilience4j `RateLimiter`, Bucket4j): useful for limits on specific expensive operations.

## Distributed counting

With several instances, each one keeping its own bucket multiplies the real limit. Keep the bucket in Redis and update it atomically with a Lua script, so the read, refill and decrement happen as one operation:

```text
tokens = min(capacity, tokens + (now - last_refill) * rate)
if tokens >= 1: tokens -= 1, allow
else: reject, retry_after = (1 - tokens) / rate
```

Set a TTL on each key so idle clients cost nothing.

## Failure modes

- **Redis unavailable**: decide whether to fail open (allow traffic, protect availability) or fail closed (reject, protect the backend). Most public APIs fail open with a local fallback limit.
- **Clock skew**: use Redis server time (`TIME`) inside the script, not each instance's clock.
- **Hot keys**: a single very busy client maps to one Redis key; shard by key if needed.
