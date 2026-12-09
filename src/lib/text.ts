export function readingMinutes(markdown: string, wordsPerMinute = 220): number {
  const words = markdown.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / wordsPerMinute))
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Case-insensitive match of every whitespace-separated term against the haystack. */
export function matchesQuery(query: string, ...fields: Array<string | string[] | undefined>): boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const hay = fields.flat().filter(Boolean).join(' ').toLowerCase()
  return terms.every((t) => hay.includes(t))
}
