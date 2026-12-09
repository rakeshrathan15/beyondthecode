import { describe, expect, it } from 'vitest'
import { initialPool, submit, tick, type PoolConfig } from './engine'

const cfg: PoolConfig = { core: 2, max: 4, queueCapacity: 2, keepAlive: 3, taskDuration: 10, policy: 'abort' }

describe('ThreadPoolExecutor model', () => {
  it('fills core, then the queue, then grows to max, then rejects', () => {
    let s = submit(initialPool(), cfg, 2)
    expect(s.workers.length).toBe(2)
    s = submit(s, cfg, 2)
    expect(s.workers.length).toBe(2)
    expect(s.queue.length).toBe(2)
    s = submit(s, cfg, 2)
    expect(s.workers.length).toBe(4)
    s = submit(s, cfg, 1)
    expect(s.rejected).toBe(1)
  })

  it('never grows past core with an effectively unbounded queue (newFixedThreadPool)', () => {
    const s = submit(initialPool(), { ...cfg, queueCapacity: 1_000_000 }, 500)
    expect(s.workers.length).toBe(2)
    expect(s.queue.length).toBe(498)
  })

  it('starts a new worker below core even if another is idle', () => {
    let s = submit(initialPool(), { ...cfg, taskDuration: 1 }, 1)
    s = tick(s, cfg)
    s = submit(s, cfg, 1)
    expect(s.workers.length).toBe(2)
  })

  it('CallerRunsPolicy blocks further submissions while the caller works', () => {
    const c = { ...cfg, policy: 'callerRuns' as const }
    const s = submit(initialPool(), c, 10)
    expect(s.callerTask?.id).toBe(7)
    expect(s.nextTaskId).toBe(8)
  })

  it('DiscardOldestPolicy drops the head of the queue and enqueues the new task', () => {
    const s = submit(initialPool(), { ...cfg, policy: 'discardOldest' }, 7)
    expect(s.discarded).toBe(1)
    expect(s.queue.map((t) => t.id)).toEqual([4, 7])
  })

  it('terminates idle non-core workers after keepAlive', () => {
    let s = submit(initialPool(), { ...cfg, taskDuration: 1 }, 6)
    expect(s.workers.length).toBe(4)
    for (let i = 0; i < 8; i++) s = tick(s, { ...cfg, taskDuration: 1 })
    expect(s.workers.length).toBe(2)
    expect(s.completed).toBe(6)
  })
})
