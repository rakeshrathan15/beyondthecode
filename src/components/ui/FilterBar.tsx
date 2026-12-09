import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  query: string
  onQuery: (q: string) => void
  categories: string[]
  active: string
  onCategory: (c: string) => void
  placeholder?: string
  resultCount?: number
  levels?: string[]
  activeLevel?: string
  onLevel?: (l: string) => void
}

export const ALL = 'All'

export function FilterBar({ query, onQuery, categories, active, onCategory, placeholder = 'Search', resultCount, levels, activeLevel, onLevel }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
      <label className="relative block w-full max-w-md">
        <span className="sr-only">{placeholder}</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border border-line bg-surface pl-9 pr-9 text-[0.95rem] placeholder:text-muted focus:border-ink/40 focus:outline-none"
        />
        {query && (
          <button type="button" onClick={() => onQuery('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink">
            <X className="size-4" />
          </button>
        )}
      </label>
      {levels && onLevel && (
        <label className="flex items-center gap-2 text-sm text-muted">
          Level
          <select value={activeLevel} onChange={(e) => onLevel(e.target.value)} className="h-11 rounded-lg border border-line bg-surface px-3 text-ink">
            {[ALL, ...levels].map((l) => <option key={l} value={l}>{l === ALL ? 'All levels' : l}</option>)}
          </select>
        </label>
      )}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
        {[ALL, ...categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={active === c}
            onClick={() => onCategory(c)}
            className={cn(
              'h-8 rounded-full border px-3 text-sm transition-colors',
              active === c ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:border-ink/40 hover:text-ink',
            )}
          >
            {c}
          </button>
        ))}
        {resultCount !== undefined && (
          <span className="ml-auto text-sm text-muted" aria-live="polite">{resultCount} {resultCount === 1 ? 'result' : 'results'}</span>
        )}
      </div>
    </div>
  )
}
