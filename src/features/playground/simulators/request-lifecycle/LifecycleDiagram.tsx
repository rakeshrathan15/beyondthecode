import { m } from 'framer-motion'
import { cn } from '@/lib/cn'
import { LAYERS, type LifecycleStep } from './engine'

interface Props {
  steps: LifecycleStep[]
  index: number
  compact?: boolean
}

/**
 * Vertical "trace" of the stack. The amber signal marks the layer the request is in right now;
 * layers it has passed through stay solid, layers it never reached stay faint.
 */
export function LifecycleDiagram({ steps, index, compact }: Props) {
  const current = steps[index]
  const visited = new Set(steps.slice(0, index + 1).map((s) => s.layer))
  const failed = new Set(steps.slice(0, index + 1).filter((s) => s.status === 'error').map((s) => s.layer))

  return (
    <ol className="relative" aria-label="Request path through the application layers">
      <span aria-hidden className="absolute bottom-4 top-4 left-[0.6875rem] w-px bg-line" />
      {LAYERS.map((layer) => {
        const isCurrent = current?.layer === layer.id
        const reached = visited.has(layer.id)
        const isError = failed.has(layer.id)
        return (
          <li key={layer.id} aria-current={isCurrent ? 'step' : undefined}
            className={cn('relative flex items-center gap-4', compact ? 'py-1.5' : 'py-2.5')}>
            <span className="relative z-10 flex size-[1.375rem] shrink-0 items-center justify-center">
              <span className={cn('size-2.5 rounded-full border-2 transition-colors',
                isError ? 'border-rollback bg-rollback' : reached ? 'border-ink bg-ink' : 'border-line bg-bg')} />
              {isCurrent && (
                <m.span
                  layoutId={compact ? 'signal-hero' : 'signal'}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className={cn('absolute inset-0 rounded-full ring-[5px]',
                    current.status === 'error' ? 'bg-rollback ring-rollback/25' : 'bg-signal ring-signal/25')}
                />
              )}
            </span>
            <span className={cn('min-w-0 flex-1 transition-opacity', !reached && 'opacity-45')}>
              <span className={cn('block font-medium leading-tight', compact ? 'text-[0.95rem]' : 'text-base')}>{layer.label}</span>
              {!compact && <span className="block text-sm text-muted">{layer.component}</span>}
            </span>
            {isCurrent && (
              <span className={cn('shrink-0 rounded-md px-2 py-0.5 font-mono text-xs',
                current.status === 'error' ? 'bg-rollback/12 text-rollback' : 'bg-signal/15 text-signal-ink')}>
                {current.direction === 'in' ? 'request' : 'response'}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
