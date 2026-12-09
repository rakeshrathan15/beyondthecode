import { describe, expect, it } from 'vitest'
import { simulateNPlusOne } from './engine'

const base = { authors: 100, booksPerAuthor: 3, batchSize: 25, roundTripMs: 2 }

describe('N+1 simulator', () => {
  it('lazy loading issues 1 + N queries', () => {
    expect(simulateNPlusOne({ ...base, strategy: 'lazy' }).queryCount).toBe(101)
  })
  it('join fetch and entity graph issue one query', () => {
    expect(simulateNPlusOne({ ...base, strategy: 'joinFetch' }).queryCount).toBe(1)
    expect(simulateNPlusOne({ ...base, strategy: 'entityGraph' }).rowsTransferred).toBe(300)
  })
  it('batch fetching issues 1 + ceil(N / size) queries', () => {
    expect(simulateNPlusOne({ ...base, strategy: 'batch' }).queryCount).toBe(5)
    expect(simulateNPlusOne({ ...base, authors: 101, strategy: 'batch' }).queryCount).toBe(6)
  })
  it('round-trip time scales with query count', () => {
    expect(simulateNPlusOne({ ...base, strategy: 'lazy' }).roundTripMs).toBe(202)
  })
})
