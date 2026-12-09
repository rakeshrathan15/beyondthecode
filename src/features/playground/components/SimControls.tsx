import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Panel({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn('rounded-xl border border-line bg-surface p-5', className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-base font-semibold tracking-normal">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

interface Option<T extends string> { value: T; label: string }

/** Accessible single-choice control (radio group styled as segments). */
export function Segmented<T extends string>({ label, value, options, onChange, wrap }: {
  label: string; value: T; options: Option<T>[]; onChange: (v: T) => void; wrap?: boolean
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-muted">{label}</legend>
      <div className={cn('flex gap-1 rounded-lg bg-surface-2 p-1', wrap ? 'flex-wrap' : 'overflow-x-auto')}>
        {options.map((o) => (
          <label key={o.value} className={cn(
            'cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-signal',
            value === o.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
          )}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function RangeField({ label, value, min, max, step = 1, onChange, suffix }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string
}) {
  const id = useId()
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm text-muted">{label}</label>
        <output htmlFor={id} className="font-mono text-sm tabular-nums">{value}{suffix}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--c-signal)]" />
    </div>
  )
}

export function Readout({ label, value, tone }: { label: string; value: ReactNode; tone?: 'commit' | 'rollback' | 'signal' }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-muted">{label}</p>
      <p className={cn('mt-0.5 font-display text-2xl font-semibold tabular-nums',
        tone === 'commit' && 'text-commit', tone === 'rollback' && 'text-rollback', tone === 'signal' && 'text-signal-ink')}>{value}</p>
    </div>
  )
}

export type ConsoleTone = 'default' | 'muted' | 'commit' | 'rollback' | 'signal'
const toneCls: Record<ConsoleTone, string> = {
  default: 'text-code-ink', muted: 'text-[#8b97ad]', commit: 'text-[#4fd1c0]', rollback: 'text-[#ff8a9b]', signal: 'text-[#f0b232]',
}

/** Terminal-style log. Always dark so syntax colours stay legible in both themes. */
export function Console({ lines, label, maxHeight = 'max-h-80', emptyText = 'Nothing logged yet.' }: {
  lines: Array<{ text: string; tone?: ConsoleTone }>; label: string; maxHeight?: string; emptyText?: string
}) {
  return (
    <div role="log" aria-label={label} aria-live="polite" className={cn('overflow-auto rounded-lg bg-code-bg p-4 font-mono text-[0.85rem] leading-relaxed', maxHeight)}>
      {lines.length === 0 ? <p className="text-[#8b97ad]">{emptyText}</p> : lines.map((l, i) => (
        <p key={i} className={cn('whitespace-pre-wrap break-words', toneCls[l.tone ?? 'default'])}>{l.text}</p>
      ))}
    </div>
  )
}
