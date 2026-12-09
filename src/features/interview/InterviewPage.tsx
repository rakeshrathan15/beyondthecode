import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Check, ChevronDown, FlaskConical, GraduationCap, MessagesSquare, RotateCcw } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { FilterBar } from '@/components/ui/FilterBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Badge, DifficultyBadge } from '@/components/ui/Badge'
import { Markdown } from '@/components/markdown/Markdown'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useFilters } from '@/hooks/useFilters'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/lib/cn'
import { interviewCategories, interviewQuestions } from '@/content/data/interview'

type Status = 'confident' | 'review'
type View = 'all' | 'new' | 'review'
const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export default function InterviewPage() {
  useDocumentMeta({ title: 'Interview preparation', description: 'Java, Spring Boot, JPA, concurrency, security and system design interview questions with answers, follow-ups and common mistakes.' })
  const f = useFilters(interviewQuestions, {
    category: (q) => q.category, level: (q) => q.difficulty,
    searchable: (q) => [q.question, q.answer, q.category, q.kind],
  })
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [progress, setProgress] = useLocalStorage<Record<string, Status>>('btc-interview-progress', {})
  const [view, setView] = useState<View>('all')

  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const mark = (id: string, st: Status) => setProgress((p) => ({ ...p, [id]: st }))
  const visible = f.results.filter((q) => view === 'all' || (view === 'new' ? !progress[q.id] : progress[q.id] === 'review'))
  const confident = Object.values(progress).filter((s) => s === 'confident').length
  const review = Object.values(progress).filter((s) => s === 'review').length
  const pct = Math.round((confident / interviewQuestions.length) * 100)

  return (
    <>
      <PageHeader title="Interview preparation" intro="Answer out loud first, then reveal. Each answer comes with the follow-up an interviewer is likely to ask and the mistake that loses points.">
        <div className="grid gap-6 md:grid-cols-[1fr_18rem] md:items-end">
          <FilterBar query={f.query} onQuery={f.setQuery} categories={interviewCategories} active={f.active}
            onCategory={f.setCategory} placeholder="Search questions" levels={LEVELS} activeLevel={f.activeLevel} onLevel={f.setLevel} />
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex justify-between text-sm"><span className="text-muted">Your progress</span><span className="tabular-nums">{confident}/{interviewQuestions.length} confident</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Questions marked confident">
              <div className="h-full rounded-full bg-commit transition-[width]" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted">{review} marked to review. Saved in this browser only.</p>
          </div>
        </div>
      </PageHeader>

      <Container>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <div role="group" aria-label="Show questions" className="flex gap-1 rounded-lg bg-surface-2 p-1">
            {([['all', 'All'], ['new', 'Not practised'], ['review', 'To review']] as Array<[View, string]>).map(([v, label]) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                className={cn('rounded-md px-3 py-1.5 text-sm', view === v ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink')}>{label}</button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted">
            <span aria-live="polite">{visible.length} questions</span>
            <Button variant="ghost" size="sm" onClick={() => setOpen(open.size ? new Set() : new Set(visible.map((q) => q.id)))}>{open.size ? 'Collapse all' : 'Expand all'}</Button>
            {Object.keys(progress).length > 0 && <Button variant="ghost" size="sm" onClick={() => setProgress({})}><RotateCcw className="size-4" /> Reset</Button>}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="pt-8"><EmptyState title="Nothing here yet" hint={view === 'review' ? 'Questions you mark “Review again” will collect here.' : 'Try a broader search or another category.'} /></div>
        ) : (
          <ul className="mt-4 border-t border-line">
            {visible.map((q) => {
              const isOpen = open.has(q.id)
              const st = progress[q.id]
              return (
                <li key={q.id} className="border-b border-line">
                  <h2>
                    <button type="button" aria-expanded={isOpen} aria-controls={`a-${q.id}`} onClick={() => toggle(q.id)} className="flex w-full items-start gap-4 py-5 text-left">
                      <span className={cn('mt-2 size-2.5 shrink-0 rounded-full', st === 'confident' ? 'bg-commit' : st === 'review' ? 'bg-signal' : 'border border-line')} aria-label={st ? (st === 'confident' ? 'Confident' : 'To review') : 'Not practised'} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg font-semibold leading-snug sm:text-xl">{q.question}</span>
                        <span className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                          {q.category} <DifficultyBadge level={q.difficulty} />
                          {q.kind && q.kind !== 'Concept' && <Badge tone="concept">{q.kind}</Badge>}
                        </span>
                      </span>
                      <ChevronDown className={cn('mt-1 size-5 shrink-0 text-muted transition-transform', isOpen && 'rotate-180')} aria-hidden />
                    </button>
                  </h2>
                  {isOpen && (
                    <div id={`a-${q.id}`} className="max-w-3xl pb-8 pl-6.5 animate-fade-up">
                      <Markdown>{q.answer}</Markdown>
                      {q.mistake && (
                        <p className="mt-5 flex gap-2 rounded-xl border border-rollback/30 bg-rollback/[0.05] p-4">
                          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rollback" /><span><b>Common mistake.</b> {q.mistake}</span>
                        </p>
                      )}
                      {q.followUps && q.followUps.length > 0 && (
                        <div className="mt-5">
                          <p className="flex items-center gap-2 font-medium"><MessagesSquare className="size-4 text-concept" /> Likely follow-ups</p>
                          <ul className="mt-2 space-y-1.5">{q.followUps.map((fu) => <li key={fu} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-concept" />{fu}</li>)}</ul>
                        </div>
                      )}
                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-sm text-muted">How did you do?</span>
                        <Button size="sm" variant={st === 'confident' ? 'primary' : 'secondary'} onClick={() => mark(q.id, 'confident')}><Check className="size-4" /> Confident</Button>
                        <Button size="sm" variant={st === 'review' ? 'primary' : 'secondary'} onClick={() => mark(q.id, 'review')}><RotateCcw className="size-4" /> Review again</Button>
                        {q.related && (
                          <Link to={q.related} className="ml-auto inline-flex items-center gap-2 text-sm font-medium underline decoration-concept decoration-2 underline-offset-4">
                            <FlaskConical className="size-4" /> Go deeper
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        <Link to="/playground/quiz" className="mt-14 flex items-center gap-4 rounded-2xl border border-dashed border-line p-6 hover:border-ink/40">
          <GraduationCap className="size-6 text-concept" />
          <span><span className="block font-display text-xl font-semibold">Self-assessment quizzes</span><span className="text-muted">Five questions each, with an explanation for every answer.</span></span>
        </Link>
      </Container>
    </>
  )
}
