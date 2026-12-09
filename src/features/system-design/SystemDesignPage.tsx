import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { FilterBar } from '@/components/ui/FilterBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useFilters } from '@/hooks/useFilters'
import { ArticleListItem } from '@/features/articles/ArticleListItem'
import { caseStudies, caseStudyCategories } from './caseStudies'
import { ArchitectureExplorer } from './ArchitectureExplorer'

export default function SystemDesignPage() {
  useDocumentMeta({ title: 'System design lab', description: 'An interactive architecture explorer plus system design case studies with requirements, estimates, trade-offs and failure modes.' })
  const f = useFilters(caseStudies, { category: (c) => c.category, searchable: (c) => [c.title, c.summary, c.tags] })
  return (
    <>
      <PageHeader title="System design lab" intro="Explore how the pieces of a backend system fit together, then work through designs the way you would in an interview." />
      <Container className="pt-12">
        <section id="explorer" aria-labelledby="explorer-h" className="scroll-mt-24">
          <h2 id="explorer-h" className="text-h2 font-semibold">Architecture explorer</h2>
          <p className="mt-2 max-w-2xl text-lg text-muted">Select a component to see what it is responsible for, what it costs you, and what happens when it fails.</p>
          <div className="mt-8"><ArchitectureExplorer /></div>
        </section>

        <section aria-labelledby="cases-h" className="mt-20 border-t border-line pt-12">
          <h2 id="cases-h" className="text-h2 font-semibold">Case studies</h2>
          <p className="mt-2 mb-8 max-w-2xl text-lg text-muted">Requirements, estimates, design, trade-offs and failure modes.</p>
          <FilterBar query={f.query} onQuery={f.setQuery} categories={caseStudyCategories} active={f.active}
            onCategory={f.setCategory} placeholder="Search designs" resultCount={f.results.length} />
          {f.results.length
            ? <ul className="mt-4">{f.results.map((c) => <ArticleListItem key={c.slug} article={c} basePath="/system-design" />)}</ul>
            : <div className="pt-10"><EmptyState title="No designs match that search" hint="Try another term or clear the category filter." /></div>}
        </section>
      </Container>
    </>
  )
}
