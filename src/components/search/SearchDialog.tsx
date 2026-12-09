import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, CornerDownLeft, FlaskConical, Map, MessageCircleQuestion, Network, Search, File } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { SearchEntry, SearchKind } from './searchIndex'

const ICONS: Record<SearchKind, typeof Search> = {
  Article: BookOpen, Lab: FlaskConical, 'System design': Network, Interview: MessageCircleQuestion, Roadmap: Map, Page: File,
}
const SUGGESTIONS = ['jwt', 'transaction rollback', 'n+1', 'thread pool', 'redis', 'rate limiter']

type Searcher = (q: string) => SearchEntry[]

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [searcher, setSearcher] = useState<Searcher | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    import('./searchIndex').then((m) => setSearcher(() => m.search))
    const t = setTimeout(() => inputRef.current?.focus(), 10)
    document.body.style.overflow = 'hidden'
    return () => { clearTimeout(t); document.body.style.overflow = '' }
  }, [open])

  if (!open) return null
  const results = searcher ? searcher(query) : []

  const go = (e: SearchEntry) => { onClose(); navigate(e.url) }
  function onKey(ev: React.KeyboardEvent) {
    if (ev.key === 'Escape') onClose()
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    if (ev.key === 'Enter' && results[active]) go(results[active])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Search BeyondTheCode" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 text-muted" aria-hidden />
          <input ref={inputRef} value={query} onChange={(e) => { setQuery(e.target.value); setActive(0) }}
            placeholder="Search articles, labs, designs, questions…" aria-label="Search" role="combobox" aria-expanded={results.length > 0} aria-controls="search-results"
            aria-activedescendant={results[active] ? `sr-${active}` : undefined}
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-xs text-muted">Esc</kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query && (
            <div className="p-3">
              <p className="text-sm text-muted">Try</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => setQuery(s)} className="rounded-full border border-line px-3 py-1 text-sm hover:border-ink/40">{s}</button>
                ))}
              </div>
            </div>
          )}
          {query && results.length === 0 && <p className="p-4 text-muted">No matches for “{query}”. Try a technology name such as Spring, JPA or Redis.</p>}
          <ul id="search-results" role="listbox" aria-label="Results">
            {results.map((r, i) => {
              const Icon = ICONS[r.kind]
              return (
                <li key={r.url + r.title} id={`sr-${i}`} role="option" aria-selected={i === active}>
                  <button type="button" onMouseEnter={() => setActive(i)} onClick={() => go(r)}
                    className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left', i === active && 'bg-surface-2')}>
                    <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r.title}</span>
                      <span className="block text-xs text-muted">{r.kind} / {r.hint}</span>
                    </span>
                    {i === active && <CornerDownLeft className="size-4 text-muted" aria-hidden />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
