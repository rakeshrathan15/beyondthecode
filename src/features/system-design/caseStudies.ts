import { buildEntries, uniqueCategories } from '@/lib/content'

/** Drop a Markdown file into src/content/system-design to publish a new case study. */
const files = import.meta.glob('/src/content/system-design/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export const caseStudies = buildEntries(files)
export const caseStudyCategories = uniqueCategories(caseStudies)
export const findCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug)
