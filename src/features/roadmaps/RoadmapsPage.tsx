import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/lib/cn'
import { roadmaps, type Roadmap, type RoadmapItem } from '@/content/data/roadmaps'

export default function RoadmapsPage() {
  useDocumentMeta({ title: 'Developer roadmaps', description: 'Learning paths for Java, Spring Boot, backend, full stack, databases and generative AI, with progress tracking.' })
  const [params, setParams] = useSearchParams()
  const active = roadmaps.find((r) => r.id === params.get('path')) ?? roadmaps[0]

  return (
    <>
      <PageHeader title="Developer roadmaps" intro="Pick one path. Work through it one stage at a time; each stage builds on the one before. Progress is saved in this browser.">
        <div role="tablist" aria-label="Roadmaps" className="flex gap-2 overflow-x-auto pb-1">
          {roadmaps.map((r) => (
            <button key={r.id} role="tab" type="button" aria-selected={r.id === active.id} aria-controls={`rm-${r.id}`}
              onClick={() => setParams({ path: r.id }, { replace: true })}
              className={cn('h-10 shrink-0 rounded-full border px-4 text-sm', r.id === active.id ? 'border-ink bg-ink text-bg' : 'border-line bg-surface hover:border-ink/40')}>
              {r.title}
            </button>
          ))}
        </div>
      </PageHeader>
      <Container className="pt-12">
        <RoadmapView key={active.id} roadmap={active} />
      </Container>
    </>
  )
}

function RoadmapView({ roadmap }: { roadmap: Roadmap }) {
  const [done, setDone] = useLocalStorage<string[]>(`btc-roadmap-${roadmap.id}`, [])
  const total = roadmap.stages.reduce((n, s) => n + s.items.length, 0)
  const pct = Math.round((done.length / total) * 100)
  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))
  // The first stage that still has unfinished items is where the learner is now.
  const current = roadmap.stages.findIndex((s) => s.items.some((i) => !done.includes(i.id)))

  return (
    <section id={`rm-${roadmap.id}`} role="tabpanel" aria-labelledby={`rm-h-${roadmap.id}`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id={`rm-h-${roadmap.id}`} className="text-h2 font-semibold">{roadmap.title}</h2>
          <p className="mt-2 max-w-2xl text-lg">{roadmap.summary}</p>
          <p className="mt-1 text-muted">For: {roadmap.forWho}</p>
        </div>
        <div className="w-full max-w-xs">
          <div className="flex justify-between text-sm"><span className="text-muted">Progress</span><span className="tabular-nums">{done.length}/{total}</span></div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${roadmap.title} progress`}>
            <div className="h-full rounded-full bg-commit transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          {done.length > 0 && <Button variant="ghost" size="sm" className="mt-1 -ml-3" onClick={() => setDone([])}>Reset progress</Button>}
        </div>
      </div>

      <ol className="mt-12">
        {roadmap.stages.map((stage, si) => {
          const stageDone = stage.items.every((i) => done.includes(i.id))
          const isCurrent = si === current
          return (
            <li key={stage.title} className="relative pb-12 pl-14 last:pb-0">
              <span aria-hidden className={cn('absolute left-0 top-0 flex size-9 items-center justify-center rounded-full font-mono text-sm',
                stageDone ? 'bg-commit text-bg' : isCurrent ? 'bg-signal text-[#172033]' : 'border-2 border-line bg-bg text-muted')}>
                {stageDone ? <Check className="size-4" strokeWidth={3} /> : si + 1}
              </span>
              {si < roadmap.stages.length - 1 && <span aria-hidden className={cn('absolute bottom-0 left-[1.0625rem] top-10 w-0.5', stageDone ? 'bg-commit/60' : 'bg-line')} />}
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="font-display text-xl font-semibold">{stage.title}</h3>
                {isCurrent && <span className="text-sm text-signal-ink">You are here</span>}
                <span className="text-sm text-muted">{stage.items.filter((i) => done.includes(i.id)).length}/{stage.items.length}</span>
              </div>
              <ul className="mt-4 grid gap-2 md:grid-cols-2">
                {stage.items.map((item) => <Milestone key={item.id} item={item} checked={done.includes(item.id)} onToggle={() => toggle(item.id)} />)}
              </ul>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Milestone({ item, checked, onToggle }: { item: RoadmapItem; checked: boolean; onToggle: () => void }) {
  const [open, setOpen] = useState(false)
  const expandable = !!item.topics?.length
  return (
    <li className={cn('rounded-xl border', checked ? 'border-commit/40 bg-commit/[0.05]' : 'border-line bg-surface')}>
      <div className="flex items-start gap-3 p-3.5">
        <button type="button" role="checkbox" aria-checked={checked} aria-label={`Mark ${item.title} as ${checked ? 'not done' : 'done'}`} onClick={onToggle}
          className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border-2', checked ? 'border-commit bg-commit text-bg' : 'border-line hover:border-ink/40')}>
          {checked && <Check className="size-3.5" strokeWidth={3} />}
        </button>
        <span className="min-w-0 flex-1">
          <span className={cn('block font-medium', checked && 'text-muted line-through decoration-1')}>{item.title}</span>
          {item.note && <span className="block text-sm text-muted">{item.note}</span>}
          {item.link && (
            <Link to={item.link} className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-concept hover:underline">
              Open on BeyondTheCode <ArrowUpRight className="size-3.5" />
            </Link>
          )}
        </span>
        {expandable && (
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} topics for ${item.title}`}
            className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-ink">
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {open && expandable && (
        <ul className="animate-fade-up space-y-1 border-t border-line px-3.5 py-3 pl-11 text-sm">
          {item.topics!.map((t) => <li key={t} className="list-disc text-muted marker:text-line">{t}</li>)}
        </ul>
      )}
    </li>
  )
}
