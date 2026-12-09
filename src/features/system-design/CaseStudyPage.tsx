import { useParams } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { DetailHeader } from '@/components/ui/DetailHeader'
import { Badge, DifficultyBadge } from '@/components/ui/Badge'
import { Markdown } from '@/components/markdown/Markdown'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { absoluteUrl } from '@/lib/siteUrl'
import NotFoundPage from '@/features/not-found/NotFoundPage'
import { findCaseStudy } from './caseStudies'
import { TokenBucketWidget } from './TokenBucketWidget'

/** Interactive blocks a case study can embed via `interactive:` in its frontmatter. */
const INTERACTIVE: Record<string, () => React.ReactNode> = {
  'token-bucket': () => <TokenBucketWidget />,
}

export default function CaseStudyPage() {
  const { slug = '' } = useParams()
  const cs = findCaseStudy(slug)
  useDocumentMeta({ title: cs?.title, description: cs?.summary, type: 'article' })
  if (!cs) return <NotFoundPage />

  return (
    <article>
      <DetailHeader
        back={{ to: '/system-design', label: 'System design lab' }}
        badges={<><Badge>{cs.category}</Badge><DifficultyBadge level={cs.difficulty} /></>}
        title={cs.title}
        summary={cs.summary}
        meta={<>{cs.minutes} min read</>}
        share={{ title: cs.title, url: absoluteUrl(`/system-design/${cs.slug}`) }}
      />
      <Container narrow className="pt-10">
        {cs.interactive && INTERACTIVE[cs.interactive]?.()}
        <Markdown>{cs.body}</Markdown>
      </Container>
    </article>
  )
}
