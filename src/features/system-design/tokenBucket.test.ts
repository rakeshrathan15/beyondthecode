import { describe, expect, it } from 'vitest'
import { tryConsume, type Bucket } from './tokenBucket'

const cfg = { capacity: 5, ratePerSecond: 2 }

describe('token bucket', () => {
  it('allows a burst up to capacity, then rejects', () => {
    let b: Bucket = { tokens: 5, lastRefill: 0 }
    const results = Array.from({ length: 6 }, () => { const d = tryConsume(b, cfg, 0); b = d.bucket; return d.allowed })
    expect(results).toEqual([true, true, true, true, true, false])
  })
  it('refills at the configured rate and reports Retry-After', () => {
    const empty: Bucket = { tokens: 0, lastRefill: 0 }
    expect(tryConsume(empty, cfg, 0).retryAfterSeconds).toBeCloseTo(0.5)
    expect(tryConsume(empty, cfg, 0.5).allowed).toBe(true)
  })
  it('never exceeds capacity', () => {
    expect(tryConsume({ tokens: 5, lastRefill: 0 }, cfg, 100).bucket.tokens).toBe(4)
  })
})
