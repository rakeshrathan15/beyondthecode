import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tag } from '@/components/ui/Tag'
import { Badge } from '@/components/ui/Badge'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { isPlaceholder, projects } from '@/content/data/projects'

export default function ProjectsPage() {
  useDocumentMeta({ title: 'Projects', description: 'Engineering case studies: the problem, the architecture, the decisions and what I learned.' })
  return (
    <>
      <PageHeader title="Projects" intro="Told as engineering case studies: the problem, the architecture, the decisions and what I would do differently." />
      <Container className="pt-6">
        <ol>
          {projects.map((p) => (
            <li key={p.slug} className="border-b border-line">
              <Link to={`/projects/${p.slug}`} className="group grid gap-4 py-10 md:grid-cols-[1fr_1.2fr]">
                <div>
                  <h2 className="font-display text-2xl font-semibold group-hover:underline group-hover:decoration-concept group-hover:decoration-2 group-hover:underline-offset-4 sm:text-3xl">{p.title}</h2>
                  {isPlaceholder(p) && <Badge className="mt-2">Placeholder: edit src/content/data/projects.ts</Badge>}
                </div>
                <div>
                  <p className="text-lg text-muted">{p.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">{p.stack.map((s) => <Tag key={s}>{s}</Tag>)}</div>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </>
  )
}
