import { Link } from 'react-router-dom'
import { FlaskConical, Images } from 'lucide-react'
import type { ContentEntry } from '@/lib/content'
import { formatDate } from '@/lib/text'
import { ConceptArt } from '@/components/ui/ConceptArt'
import { artFor } from '@/components/illustrations/kinds'
import { DifficultyBadge } from '@/components/ui/Badge'

/** Library row: concept thumbnail, then title, summary and the facts a reader filters by. */
export function ArticleListItem({ article, basePath = '/articles' }: { article: ContentEntry; basePath?: string }) {
  const thumb = article.cover
  return (
    <li className="border-b border-line">
      <Link to={`${basePath}/${article.slug}`} className="group grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-2 py-7 sm:grid-cols-[9rem_1fr] sm:gap-x-8">
        {thumb
          ? <img src={thumb} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl border border-line object-cover" />
          : <ConceptArt kind={artFor(article)} className="aspect-[4/3] w-full" />}
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="text-ink">{article.category}</span>
            <time dateTime={article.date}>{formatDate(article.date)}</time>
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold leading-snug group-hover:underline group-hover:decoration-concept group-hover:decoration-2 group-hover:underline-offset-4 sm:text-2xl">
            {article.title}
          </h3>
          {article.summary && <p className="mt-2 hidden max-w-2xl text-muted sm:block">{article.summary}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
            <DifficultyBadge level={article.difficulty} />
            <span>{article.minutes} min read</span>
            {article.playground && <span className="inline-flex items-center gap-1 text-concept"><FlaskConical className="size-3.5" /> Lab</span>}
            {article.images.length > 0 && <span className="inline-flex items-center gap-1"><Images className="size-3.5" /> {article.images.length} visuals</span>}
          </p>
        </div>
      </Link>
    </li>
  )
}
