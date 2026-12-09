import { Link } from 'react-router-dom'
import { FlaskConical } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { FilterBar, ALL } from '@/components/ui/FilterBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { ConceptArt } from '@/components/ui/ConceptArt'
import { artFor } from '@/components/illustrations/kinds'
import { DifficultyBadge } from '@/components/ui/Badge'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useFilters } from '@/hooks/useFilters'
import { articles, articleCategories } from './articles'
import { ArticleListItem } from './ArticleListItem'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export default function ArticlesPage() {
  useDocumentMeta({ title: 'Articles', description: 'Visual lessons on Java, Spring Boot, databases and backend engineering, each with an interactive lab.' })
  const f = useFilters(articles, {
    category: (a) => a.category, level: (a) => a.difficulty,
    searchable: (a) => [a.title, a.summary, a.tags, a.category],
  })
  const featured = articles.find((a) => a.featured) ?? articles[0]
  const filtering = f.query !== '' || f.active !== ALL || f.activeLevel !== ALL
  const list = filtering ? f.results : f.results.filter((a) => a !== featured)

  return (
    <>
      <PageHeader title="Articles" intro="Visual lessons, not documentation. Each one starts with a picture of the problem and ends with an interview takeaway." />

      {!filtering && featured && (
        <Container className="pt-10">
          <Link to={`/articles/${featured.slug}`} className="group grid items-center gap-8 rounded-2xl border border-line bg-surface p-5 hover:border-ink/40 sm:p-8 md:grid-cols-[1fr_1.1fr]">
            <ConceptArt kind={artFor(featured)} className="aspect-[4/3] w-full rounded-2xl" />
            <div>
              <p className="text-sm text-muted">Featured lesson</p>
              <h2 className="mt-2 text-h2 font-semibold group-hover:underline group-hover:decoration-concept group-hover:decoration-2 group-hover:underline-offset-4">{featured.title}</h2>
              <p className="mt-3 text-lg text-muted">{featured.summary}</p>
              <p className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted">
                <DifficultyBadge level={featured.difficulty} /> {featured.minutes} min read
                {featured.playground && <span className="inline-flex items-center gap-1 text-concept"><FlaskConical className="size-4" /> Includes a lab</span>}
              </p>
            </div>
          </Link>
        </Container>
      )}

      <Container className="pt-12">
        <FilterBar query={f.query} onQuery={f.setQuery} categories={articleCategories} active={f.active}
          onCategory={f.setCategory} placeholder="Search articles" resultCount={f.results.length}
          levels={LEVELS} activeLevel={f.activeLevel} onLevel={f.setLevel} />
        {list.length ? (
          <ul className="mt-4">{list.map((a) => <ArticleListItem key={a.slug} article={a} />)}</ul>
        ) : (
          <div className="pt-10">
            <EmptyState title="No articles match those filters" hint="Try a broader term, another category or all levels."
              action={<Button variant="secondary" onClick={f.clear}>Clear filters</Button>} />
          </div>
        )}
      </Container>
    </>
  )
}
