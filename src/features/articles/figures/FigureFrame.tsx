import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Consistent frame for visuals embedded in lessons: blueprint stage + caption. */
export function FigureFrame({ caption, children, className }: { caption: string; children: ReactNode; className?: string }) {
  return (
    <figure className={cn('not-prose my-10', className)}>
      <div className="stage rounded-2xl border border-line p-4 sm:p-6">{children}</div>
      <figcaption className="mt-3 text-sm text-muted">{caption}</figcaption>
    </figure>
  )
}
