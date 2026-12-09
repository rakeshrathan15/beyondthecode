import { useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { DetailHeader } from '@/components/ui/DetailHeader'
import { Tag } from '@/components/ui/Tag'
import { GitHubIcon } from '@/components/ui/BrandIcons'
import { ButtonLink } from '@/components/ui/Button'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { absoluteUrl } from '@/lib/siteUrl'
import { projects } from '@/content/data/projects'
import NotFoundPage from '@/features/not-found/NotFoundPage'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-10 md:grid-cols-[12rem_1fr]">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default function ProjectPage() {
  const { slug = '' } = useParams()
  const p = projects.find((x) => x.slug === slug)
  useDocumentMeta({ title: p?.title, description: p?.summary })
  if (!p) return <NotFoundPage />

  return (
    <article>
      <DetailHeader back={{ to: '/projects', label: 'All projects' }} title={p.title} summary={p.summary}
        meta={<div className="flex flex-wrap gap-2">{p.stack.map((s) => <Tag key={s}>{s}</Tag>)}</div>}
        share={{ title: p.title, url: absoluteUrl(`/projects/${p.slug}`) }}>
        <div className="mt-6 flex flex-wrap gap-3">
          {p.links.live && <ButtonLink to={p.links.live}><ExternalLink className="size-4" /> Live</ButtonLink>}
          {p.links.repo && <ButtonLink to={p.links.repo} external variant="secondary"><GitHubIcon className="size-4" /> Source on GitHub</ButtonLink>}
        </div>
      </DetailHeader>
      <Container className="pt-4">
        {p.image && <img src={p.image} alt={`${p.title} screenshot`} className="my-10 w-full rounded-2xl border border-line" />}
        <Section title="Problem"><p className="max-w-2xl text-lg">{p.problem}</p></Section>
        <Section title="Solution"><p className="max-w-2xl text-lg">{p.solution}</p></Section>
        <Section title="Architecture">
          <ol className="stage flex flex-col gap-3 rounded-2xl border border-line p-5 lg:flex-row lg:items-stretch">
            {p.architecture.map((a, i) => (
              <li key={a.name} className="flex items-center gap-3 lg:flex-1">
                <div className="h-full w-full rounded-xl border border-line bg-surface p-4">
                  <p className="font-medium">{a.name}</p>
                  <p className="mt-1 text-sm text-muted">{a.role}</p>
                </div>
                {i < p.architecture.length - 1 && <span aria-hidden className="hidden h-px w-4 shrink-0 bg-ink/30 lg:block" />}
              </li>
            ))}
          </ol>
        </Section>
        <Section title="Key decisions">
          <dl className="grid gap-6 sm:grid-cols-2">
            {p.decisions.map((d) => <div key={d.decision}><dt className="font-medium">{d.decision}</dt><dd className="mt-1 text-muted">{d.why}</dd></div>)}
          </dl>
        </Section>
        <Section title="Challenges">
          <ul className="space-y-6">
            {p.challenges.map((c) => (
              <li key={c.challenge} className="grid gap-2 sm:grid-cols-2 sm:gap-6">
                <p><span className="block text-sm text-rollback">Challenge</span>{c.challenge}</p>
                <p><span className="block text-sm text-commit">Solution</span>{c.solution}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Lessons learned">
          <ul className="max-w-2xl space-y-2">{p.lessons.map((l) => <li key={l} className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-signal" />{l}</li>)}</ul>
        </Section>
      </Container>
    </article>
  )
}
