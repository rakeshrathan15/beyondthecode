---
title: Design a notification service
summary: Fan-out over email, SMS and push with retries, user preferences and no duplicate messages.
date: 2026-11-06
category: Case study
difficulty: Advanced
tags: [kafka, messaging, idempotency, outbox]
---

## Requirements

- Other services ask to notify a user about an event; the service chooses channels from the user's preferences.
- Channels: email, SMS and push, each through an external provider.
- At-least-once delivery without visible duplicates; respect quiet hours and rate limits.

## High-level flow

1. A producer service writes the business change and a `notification_requested` row to an **outbox table** in the same transaction.
2. A relay publishes outbox rows to Kafka. The event is never lost, even if the broker is briefly down.
3. The notification service consumes the event, loads preferences and templates, and publishes one message per channel to channel-specific topics.
4. Channel workers call providers and record the delivery status.

Separate topics per channel isolate failures: a slow SMS provider does not delay email.

## Avoiding duplicates

Kafka consumers can see a message more than once after a rebalance or retry. Each notification carries an **idempotency key** (event id + channel). Workers insert the key into a `delivery` table with a unique constraint before calling the provider, and skip messages whose key already exists.

## Retries and failures

- Retry transient provider errors with exponential backoff and jitter, using retry topics so the main topic keeps flowing.
- After the final attempt, send the message to a **dead-letter topic** and alert.
- Wrap provider calls in a circuit breaker so an outage fails fast instead of exhausting worker threads.

## Data

| Table | Purpose |
|---|---|
| `user_preference` | Channels per notification type, quiet hours |
| `template` | Versioned message templates per channel and locale |
| `delivery` | Idempotency key, status, attempts, provider message id |

## Scaling

Kafka partitions keyed by user id preserve per-user ordering and let you add consumers horizontally. Templates and preferences are read-heavy and cache well.
