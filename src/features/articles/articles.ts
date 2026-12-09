import { buildEntries, uniqueCategories } from '@/lib/content'

/** Drop a Markdown file into src/content/articles and it appears here — no code changes. */
const files = import.meta.glob('/src/content/articles/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export const articles = buildEntries(files)
export const articleCategories = uniqueCategories(articles)
export const findArticle = (slug: string) => articles.find((a) => a.slug === slug)
