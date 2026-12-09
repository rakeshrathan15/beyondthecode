import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Shows LinkedIn carousel slides one at a time, like the original post.
 * Images are listed in the article's `images:` frontmatter.
 */
export function VisualGallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0)
  const go = (d: number) => setI((n) => (n + d + images.length) % images.length)
  const single = images.length === 1

  return (
    <figure className="mb-10" aria-roledescription="carousel" aria-label={`${title} visuals`}>
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <img src={images[i]} alt={`${title}, slide ${i + 1} of ${images.length}`} className="mx-auto max-h-[80vh] w-full object-contain" />
      </div>
      {!single && (
        <figcaption className="mt-3 flex items-center justify-between">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:border-ink/40">
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-sm text-muted" aria-live="polite">{i + 1} / {images.length}</span>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:border-ink/40">
            <ChevronRight className="size-4" />
          </button>
        </figcaption>
      )}
    </figure>
  )
}
