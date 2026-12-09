---
title: Design a URL shortener
summary: Key generation, a read-heavy data path and why redirects should be cached aggressively.
date: 2026-11-20
category: Case study
difficulty: Intermediate
tags: [hashing, caching, databases]
---

## Requirements

- Create a short link for a long URL; redirect from the short link.
- Optional custom aliases and expiry.
- Reads far outnumber writes, often 100:1. Redirects must be fast and highly available.

## Estimates

Assume 100 million new links per month.

- Writes: 100M / (30 × 86,400 s) ≈ **40 per second**.
- Reads at 100:1 ≈ **4,000 per second**, with peaks several times higher.
- Storage: about 500 bytes per link × 1.2 billion links per year ≈ **600 GB per year**.

## Key generation

A 7-character Base62 code gives 62⁷ ≈ 3.5 trillion combinations.

| Approach | Notes |
|---|---|
| Hash the URL and take 7 characters | Collisions need a check-and-retry; the same URL always maps to the same code |
| Counter + Base62 encode | No collisions; codes are guessable unless the counter is obfuscated |
| Pre-generated key pool | A key service hands out unused codes in batches; fast and collision-free |

A counter is simple with a database sequence. To avoid a single bottleneck, each app instance can reserve a range of ids (for example 1,000 at a time).

## Data model

```sql
create table short_link (
  code        varchar(10) primary key,
  long_url    text        not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz
);
```

The primary key lookup by `code` is the whole read path.

## Read path

1. Look up `code` in Redis.
2. On a miss, read from the database and cache it.
3. Respond with a redirect.

Use **302** if you need click analytics on every visit; **301** lets browsers cache the redirect and skip your servers entirely.

## Scaling

- Put a CDN or edge cache in front for the most popular links.
- Partition the table by a hash of `code` when it outgrows one node.
- Record click events asynchronously through a queue, never on the redirect's critical path.
