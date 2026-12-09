import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export default function NotFoundPage() {
  useDocumentMeta({ title: 'Page not found' })
  return (
    <Container narrow className="py-24">
      <p className="font-mono text-sm text-rollback">404 NOT_FOUND</p>
      <h1 className="mt-3 text-h1 font-semibold">No handler mapped for this path</h1>
      <p className="mt-4 text-lg text-muted">The page may have moved, or the link has a typo. Articles and simulators are a click away.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/">Go to home</ButtonLink>
        <ButtonLink to="/articles" variant="secondary">Browse articles</ButtonLink>
      </div>
    </Container>
  )
}
