import { describe, expect, it } from 'vitest'
import { advance, get, hitRatio, initialCacheState, update } from './engine'

describe('redis cache-aside', () => {
  it('misses first, then hits', () => {
    let s = initialCacheState()
    const first = get(s, 1); s = first.state
    const second = get(s, 1); s = second.state
    expect(first.event.type).toBe('miss')
    expect(second.event.type).toBe('hit')
    expect(hitRatio(s)).toBe(0.5)
  })
  it('serves stale data when an update does not touch the cache', () => {
    let s = get(initialCacheState(), 1).state
    s = update(s, 1, 9999, 'none').state
    const r = get(s, 1)
    expect(r.event.type === 'hit' && r.event.stale).toBe(true)
  })
  it('@CachePut keeps the cache fresh; @CacheEvict forces a reload', () => {
    let s = get(initialCacheState(), 1).state
    const put = get(update(s, 1, 9999, 'cachePut').state, 1).event
    expect(put.type === 'hit' && !put.stale && put.value.price === 9999).toBe(true)
    s = update(s, 1, 9999, 'cacheEvict').state
    expect(get(s, 1).event.type).toBe('miss')
  })
  it('entries expire after the TTL', () => {
    let s = get(initialCacheState(30), 2).state
    s = advance(s, 29).state
    expect(get(s, 2).event.type).toBe('hit')
    s = advance(s, 1).state
    const after = get(s, 2).event
    expect(after.type === 'miss' && after.expired).toBe(true)
  })
})
