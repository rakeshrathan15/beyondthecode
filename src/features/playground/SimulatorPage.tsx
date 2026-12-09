import { Component, Suspense, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { BookOpen, FlaskConical, MessageCircleQuestion, MonitorSmartphone } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { DetailHeader } from '@/components/ui/DetailHeader'
import { Badge, DifficultyBadge } from '@/components/ui/Badge'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { absoluteUrl } from '@/lib/siteUrl'
import { interviewQuestions } from '@/content/data/interview'
import NotFoundPage from '@/features/not-found/NotFoundPage'
import { articles } from '@/features/articles/articles'
import { simulatorById, SIMULATORS } from './registry'

class LabBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p className="rounded-xl border border-rollback/50 p-6 text-rollback">This lab stopped unexpectedly. Reload the page to start it again.</p>
      : this.props.children
  }
}

export default function SimulatorPage() {
  const { id = '' } = useParams()
  const sim = simulatorById(id)
  useDocumentMeta({ title: sim ? `${sim.hook} ${sim.title}` : undefined, description: sim?.question })
  if (!sim) return <NotFoundPage />

  const related = articles.filter((a) => a.playground === sim.id || a.slug === sim.article)
  const questions = interviewQuestions.filter((q) => q.related === `/playground/${sim.id}`)
  const others = SIMULATORS.filter((s) => s.id !== sim.id)
  const { View } = sim

  return (
    <>
      <DetailHeader
        back={{ to: '/playground', label: 'All labs' }}
        badges={<><Badge tone="concept"><FlaskConical className="size-3.5" /> {sim.title}</Badge><Badge>{sim.topic}</Badge><DifficultyBadge level={sim.level} /></>}
        title={sim.hook}
        summary={sim.question}
        meta={<span className="inline-flex items-center gap-1.5"><MonitorSmartphone className="size-4" /> Runs entirely in your browser. It models documented framework behaviour, not measured performance.</span>}
        share={{ title: sim.title, url: absoluteUrl(`/playground/${sim.id}`) }}
      />

      <Container className="pt-10">
        <LabBoundary>
          <Suspense fallback={<p className="py-20 text-muted" role="status">Loading lab…</p>}>
            <View />
          </Suspense>
        </LabBoundary>

        <section aria-labelledby="takeaways" className="mt-16 grid gap-10 border-t border-line pt-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 id="takeaways" className="text-h2 font-semibold">Remember this</h2>
            <ul className="mt-5 space-y-4">
              {sim.takeaways.map((t) => (
                <li key={t} className="flex gap-3 text-lg"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-signal" aria-hidden /><span>{t}</span></li>
              ))}
            </ul>
          </div>
          <div className="space-y-8">
            {questions.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold"><MessageCircleQuestion className="size-5 text-concept" /> Interview questions on this</h3>
                <ul className="mt-3 divide-y divide-line border-y border-line">
                  {questions.map((q) => (
                    <li key={q.id}><Link to={`/interview?q=${encodeURIComponent(q.question.split(' ').slice(0, 4).join(' '))}`} className="block py-3 hover:underline">{q.question}</Link></li>
                  ))}
                </ul>
              </div>
            )}
            {related.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold"><BookOpen className="size-5 text-concept" /> Read the lesson</h3>
                <ul className="mt-3 space-y-2">
                  {related.map((a) => <li key={a.slug}><Link to={`/articles/${a.slug}`} className="font-medium underline decoration-concept decoration-2 underline-offset-4">{a.title}</Link></li>)}
                </ul>
              </div>
            )}
          </div>
        </section>

        <nav aria-label="Other labs" className="mt-16 border-t border-line pt-10">
          <h2 className="font-display text-xl font-semibold">More labs</h2>
          <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <li key={o.id}>
                <Link to={`/playground/${o.id}`} className="group block">
                  <span className="font-mono text-xs text-concept">{o.title}</span>
                  <span className="block font-medium group-hover:underline">{o.hook}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </>
  )
}
