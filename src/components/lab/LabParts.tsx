import type { ReactNode } from 'react'
import { CheckCircle2, Info, XCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

/** A titled block inside a lab. No card chrome: hierarchy comes from type and spacing. */
export function LabSection({ title, description, children, actions, className }: {
  title: string; description?: string; children: ReactNode; actions?: ReactNode; className?: string
}) {
  return (
    <section className={cn('min-w-0', className)}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {description && <p className="mt-1 max-w-2xl text-muted">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

/** The blueprint area where the architecture is drawn. */
export function Stage({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  const slug = (label ?? 'experiment').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return (
    <div className={cn('rounded-2xl border border-line bg-surface p-1.5 shadow-[0_30px_90px_-60px_var(--c-concept)]', className)} role={label ? 'group' : undefined} aria-label={label}>
      <div aria-hidden className="flex items-center justify-between px-4 py-2 font-mono text-xs text-muted">
        <span className="truncate">experiment / {slug}</span>
        <span className="flex shrink-0 items-center gap-1.5"><span className="size-1.5 rounded-full bg-commit" /> live</span>
      </div>
      <div className="stage rounded-xl border border-line p-4 sm:p-6">{children}</div>
    </div>
  )
}

export interface Preset<T extends string> { id: T; title: string; description: string }

/** Scenario picker: the fastest way into an experiment. */
export function Presets<T extends string>({ presets, active, onSelect, label = 'Scenarios' }: {
  presets: Preset<T>[]; active: T | null; onSelect: (id: T) => void; label?: string
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {presets.map((p) => (
        <button key={p.id} type="button" aria-pressed={active === p.id} onClick={() => onSelect(p.id)}
          className={cn('rounded-xl border px-4 py-3 text-left transition-colors',
            active === p.id ? 'border-ink bg-surface shadow-sm' : 'border-line hover:border-ink/40')}>
          <span className="block font-medium">{p.title}</span>
          <span className="mt-0.5 block text-sm text-muted">{p.description}</span>
        </button>
      ))}
    </div>
  )
}

/** "What just happened?" — the result plus the reason, in plain language. */
export function Outcome({ tone, title, children, status }: { tone: 'commit' | 'rollback' | 'neutral'; title: string; status?: string; children: ReactNode }) {
  const Icon = tone === 'commit' ? CheckCircle2 : tone === 'rollback' ? XCircle : Info
  return (
    <div aria-live="polite" className={cn('rounded-2xl border p-5 sm:p-6',
      tone === 'commit' && 'border-commit/40 bg-commit/[0.06]', tone === 'rollback' && 'border-rollback/40 bg-rollback/[0.06]', tone === 'neutral' && 'border-line bg-surface')}>
      <div className="flex flex-wrap items-center gap-3">
        <Icon className={cn('size-6', tone === 'commit' ? 'text-commit' : tone === 'rollback' ? 'text-rollback' : 'text-muted')} aria-hidden />
        <h3 className="font-display text-xl font-semibold">{title}</h3>
        {status && <span className={cn('ml-auto rounded-md px-2 py-0.5 font-mono text-sm font-semibold',
          tone === 'commit' ? 'bg-commit/15 text-commit' : tone === 'rollback' ? 'bg-rollback/15 text-rollback' : 'bg-surface-2')}>{status}</span>}
      </div>
      <div className="mt-3 space-y-2 [&_code]:rounded [&_code]:bg-surface-2 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em]">{children}</div>
    </div>
  )
}

/** Dark code panel used by every lab. */
export function CodeBlock({ code, label, highlight }: { code: string; label?: string; highlight?: number[] }) {
  const lines = code.split('\n')
  return (
    <figure className="min-w-0">
      {label && <figcaption className="mb-2 text-sm text-muted">{label}</figcaption>}
      <pre className="overflow-x-auto rounded-xl bg-code-bg py-4 font-mono text-[0.85rem] leading-relaxed text-code-ink">
        {lines.map((l, i) => (
          <span key={i} className={cn('block px-4', highlight?.includes(i + 1) && 'bg-signal/15 text-[#f0b232]')}>{l || ' '}</span>
        ))}
      </pre>
    </figure>
  )
}
