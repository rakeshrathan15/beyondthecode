import { parseFrontmatter, type FrontmatterValue } from './frontmatter'
import { readingMinutes } from './text'
import type { Difficulty } from '@/components/ui/Badge'

export interface ContentEntry {
  slug: string
  title: string
  summary: string
  date: string
  category: string
  tags: string[]
  cover?: string
  images: string[]
  linkedin?: string
  playground?: string
  interactive?: string
  difficulty: Difficulty
  /** Figure id rendered above the article body (see features/articles/figures). */
  hero?: string
  related: string[]
  featured: boolean
  minutes: number
  body: string
}

const str = (v: FrontmatterValue | undefined, fallback = '') => (v === undefined ? fallback : String(v))
const arr = (v: FrontmatterValue | undefined) => (Array.isArray(v) ? v : v ? [String(v)] : [])

/**
 * Turns a map of { path: rawMarkdown } (from import.meta.glob) into typed, sorted entries.
 * The file name is the slug, so URLs never depend on titles.
 * Files with `draft: true` are skipped in production builds.
 */
export function buildEntries(files: Record<string, string>): ContentEntry[] {
  return Object.entries(files)
    .map(([path, raw]): ContentEntry | null => {
      const { data, body } = parseFrontmatter(raw)
      if (data.draft === true && import.meta.env.PROD) return null
      const slug = path.split('/').pop()!.replace(/\.md$/, '')
      return {
        slug,
        title: str(data.title, slug),
        summary: str(data.summary),
        date: str(data.date),
        category: str(data.category, 'General'),
        tags: arr(data.tags),
        cover: data.cover ? str(data.cover) : undefined,
        images: arr(data.images),
        linkedin: data.linkedin ? str(data.linkedin) : undefined,
        playground: data.playground ? str(data.playground) : undefined,
        interactive: data.interactive ? str(data.interactive) : undefined,
        difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(str(data.difficulty)) ? str(data.difficulty) : 'Intermediate') as Difficulty,
        hero: data.hero ? str(data.hero) : undefined,
        related: arr(data.related),
        featured: data.featured === true,
        minutes: readingMinutes(body),
        body,
      }
    })
    .filter((e): e is ContentEntry => e !== null)
    .sort((a, b) => b.date.localeCompare(a.date))
}

/** Same category or shared tags, best overlap first; explicit `related:` slugs always win. */
export function relatedEntries(entry: ContentEntry, all: ContentEntry[], limit = 3): ContentEntry[] {
  const explicit = entry.related.map((s) => all.find((e) => e.slug === s)).filter((e): e is ContentEntry => !!e)
  const scored = all
    .filter((e) => e.slug !== entry.slug && !explicit.includes(e))
    .map((e) => ({ e, score: (e.category === entry.category ? 2 : 0) + e.tags.filter((t) => entry.tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e)
  return [...explicit, ...scored].slice(0, limit)
}

export function uniqueCategories(entries: ContentEntry[]): string[] {
  return [...new Set(entries.map((e) => e.category))].sort()
}

/** Table of contents from level-2 headings; ids match rehype-slug's output for plain-text headings. */
export function headingsOf(body: string): Array<{ id: string; text: string }> {
  const withoutCode = body.replace(/```[\s\S]*?```/g, '')
  return [...withoutCode.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const text = m[1].replace(/[`*_]/g, '').trim()
    const id = text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-')
    return { id, text }
  })
}
