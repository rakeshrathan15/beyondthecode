import { cn } from '@/lib/cn'
import { Illustration } from '@/components/illustrations/Illustration'
import { artForCategory, type ArtKind } from '@/components/illustrations/kinds'

/**
 * Thumbnail art for lessons, labs and case studies. Uses the original illustration set,
 * so every concept has the same picture wherever it appears.
 */
export function ConceptArt({ category, kind, className, fit = 'slice' }: { category?: string; kind?: ArtKind; className?: string; fit?: 'slice' | 'meet' }) {
  return (
    <div className={cn('overflow-hidden rounded-xl', className)} aria-hidden>
      <Illustration kind={kind ?? artForCategory(category ?? '')} variant="bold" fit={fit} className="h-full w-full" />
    </div>
  )
}
