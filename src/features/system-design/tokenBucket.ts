/**
 * Token bucket rate limiter. Tokens refill continuously at `ratePerSecond` up to `capacity`;
 * each request consumes one token or is rejected with a Retry-After hint.
 */
export interface Bucket { tokens: number; lastRefill: number }
export interface BucketConfig { capacity: number; ratePerSecond: number }
export interface Decision { allowed: boolean; bucket: Bucket; retryAfterSeconds: number }

export function refill(b: Bucket, cfg: BucketConfig, now: number): Bucket {
  const elapsed = Math.max(0, now - b.lastRefill)
  return { tokens: Math.min(cfg.capacity, b.tokens + elapsed * cfg.ratePerSecond), lastRefill: now }
}

export function tryConsume(b: Bucket, cfg: BucketConfig, now: number): Decision {
  const r = refill(b, cfg, now)
  if (r.tokens >= 1) return { allowed: true, bucket: { ...r, tokens: r.tokens - 1 }, retryAfterSeconds: 0 }
  return { allowed: false, bucket: r, retryAfterSeconds: (1 - r.tokens) / cfg.ratePerSecond }
}
