import { Fragment } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export type NodeStatus = 'idle' | 'active' | 'ok' | 'error' | 'skipped'
export type Tone = 'signal' | 'commit' | 'rollback' | 'concept'

export interface FlowNode { id: string; label: string; sub?: string; icon?: LucideIcon; status?: NodeStatus; badge?: string }
export interface ActiveEdge {
  /** Index of the connector between node[index] and node[index + 1]. */
  index: number
  direction: 'forward' | 'back'
  tone?: Tone
  /** Several staggered packets suggest repeated round trips (e.g. N+1 queries). */
  packets?: number
  /** Change to restart the animation. */
  runKey?: string | number
}

const toneBg: Record<Tone, string> = { signal: 'bg-signal', commit: 'bg-commit', rollback: 'bg-rollback', concept: 'bg-concept' }

const nodeCls: Record<NodeStatus, string> = {
  idle: 'border-line bg-surface',
  active: 'border-signal bg-surface ring-4 ring-signal/20',
  ok: 'border-commit/60 bg-surface',
  error: 'border-rollback bg-surface ring-4 ring-rollback/15',
  skipped: 'border-dashed border-line bg-transparent opacity-50',
}

/**
 * Left-to-right architecture flow on wide screens, top-to-bottom on phones.
 * Animated packets travel along the active connector; everything else is static.
 */
export function FlowDiagram({ nodes, active, label, done = [] }: { nodes: FlowNode[]; active?: ActiveEdge | null; label: string; done?: number[] }) {
  return (
    <ol aria-label={label} className="flex flex-col items-stretch md:flex-row md:items-stretch">
      {nodes.map((n, i) => (
        <Fragment key={n.id}>
          <li className={cn('relative z-10 flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-[border-color,box-shadow,opacity] md:min-w-0 md:flex-1 md:flex-col md:items-start md:gap-2',
            nodeCls[n.status ?? 'idle'])}
            aria-current={n.status === 'active' ? 'step' : undefined}>
            {n.icon && <n.icon className={cn('size-5 shrink-0', n.status === 'error' ? 'text-rollback' : n.status === 'ok' ? 'text-commit' : n.status === 'active' ? 'text-signal-ink' : 'text-muted')} aria-hidden />}
            <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">
              <span className="block font-medium leading-tight">{n.label}</span>
              {n.sub && <span className="block text-xs text-muted">{n.sub}</span>}
            </span>
            {n.badge && <span className="ml-auto rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-xs md:ml-0">{n.badge}</span>}
            <span className="sr-only">{n.status && n.status !== 'idle' ? `, ${n.status}` : ''}</span>
          </li>
          {i < nodes.length - 1 && <Connector state={active?.index === i ? active : null} done={done.includes(i)} />}
        </Fragment>
      ))}
    </ol>
  )
}

function Connector({ state, done }: { state: ActiveEdge | null; done: boolean }) {
  const packets = state ? Math.min(state.packets ?? 1, 12) : 0
  const tone = toneBg[state?.tone ?? 'signal']
  const line = cn('absolute', state || done ? 'bg-ink/35' : 'bg-line')
  return (
    <li aria-hidden className="relative mx-auto h-8 w-px md:mx-0 md:h-px md:w-auto md:min-w-6 md:flex-[0.5] md:self-center">
      <span className={cn(line, 'inset-0')} />
      {Array.from({ length: packets }, (_, p) => (
        <span key={`${state?.runKey}-${p}`}
          className={cn('absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow', tone,
            'left-1/2 md:left-auto md:top-1/2')}
          style={{
            animationName: `var(--packet-anim)`,
            animationDuration: '0.9s',
            animationTimingFunction: 'ease-in-out',
            animationDelay: `${p * 0.12}s`,
            animationFillMode: 'both',
            animationIterationCount: packets > 1 ? 1 : 'infinite',
            ['--packet-anim' as string]: state?.direction === 'back' ? 'packet-y-back' : 'packet-y',
          }}
          data-dir={state?.direction}
        />
      ))}
    </li>
  )
}
