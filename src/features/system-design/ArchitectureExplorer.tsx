import { useState } from 'react'
import { AlertTriangle, Leaf, Scale } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ARCH_COMPONENTS, ARCH_EDGES, ARCH_FLOWS, type ArchLayer } from '@/content/data/architecture'

const byId = Object.fromEntries(ARCH_COMPONENTS.map((c) => [c.id, c]))
const LAYERS: ArchLayer[] = ['Client', 'Edge', 'Gateway', 'Services', 'Data', 'Messaging']
const linked = (a: string, b: string) => ARCH_EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a))

/** Each step connects to the most recent earlier step it has an edge with, so only edges the request really uses light up. */
function flowEdges(path: string[]): Set<string> {
  const used = new Set<string>()
  path.forEach((id, i) => {
    for (let j = i - 1; j >= 0; j--) {
      if (linked(path[j], id)) { used.add([path[j], id].sort().join('|')); break }
    }
  })
  return used
}

/**
 * Click a component to see its responsibility, trade-offs and failure mode,
 * or pick a request flow to see the path it takes through the system.
 */
export function ArchitectureExplorer() {
  const [selected, setSelected] = useState('gateway')
  const [flowId, setFlowId] = useState<string | null>(null)
  const flow = ARCH_FLOWS.find((f) => f.id === flowId) ?? null
  const comp = byId[selected]

  const inFlow = (id: string) => !!flow?.path.includes(id)
  const used = flow ? flowEdges(flow.path) : null
  const edgeActive = ([a, b]: [string, string]) =>
    used ? used.has([a, b].sort().join('|')) : a === selected || b === selected
  const nodeState = (id: string) =>
    flow ? (inFlow(id) ? 'flow' : 'dim') : id === selected ? 'selected' : ARCH_EDGES.some((e) => edgeActive(e) && e.includes(id)) ? 'linked' : 'idle'

  const select = (id: string) => { setSelected(id); setFlowId(null) }

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Request flows" className="flex flex-wrap gap-2">
        <span className="mr-1 self-center text-sm text-muted">Trace a request:</span>
        {ARCH_FLOWS.map((f) => (
          <button key={f.id} type="button" aria-pressed={flowId === f.id} onClick={() => setFlowId(flowId === f.id ? null : f.id)}
            className={cn('h-9 rounded-full border px-3.5 text-sm', flowId === f.id ? 'border-concept bg-concept text-bg' : 'border-line bg-surface hover:border-ink/40')}>
            {f.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 [&>*]:min-w-0">
        {/* Diagram (md and up) */}
        <div className="stage relative hidden aspect-[1000/600] rounded-2xl border border-line md:block">
          <svg viewBox="0 0 1000 600" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="none">
            {ARCH_EDGES.map(([a, b]) => {
              const A = byId[a], B = byId[b]
              const on = edgeActive([a, b])
              return (
                <line key={`${a}-${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                  stroke={on ? (flow ? 'var(--c-concept)' : 'var(--c-signal)') : 'var(--c-line)'}
                  strokeWidth={on ? 3 : 1.5} strokeDasharray={on && flow ? '8 6' : undefined} vectorEffect="non-scaling-stroke">
                  {on && flow && <animate attributeName="stroke-dashoffset" from="28" to="0" dur="0.8s" repeatCount="indefinite" />}
                </line>
              )
            })}
          </svg>
          {ARCH_COMPONENTS.map((c) => {
            const st = nodeState(c.id)
            const step = flow ? flow.path.indexOf(c.id) : -1
            return (
              <button key={c.id} type="button" onClick={() => select(c.id)} aria-pressed={selected === c.id && !flow}
                style={{ left: `${c.x / 10}%`, top: `${(c.y / 600) * 100}%` }}
                className={cn('absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl border px-3 py-2 text-sm font-medium shadow-sm transition-[opacity,box-shadow,border-color]',
                  st === 'selected' && 'border-signal bg-surface ring-4 ring-signal/25',
                  st === 'linked' && 'border-ink/40 bg-surface',
                  st === 'idle' && 'border-line bg-surface',
                  st === 'flow' && 'border-concept bg-surface ring-4 ring-concept/20',
                  st === 'dim' && 'border-line bg-surface opacity-40')}>
                {step >= 0 && <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-concept font-mono text-xs text-bg">{step + 1}</span>}
                {c.name}
              </button>
            )
          })}
        </div>

        {/* Phones: grouped list with the same selection */}
        <div className="space-y-4 md:hidden">
          {LAYERS.map((layer) => (
            <div key={layer}>
              <p className="text-sm text-muted">{layer}</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {ARCH_COMPONENTS.filter((c) => c.layer === layer).map((c) => {
                  const st = nodeState(c.id)
                  return (
                    <button key={c.id} type="button" onClick={() => select(c.id)} aria-pressed={selected === c.id && !flow}
                      className={cn('rounded-lg border px-3 py-2 text-sm', st === 'selected' ? 'border-signal ring-4 ring-signal/25' : st === 'flow' ? 'border-concept ring-4 ring-concept/20' : st === 'dim' ? 'border-line opacity-50' : 'border-line')}>
                      {c.name}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Detail panel */}
        <aside aria-live="polite" className="rounded-2xl border border-line bg-surface p-6">
          {flow ? (
            <div className="grid gap-6 md:grid-cols-[1fr_1.5fr]">
              <div>
                <p className="text-sm text-concept">Request flow</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">{flow.title}</h3>
                <p className="mt-1 text-muted">{flow.description}</p>
                <ol className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                  {flow.path.map((id, i) => <li key={id} className="flex gap-1.5"><span className="font-mono text-concept">{i + 1}</span>{byId[id].name}</li>)}
                </ol>
              </div>
              <ul className="space-y-2">
                {flow.notes.map((n) => <li key={n} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-concept" />{n}</li>)}
              </ul>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              <div>
              <p className="text-sm text-muted">{comp.layer}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold">{comp.name}</h3>
              <p className="mt-2 text-lg">{comp.role}</p>
              <p className="mt-2 text-muted">{comp.why}</p>
              </div>
              <div>
              <h4 className="flex items-center gap-2 font-medium"><Scale className="size-4 text-signal-ink" /> Trade-offs</h4>
              <ul className="mt-2 space-y-1.5">{comp.tradeoffs.map((t) => <li key={t} className="flex gap-2 text-[0.95rem]"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />{t}</li>)}</ul>
              </div>
              <div>
              <h4 className="flex items-center gap-2 font-medium"><AlertTriangle className="size-4 text-rollback" /> If it fails</h4>
              <p className="mt-1 text-[0.95rem]">{comp.failure}</p>
              <h4 className="mt-5 flex items-center gap-2 font-medium"><Leaf className="size-4 text-commit" /> In a Spring stack</h4>
              <p className="mt-1 text-[0.95rem] text-muted">{comp.inSpring}</p>
              </div>
            </div>
          )}
        </aside>
      </div>
      <p className="text-sm text-muted">One common shape, not the answer to every problem. A single well-structured Spring Boot application is often the right start; split services when teams or scaling needs demand it.</p>
    </div>
  )
}
