/**
 * Cache-aside with Spring Cache over Redis.
 *   get    → @Cacheable("products"): hit returns the cached value; miss reads the DB and stores it with a TTL.
 *   update → writes the DB, then applies the chosen cache strategy (@CachePut, @CacheEvict or nothing).
 * Time is simulated in seconds so TTL expiry can be observed without waiting.
 */
export interface Product { id: number; name: string; price: number }
export interface CacheEntry { value: Product; expiresAt: number }
export type UpdateStrategy = 'cachePut' | 'cacheEvict' | 'none'

export interface CacheState {
  now: number
  ttl: number
  db: Record<number, Product>
  cache: Record<number, CacheEntry>
  /** Keys Redis removed because their TTL ran out, so the next miss can say why. */
  expiredKeys: number[]
  hits: number
  misses: number
  totalLatencyMs: number
}

export type CacheEvent =
  | { type: 'hit'; id: number; value: Product; latencyMs: number; stale: boolean }
  | { type: 'miss'; id: number; value: Product; latencyMs: number; expired: boolean }
  | { type: 'update'; id: number; strategy: UpdateStrategy; value: Product }
  | { type: 'evict'; id: number }
  | { type: 'tick'; seconds: number; expired: number[] }

export const LATENCY = { redis: 1, database: 45 }

export function initialCacheState(ttl = 30): CacheState {
  const names = ['Cricket bat', 'Badminton racket', 'Football', 'Yoga mat', 'Tennis balls']
  const db: Record<number, Product> = {}
  names.forEach((name, i) => (db[i + 1] = { id: i + 1, name, price: 500 + i * 250 }))
  return { now: 0, ttl, db, cache: {}, expiredKeys: [], hits: 0, misses: 0, totalLatencyMs: 0 }
}

const isLive = (e: CacheEntry | undefined, now: number): e is CacheEntry => !!e && e.expiresAt > now

export function get(state: CacheState, id: number): { state: CacheState; event: CacheEvent } {
  const entry = state.cache[id]
  if (isLive(entry, state.now)) {
    const stale = entry.value.price !== state.db[id].price
    return {
      state: { ...state, hits: state.hits + 1, totalLatencyMs: state.totalLatencyMs + LATENCY.redis },
      event: { type: 'hit', id, value: entry.value, latencyMs: LATENCY.redis, stale },
    }
  }
  const value = state.db[id]
  const latencyMs = LATENCY.redis + LATENCY.database // check Redis, then read the DB
  const expired = !!entry || state.expiredKeys.includes(id)
  return {
    state: {
      ...state,
      expiredKeys: state.expiredKeys.filter((k) => k !== id),
      misses: state.misses + 1,
      totalLatencyMs: state.totalLatencyMs + latencyMs,
      cache: { ...state.cache, [id]: { value: { ...value }, expiresAt: state.now + state.ttl } },
    },
    event: { type: 'miss', id, value, latencyMs, expired },
  }
}

export function update(state: CacheState, id: number, price: number, strategy: UpdateStrategy): { state: CacheState; event: CacheEvent } {
  const value = { ...state.db[id], price }
  const db = { ...state.db, [id]: value }
  const cache = { ...state.cache }
  const expiredKeys = state.expiredKeys.filter((k) => k !== id)
  if (strategy === 'cachePut') cache[id] = { value: { ...value }, expiresAt: state.now + state.ttl }
  if (strategy === 'cacheEvict') delete cache[id]
  return { state: { ...state, db, cache, expiredKeys }, event: { type: 'update', id, strategy, value } }
}

export function evict(state: CacheState, id: number): { state: CacheState; event: CacheEvent } {
  const cache = { ...state.cache }
  delete cache[id]
  return { state: { ...state, cache }, event: { type: 'evict', id } }
}

/** Advances the clock. Redis removes expired keys; they are dropped from the view here too. */
export function advance(state: CacheState, seconds: number): { state: CacheState; event: CacheEvent } {
  const now = state.now + seconds
  const cache: Record<number, CacheEntry> = {}
  const expired: number[] = []
  for (const [k, e] of Object.entries(state.cache)) {
    if (e.expiresAt > now) cache[Number(k)] = e
    else expired.push(Number(k))
  }
  return { state: { ...state, now, cache, expiredKeys: [...new Set([...state.expiredKeys, ...expired])] }, event: { type: 'tick', seconds, expired } }
}

export const hitRatio = (s: CacheState) => (s.hits + s.misses === 0 ? 0 : s.hits / (s.hits + s.misses))
