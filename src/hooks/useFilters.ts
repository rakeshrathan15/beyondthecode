import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ALL } from '@/components/ui/FilterBar'
import { matchesQuery } from '@/lib/text'

interface Options<T> {
  category: (item: T) => string
  searchable: (item: T) => Array<string | string[] | undefined>
  /** Optional second facet, e.g. difficulty. */
  level?: (item: T) => string
}

/**
 * Search + facet filtering shared by every list page.
 * State lives in the URL (?q=…&category=…&level=…) so filtered views can be shared and survive reloads.
 */
export function useFilters<T>(items: T[], { category, searchable, level }: Options<T>) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const active = params.get('category') ?? ALL
  const activeLevel = params.get('level') ?? ALL

  const update = (key: string, value: string, empty: string) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (value && value !== empty) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true })

  const results = useMemo(
    () => items.filter((i) =>
      (active === ALL || category(i) === active) &&
      (!level || activeLevel === ALL || level(i) === activeLevel) &&
      matchesQuery(query, ...searchable(i))),
    // accessors are stable per page; re-filter only when the inputs change
    [items, query, active, activeLevel], // eslint-disable-line react-hooks/exhaustive-deps
  )

  return {
    query,
    active,
    activeLevel,
    results,
    setQuery: (q: string) => update('q', q, ''),
    setCategory: (c: string) => update('category', c, ALL),
    setLevel: (l: string) => update('level', l, ALL),
    clear: () => setParams(new URLSearchParams(), { replace: true }),
  }
}
