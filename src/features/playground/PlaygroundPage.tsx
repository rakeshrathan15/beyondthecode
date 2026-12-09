import { Link, useSearchParams } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { DifficultyBadge } from '@/components/ui/Badge'
import { ConceptArt } from '@/components/ui/ConceptArt'
import { artForLab } from '@/components/illustrations/kinds'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/lib/cn'
import { SIMULATORS } from './registry'

export default function PlaygroundPage() {
  useDocumentMeta({ title: 'Engineering playground', description: 'Interactive labs for Spring Boot, JPA, JWT, transactions, Redis caching and Java thread pools.' })
  const [params, setParams] = useSearchParams()
  const topic = params.get('topic')
  const topics = [...new Set(SIMULATORS.map((s) => s.topic))]
  const labs = topic ? SIMULATORS.filter((s) => s.topic === topic) : SIMULATORS

  return (
    <>
      <PageHeader title="Engineering playground" intro="Seven small engineering labs. Each one asks a question, lets you break a running system, and explains what happened and why.">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter labs by topic">
          {[null, ...topics].map((t) => (
            <button key={t ?? 'all'} type="button" aria-pressed={topic === t}
              onClick={() => setParams(t ? { topic: t } : {}, { replace: true })}
              className={cn('h-8 rounded-full border px-3 text-sm', topic === t ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:border-ink/40 hover:text-ink')}>
              {t ?? 'All'}
            </button>
          ))}
        </div>
      </PageHeader>
      <Container className="pt-10">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {labs.map((s) => (
            <li key={s.id}>
              <Link to={`/playground/${s.id}`} className="group block">
                <ConceptArt kind={artForLab(s.id)} className="aspect-[4/3] w-full rounded-2xl transition-transform duration-500 group-hover:scale-[1.02]" />
                <p className="mt-4 flex flex-wrap items-center gap-2"><span className="font-mono text-xs text-concept">{s.title}</span><DifficultyBadge level={s.level} /></p>
                <h2 className="mt-1.5 text-xl font-semibold leading-snug tracking-tight group-hover:underline group-hover:decoration-concept group-hover:decoration-2 group-hover:underline-offset-4 sm:text-2xl">{s.hook}</h2>
                <p className="mt-2 text-muted">{s.question}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/playground/quiz" className="mt-16 flex flex-col gap-3 rounded-2xl border border-dashed border-line p-6 hover:border-ink/40 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-4">
            <GraduationCap className="mt-1 size-6 text-concept" />
            <span>
              <span className="block font-display text-xl font-semibold">Test yourself</span>
              <span className="text-muted">Short quizzes on the same topics, with an explanation for every answer.</span>
            </span>
          </span>
          <span className="font-medium text-signal-ink">Start a quiz</span>
        </Link>
      </Container>
    </>
  )
}
