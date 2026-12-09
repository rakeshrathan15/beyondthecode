import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw, Send, StepForward } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { CodeBlock, LabSection, Outcome, Presets, Stage, type Preset } from '@/components/lab/LabParts'
import { Console, RangeField, Readout, Segmented, type ConsoleTone } from '../../components/SimControls'
import { canSubmit, initialPool, POLICY_LABELS, submit, tick, type PoolConfig, type PoolEvent, type PoolEventKind, type PoolState, type RejectionPolicy } from './engine'

const toneFor: Record<PoolEventKind, ConsoleTone> = {
  'started-worker': 'signal', queued: 'default', rejected: 'rollback', discarded: 'rollback', 'caller-runs': 'signal', completed: 'commit', 'worker-exit': 'muted',
}

type PresetId = 'fixed' | 'grow' | 'overload' | 'callerRuns'
const PRESETS: Preset<PresetId>[] = [
  { id: 'fixed', title: 'newFixedThreadPool(2)', description: 'Huge queue: max is never used.' },
  { id: 'grow', title: 'Bounded queue', description: 'Queue fills, then the pool grows to max.' },
  { id: 'overload', title: 'Overload, AbortPolicy', description: 'Past max + queue, tasks are rejected.' },
  { id: 'callerRuns', title: 'Back-pressure', description: 'CallerRunsPolicy slows the producer.' },
]
const PRESET_CFG: Record<PresetId, { cfg: Partial<PoolConfig>; tasks: number }> = {
  fixed: { cfg: { core: 2, max: 4, queueCapacity: 1000, policy: 'abort' }, tasks: 8 },
  grow: { cfg: { core: 2, max: 4, queueCapacity: 3, policy: 'abort' }, tasks: 7 },
  overload: { cfg: { core: 2, max: 4, queueCapacity: 3, policy: 'abort' }, tasks: 10 },
  callerRuns: { cfg: { core: 2, max: 4, queueCapacity: 3, policy: 'callerRuns' }, tasks: 10 },
}

function explain(state: PoolState, cfg: PoolConfig): { tone: 'commit' | 'rollback' | 'neutral'; title: string; body: string } {
  const recent = [...state.events].reverse().find((e: PoolEvent) => e.kind !== 'completed' && e.kind !== 'worker-exit')
  if (!recent) return { tone: 'neutral', title: 'Pool is empty', body: 'No threads exist until the first task arrives. Submit some tasks or pick a scenario.' }
  if (state.rejected) return { tone: 'rollback', title: `${state.rejected} task${state.rejected > 1 ? 's' : ''} rejected`, body: `All ${cfg.max} threads were busy and the queue held ${cfg.queueCapacity}. AbortPolicy threw RejectedExecutionException back to the caller.` }
  if (state.discarded) return { tone: 'rollback', title: `${state.discarded} task${state.discarded > 1 ? 's' : ''} silently dropped`, body: 'The discard policies lose work without telling the caller. Use them only when losing a task is acceptable.' }
  if (state.callerTask) return { tone: 'neutral', title: 'The caller is doing the work', body: 'The pool and queue were full, so CallerRunsPolicy ran the task on the submitting thread. Until it finishes, no new tasks can be submitted: natural back-pressure.' }
  if (state.workers.length > cfg.core) return { tone: 'commit', title: `Grew to ${state.workers.length} threads`, body: `The queue was full (${cfg.queueCapacity}/${cfg.queueCapacity}), so the executor started threads above corePoolSize. Idle extra threads exit after keepAliveTime.` }
  if (state.queue.length) return { tone: 'neutral', title: `${state.queue.length} task${state.queue.length > 1 ? 's' : ''} waiting, still ${state.workers.length} threads`, body: `Core threads are busy, so new tasks wait in the queue. Extra threads start only when the queue is full${cfg.queueCapacity > 100 ? ', which with this queue size will effectively never happen' : ''}.` }
  return { tone: 'commit', title: `${state.workers.length} core thread${state.workers.length === 1 ? '' : 's'} running`, body: 'Below corePoolSize, every new task starts a new thread, even if another thread is idle.' }
}

export default function ThreadPoolView() {
  const [cfg, setCfg] = useState<PoolConfig>({ core: 2, max: 4, queueCapacity: 3, keepAlive: 4, taskDuration: 8, policy: 'abort' })
  const [state, setState] = useState(initialPool)
  const [running, setRunning] = useState(true)
  const [batch, setBatch] = useState(5)
  const [preset, setPreset] = useState<PresetId | null>(null)

  const set = <K extends keyof PoolConfig>(k: K, v: PoolConfig[K]) => {
    setPreset(null)
    setCfg((c) => { const next = { ...c, [k]: v }; if (next.max < next.core) next.max = next.core; return next })
    setState(initialPool())
  }

  function applyPreset(id: PresetId) {
    const { cfg: patch, tasks } = PRESET_CFG[id]
    const next = { ...cfg, ...patch }
    setPreset(id); setCfg(next); setBatch(tasks); setRunning(false)
    setState(submit(initialPool(), next, tasks))
  }

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setState((s) => tick(s, cfg)), 700)
    return () => clearInterval(t)
  }, [running, cfg])

  const busy = state.workers.filter((w) => w.task).length
  const why = explain(state, cfg)
  const queueSlots = Math.min(cfg.queueCapacity, 12)
  const queueLabel = cfg.queueCapacity > 100 ? `${state.queue.length} queued (capacity ${cfg.queueCapacity})` : `${state.queue.length}/${cfg.queueCapacity}`

  return (
    <div className="space-y-12">
      <LabSection title="Try a scenario" description="Each scenario submits a burst of long tasks with the clock paused, so you can inspect the result. Press Run clock to watch them finish.">
        <Presets presets={PRESETS} active={preset} onSelect={applyPreset} />
      </LabSection>

      <LabSection title="The executor" actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setRunning((r) => !r)}>{running ? <><Pause className="size-4" /> Pause clock</> : <><Play className="size-4" /> Run clock</>}</Button>
          {!running && <Button variant="ghost" size="sm" onClick={() => setState((s) => tick(s, cfg))}><StepForward className="size-4" /> Tick</Button>}
          <Button variant="ghost" size="sm" onClick={() => { setPreset(null); setState(initialPool()) }}><RotateCcw className="size-4" /> Reset</Button>
        </div>
      }>
        <Stage label="Thread pool state">
          <div className="grid gap-6 md:grid-cols-[1fr_auto_1.4fr] md:items-start">
            <div>
              <p className="text-sm font-medium">Producer (your code)</p>
              <div className="mt-3 rounded-xl border border-line bg-surface p-4">
                <RangeField label="Tasks to submit" value={batch} min={1} max={15} onChange={(v) => { setPreset(null); setBatch(v) }} />
                <Button className="mt-4 w-full" onClick={() => { setPreset(null); setState((s) => submit(s, cfg, batch)) }} disabled={!canSubmit(state)}>
                  <Send className="size-4" /> Submit {batch} task{batch > 1 ? 's' : ''}
                </Button>
                <p className={cn('mt-3 text-sm', state.callerTask ? 'text-signal-ink' : 'text-muted')}>
                  {state.callerTask ? `Busy running task ${state.callerTask.id} itself (CallerRunsPolicy)` : 'Free to submit'}
                </p>
              </div>
            </div>
            <span aria-hidden className="hidden h-px w-10 self-center bg-ink/30 md:block" />
            <div className="space-y-5">
              <div>
                <p className="text-sm font-medium">Work queue <span className="font-normal text-muted">{queueLabel}</span></p>
                {cfg.queueCapacity === 0 ? <p className="mt-2 text-sm text-muted">Capacity 0 works like a SynchronousQueue: tasks above core need a new thread immediately.</p> : (
                  <ol className="mt-2 flex flex-wrap gap-1.5" aria-label="Queued tasks">
                    {Array.from({ length: queueSlots }, (_, i) => {
                      const t = state.queue[i]
                      return <li key={i} className={cn('flex h-10 w-12 items-center justify-center rounded-md border font-mono text-sm', t ? 'border-ink bg-surface animate-fade-up' : 'border-dashed border-line text-muted')}>{t ? `#${t.id}` : ''}</li>
                    })}
                    {state.queue.length > queueSlots && <li className="self-center text-sm text-muted">+{state.queue.length - queueSlots} more</li>}
                  </ol>
                )}
              </div>
              <div>
                <p className="text-sm font-medium">Worker threads <span className="font-normal text-muted">{busy} busy, {state.workers.length}/{cfg.max} started</span></p>
                <ol className="mt-2 grid gap-2 sm:grid-cols-2" aria-label="Worker threads">
                  {Array.from({ length: cfg.max }, (_, i) => {
                    const w = state.workers[i]
                    const extra = i >= cfg.core
                    return (
                      <li key={i} className={cn('rounded-lg border p-3', w ? 'border-line bg-surface' : 'border-dashed border-line opacity-60')}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-mono">{w ? `T${w.id}` : 'not started'}</span>
                          <span className={cn('text-xs', extra ? 'text-concept' : 'text-muted')}>{extra ? 'above core' : 'core'}</span>
                        </div>
                        {w?.task ? (
                          <>
                            <p className="mt-1 text-sm">Task {w.task.id}</p>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-signal transition-[width] duration-500" style={{ width: `${(1 - w.task.remaining / cfg.taskDuration) * 100}%` }} /></div>
                          </>
                        ) : w ? <p className="mt-1 text-sm text-muted">Idle {w.idleTicks}{extra ? `/${cfg.keepAlive}` : ''} ticks</p> : null}
                      </li>
                    )
                  })}
                </ol>
              </div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
            <Readout label="Threads" value={`${state.workers.length} / ${cfg.max}`} />
            <Readout label="Completed" value={state.completed} tone="commit" />
            <Readout label="Rejected" value={state.rejected} tone={state.rejected ? 'rollback' : undefined} />
            <Readout label="Discarded" value={state.discarded} tone={state.discarded ? 'rollback' : undefined} />
          </div>
        </Stage>
      </LabSection>

      <Outcome tone={why.tone} title={why.title}><p>{why.body}</p></Outcome>

      <div className="grid gap-10 lg:grid-cols-[20rem_1fr]">
        <LabSection title="Configuration">
          <div className="space-y-4">
            <RangeField label="corePoolSize" value={cfg.core} min={1} max={6} onChange={(v) => set('core', v)} />
            <RangeField label="maximumPoolSize" value={cfg.max} min={cfg.core} max={8} onChange={(v) => set('max', v)} />
            <RangeField label="Queue capacity" value={Math.min(cfg.queueCapacity, 12)} min={0} max={12} onChange={(v) => set('queueCapacity', v)} />
            <RangeField label="keepAliveTime" value={cfg.keepAlive} min={1} max={10} onChange={(v) => set('keepAlive', v)} suffix=" ticks" />
            <RangeField label="Task duration" value={cfg.taskDuration} min={2} max={15} onChange={(v) => set('taskDuration', v)} suffix=" ticks" />
            <Segmented label="Rejection policy" value={cfg.policy} onChange={(v: RejectionPolicy) => set('policy', v)} wrap
              options={(Object.keys(POLICY_LABELS) as RejectionPolicy[]).map((p) => ({ value: p, label: POLICY_LABELS[p] }))} />
          </div>
        </LabSection>
        <div className="min-w-0 space-y-10">
          <LabSection title="The Java code">
            <CodeBlock code={`var pool = new ThreadPoolExecutor(
    ${cfg.core}, ${cfg.max},                       // core, max
    ${cfg.keepAlive}, TimeUnit.SECONDS,          // keep-alive for extra threads
    new ${cfg.queueCapacity === 0 ? 'SynchronousQueue<>()' : `ArrayBlockingQueue<>(${cfg.queueCapacity})`},
    new ThreadPoolExecutor.${POLICY_LABELS[cfg.policy]}());`} />
          </LabSection>
          <LabSection title="Executor events">
            <Console label="Executor events" lines={[...state.events].reverse().slice(0, 50).map((e) => ({ text: `t=${String(e.tick).padStart(3)}  ${e.text}`, tone: toneFor[e.kind] }))}
              emptyText="Submit a task to start the first worker." maxHeight="max-h-64" />
          </LabSection>
        </div>
      </div>
    </div>
  )
}
