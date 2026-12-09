/**
 * A tick-based model of java.util.concurrent.ThreadPoolExecutor.execute():
 *   1. fewer than corePoolSize workers → start a worker with the task
 *   2. else offer the task to the queue (an idle worker blocked in take() picks it up at once)
 *   3. queue full and fewer than maximumPoolSize workers → start a worker
 *   4. otherwise reject with the configured RejectedExecutionHandler
 * Workers above corePoolSize exit after keepAlive idle ticks.
 */
export type RejectionPolicy = 'abort' | 'callerRuns' | 'discard' | 'discardOldest'

export interface PoolConfig {
  core: number
  max: number
  queueCapacity: number
  keepAlive: number
  taskDuration: number
  policy: RejectionPolicy
}

export interface Task { id: number; remaining: number }
export interface Worker { id: number; task: Task | null; idleTicks: number }

export type PoolEventKind = 'started-worker' | 'queued' | 'rejected' | 'discarded' | 'caller-runs' | 'completed' | 'worker-exit'
export interface PoolEvent { tick: number; kind: PoolEventKind; text: string }

export interface PoolState {
  tick: number
  nextTaskId: number
  nextWorkerId: number
  workers: Worker[]
  queue: Task[]
  callerTask: Task | null
  completed: number
  rejected: number
  discarded: number
  events: PoolEvent[]
}

export const POLICY_LABELS: Record<RejectionPolicy, string> = {
  abort: 'AbortPolicy',
  callerRuns: 'CallerRunsPolicy',
  discard: 'DiscardPolicy',
  discardOldest: 'DiscardOldestPolicy',
}

export function initialPool(): PoolState {
  return { tick: 0, nextTaskId: 1, nextWorkerId: 1, workers: [], queue: [], callerTask: null, completed: 0, rejected: 0, discarded: 0, events: [] }
}

const clone = (s: PoolState): PoolState => ({
  ...s,
  workers: s.workers.map((w) => ({ ...w, task: w.task && { ...w.task } })),
  queue: s.queue.map((t) => ({ ...t })),
  callerTask: s.callerTask && { ...s.callerTask },
  events: [...s.events],
})

const log = (s: PoolState, kind: PoolEventKind, text: string) => s.events.push({ tick: s.tick, kind, text })

/** An idle worker blocked in queue.take() receives queued work immediately. */
function handOffToIdleWorkers(s: PoolState) {
  for (const w of s.workers) {
    if (!w.task && s.queue.length) {
      w.task = s.queue.shift()!
      w.idleTicks = 0
    }
  }
}

function addWorker(s: PoolState, task: Task) {
  const id = s.nextWorkerId++
  s.workers.push({ id, task, idleTicks: 0 })
  log(s, 'started-worker', `Task ${task.id} → new worker T${id}`)
}

function execute(s: PoolState, cfg: PoolConfig, task: Task) {
  if (s.workers.length < cfg.core) return addWorker(s, task)

  if (s.queue.length < cfg.queueCapacity) {
    s.queue.push(task)
    log(s, 'queued', `Task ${task.id} → queue (${s.queue.length}/${cfg.queueCapacity})`)
    if (s.workers.length === 0) addWorker(s, s.queue.shift()!) // corePoolSize = 0 edge case
    handOffToIdleWorkers(s)
    return
  }

  if (s.workers.length < cfg.max) return addWorker(s, task)

  switch (cfg.policy) {
    case 'abort':
      s.rejected++
      log(s, 'rejected', `Task ${task.id} → RejectedExecutionException`)
      return
    case 'discard':
      s.discarded++
      log(s, 'discarded', `Task ${task.id} silently dropped`)
      return
    case 'discardOldest': {
      const oldest = s.queue.shift()
      if (oldest) {
        s.discarded++
        log(s, 'discarded', `Oldest queued task ${oldest.id} dropped to make room`)
      }
      return execute(s, cfg, task)
    }
    case 'callerRuns':
      s.callerTask = task
      log(s, 'caller-runs', `Task ${task.id} runs on the submitting thread, which cannot submit until it finishes`)
  }
}

export function canSubmit(s: PoolState): boolean {
  return s.callerTask === null
}

export function submit(state: PoolState, cfg: PoolConfig, count = 1): PoolState {
  const s = clone(state)
  for (let i = 0; i < count && canSubmit(s); i++) {
    execute(s, cfg, { id: s.nextTaskId++, remaining: cfg.taskDuration })
  }
  return s
}

export function tick(state: PoolState, cfg: PoolConfig): PoolState {
  const s = clone(state)
  s.tick++

  for (const w of s.workers) {
    if (w.task) {
      w.task.remaining--
      if (w.task.remaining <= 0) {
        log(s, 'completed', `Task ${w.task.id} finished on T${w.id}`)
        w.task = null
        s.completed++
      }
    }
  }
  if (s.callerTask && --s.callerTask.remaining <= 0) {
    log(s, 'completed', `Task ${s.callerTask.id} finished on the caller thread`)
    s.callerTask = null
    s.completed++
  }

  handOffToIdleWorkers(s)

  // Idle workers above core time out after keepAlive (ThreadPoolExecutor does not mark specific threads as "core").
  for (const w of s.workers) if (!w.task) w.idleTicks++
  for (const w of [...s.workers]) {
    if (!w.task && w.idleTicks >= cfg.keepAlive && s.workers.length > cfg.core) {
      s.workers = s.workers.filter((x) => x !== w)
      log(s, 'worker-exit', `T${w.id} idle for keepAliveTime, terminated`)
    }
  }
  return s
}
