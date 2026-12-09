import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import { initialPool, submit, type PoolConfig } from '@/features/playground/simulators/thread-pool/engine'
import { RangeField } from '@/features/playground/components/SimControls'
import { FigureFrame } from './FigureFrame'

const cfg: PoolConfig = { core: 2, max: 4, queueCapacity: 3, keepAlive: 5, taskDuration: 100, policy: 'abort' }
const STEPS = [
  { id: 'started-worker-core', label: 'Below core size?', result: 'Start a core thread' },
  { id: 'queued', label: 'Room in the queue?', result: 'Wait in the queue' },
  { id: 'started-worker-max', label: 'Below max size?', result: 'Start an extra thread' },
  { id: 'rejected', label: 'Otherwise', result: 'Reject the task' },
]

export default function PoolOrderFigure() {
  const [tasks, setTasks] = useState(4)
  const { state, last } = useMemo(() => {
    const s = submit(initialPool(), cfg, tasks)
    const ev = s.events.at(-1)!
    const kind = ev.kind === 'started-worker' ? (s.workers.length <= cfg.core ? 'started-worker-core' : 'started-worker-max') : ev.kind
    return { state: s, last: kind }
  }, [tasks])

  return (
    <FigureFrame caption="core = 2, queue = 3, max = 4, all tasks long-running. Slide to submit more tasks and watch where the newest one goes.">
      <div className="max-w-sm"><RangeField label="Tasks submitted" value={tasks} min={1} max={10} onChange={setTasks} /></div>
      <ol className="mt-6 grid gap-2 md:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.id} className={cn('rounded-xl border p-3', last === s.id ? (s.id === 'rejected' ? 'border-rollback bg-rollback/10' : 'border-signal bg-surface ring-4 ring-signal/20') : 'border-line bg-surface opacity-70')}>
            <span className="font-mono text-xs text-muted">{i + 1}</span>
            <p className="font-medium">{s.label}</p>
            <p className="text-sm text-muted">{s.result}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm">
        Threads: <b>{state.workers.length}</b> / Queue: <b>{state.queue.length}</b> / Rejected: <b className={state.rejected ? 'text-rollback' : ''}>{state.rejected}</b>
      </p>
    </FigureFrame>
  )
}
