import { Suspense, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FlaskConical } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { DetailHeader } from '@/components/ui/DetailHeader'
import { Badge, DifficultyBadge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { ConceptArt } from '@/components/ui/ConceptArt'
import { artFor } from '@/components/illustrations/kinds'
import { LinkedInIcon } from '@/components/ui/BrandIcons'
import { Markdown } from '@/components/markdown/Markdown'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { headingsOf, relatedEntries } from '@/lib/content'
import { formatDate } from '@/lib/text'
import { absoluteUrl } from '@/lib/siteUrl'
import { site } from '@/content/site'
import { simulatorById } from '@/features/playground/registry'
import NotFoundPage from '@/features/not-found/NotFoundPage'
import { articles, findArticle } from './articles'
import { VisualGallery } from './VisualGallery'
import { ReadingProgress } from './ReadingProgress'
import { FIGURES } from './figures'

export default function ArticlePage() {
  const { slug = '' } = useParams()
  const article = findArticle(slug)

  const jsonLd = useMemo(() => article && ({
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: article.title,
    description: article.summary,
    datePublished: article.date,
    proficiencyLevel: article.difficulty,
    author: { '@type': 'Person', name: site.author, jobTitle: site.title },
    keywords: article.tags.join(', '),
  }), [article])

  useDocumentMeta({ title: article?.title, description: article?.summary, image: article?.cover ?? article?.images[0], type: 'article', jsonLd })

  if (!article) return <NotFoundPage />

  const toc = headingsOf(article.body)
  const index = articles.indexOf(article)
  const newer = articles[index - 1]
  const older = articles[index + 1]
  const lab = article.playground ? simulatorById(article.playground) : undefined
  const Hero = article.hero ? FIGURES[article.hero] : undefined
  const related = relatedEntries(article, articles)

  return (
    <article>
      <DetailHeader
        withSidebar
        back={{ to: '/articles', label: 'All articles' }}
        badges={<><Badge>{article.category}</Badge><DifficultyBadge level={article.difficulty} />{lab && <Badge tone="concept"><FlaskConical className="size-3.5" /> Has a lab</Badge>}</>}
        title={article.title}
        summary={article.summary}
        meta={<><time dateTime={article.date}>{formatDate(article.date)}</time><span className="mx-2">/</span>{article.minutes} min read</>}
        share={{ title: article.title, url: absoluteUrl(`/articles/${article.slug}`) }}
      />
      <ReadingProgress targetId="lesson" />

      <Container className="grid gap-12 pt-4 lg:grid-cols-[minmax(0,48rem)_14rem] lg:justify-center">
        <div id="lesson" className="min-w-0">
          <ConceptArt kind={artFor(article)} fit="meet" className="mt-10 aspect-[21/9] w-full rounded-2xl" />
          {Hero && <Suspense fallback={<div className="my-10 h-64 rounded-2xl border border-line" />}><Hero /></Suspense>}
          <Markdown>{article.body}</Markdown>

          {article.images.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-semibold">The original visuals</h2>
              <p className="mt-1 text-muted">The slides this lesson was based on.</p>
              <div className="mt-6"><VisualGallery images={article.images} title={article.title} /></div>
            </section>
          )}

          {lab && (
            <aside className="stage mt-14 flex flex-col gap-5 rounded-2xl border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-xl font-semibold">Now break it yourself</p>
                <p className="mt-1 text-muted">{lab.question}</p>
              </div>
              <ButtonLink to={`/playground/${lab.id}`}><FlaskConical className="size-4" /> Open the lab</ButtonLink>
            </aside>
          )}

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <div className="flex flex-wrap gap-2">{article.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
            {article.linkedin && (
              <a href={article.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
                <LinkedInIcon className="size-4" /> Discuss on LinkedIn
              </a>
            )}
          </footer>

          {related.length > 0 && (
            <section className="mt-14" aria-labelledby="related-h">
              <h2 id="related-h" className="font-display text-2xl font-semibold">Related concepts</h2>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link to={`/articles/${r.slug}`} className="group grid grid-cols-[5rem_1fr] items-center gap-4">
                      <ConceptArt kind={artFor(r)} className="aspect-[4/3]" />
                      <span>
                        <span className="block font-medium group-hover:underline">{r.title}</span>
                        <span className="text-sm text-muted">{r.category}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav aria-label="More articles" className="mt-14 grid gap-4 sm:grid-cols-2">
            {older && <PagerLink label="Previous" title={older.title} to={`/articles/${older.slug}`} />}
            {newer && <PagerLink label="Next" title={newer.title} to={`/articles/${newer.slug}`} alignEnd />}
          </nav>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8 pt-10">
            {toc.length > 2 && (
              <nav aria-label="On this page">
                <p className="text-sm font-medium">On this page</p>
                <ul className="mt-3 space-y-2 border-l border-line text-sm">
                  {toc.map((h) => (
                    <li key={h.id}><a href={`#${h.id}`} className="-ml-px block border-l border-transparent pl-3 text-muted hover:border-signal hover:text-ink">{h.text}</a></li>
                  ))}
                </ul>
              </nav>
            )}
            {lab && (
              <Link to={`/playground/${lab.id}`} className="block rounded-xl border border-line p-4 hover:border-ink/40">
                <FlaskConical className="size-5 text-concept" />
                <span className="mt-2 block font-medium">{lab.title}</span>
                <span className="text-sm text-muted">Interactive lab</span>
              </Link>
            )}
          </div>
        </aside>
      </Container>
    </article>
  )
}

function PagerLink({ label, title, to, alignEnd }: { label: string; title: string; to: string; alignEnd?: boolean }) {
  return (
    <Link to={to} className={`rounded-xl border border-line p-5 hover:border-ink/40 ${alignEnd ? 'sm:col-start-2 sm:text-right' : ''}`}>
      <span className="text-sm text-muted">{label}</span>
      <span className="mt-1 block font-display font-semibold">{title}</span>
    </Link>
  )
}
