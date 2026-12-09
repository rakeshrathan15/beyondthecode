import { articles } from '@/features/articles/articles'
import { caseStudies } from '@/features/system-design/caseStudies'
import { SIMULATORS } from '@/features/playground/registry'
import { interviewQuestions } from '@/content/data/interview'
import { roadmaps } from '@/content/data/roadmaps'
import { NAV_ITEMS } from '@/components/layout/nav'

export type SearchKind = 'Article' | 'Lab' | 'System design' | 'Interview' | 'Roadmap' | 'Page'
export interface SearchEntry { kind: SearchKind; title: string; url: string; hint: string; text: string }

/** Built lazily the first time search opens, so it never weighs down the first page load. */
export const searchIndex: SearchEntry[] = [
  ...SIMULATORS.map((s) => ({ kind: 'Lab' as const, title: s.title, url: `/playground/${s.id}`, hint: s.topic, text: `${s.summary} ${s.takeaways.join(' ')}` })),
  ...articles.map((a) => ({ kind: 'Article' as const, title: a.title, url: `/articles/${a.slug}`, hint: a.category, text: `${a.summary} ${a.tags.join(' ')} ${a.body}` })),
  ...caseStudies.map((c) => ({ kind: 'System design' as const, title: c.title, url: `/system-design/${c.slug}`, hint: c.category, text: `${c.summary} ${c.tags.join(' ')} ${c.body}` })),
  { kind: 'System design', title: 'Architecture explorer', url: '/system-design#explorer', hint: 'Interactive', text: 'api gateway load balancer redis kafka postgresql cdn microservices replication' },
  ...interviewQuestions.map((q) => ({ kind: 'Interview' as const, title: q.question, url: `/interview?q=${encodeURIComponent(q.question.split(' ').slice(0, 4).join(' '))}`, hint: q.category, text: q.answer })),
  ...roadmaps.map((r) => ({ kind: 'Roadmap' as const, title: `${r.title} roadmap`, url: `/roadmaps?path=${r.id}`, hint: 'Roadmap', text: r.stages.flatMap((s) => [s.title, ...s.items.map((i) => i.title)]).join(' ') })),
  ...NAV_ITEMS.map((n) => ({ kind: 'Page' as const, title: n.label, url: n.to, hint: 'Page', text: '' })),
]

/** Every term must appear; title matches rank above body matches. */
export function search(query: string, limit = 12): SearchEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return searchIndex
    .map((e) => {
      const title = e.title.toLowerCase()
      const all = `${title} ${e.hint.toLowerCase()} ${e.text.toLowerCase()}`
      if (!terms.every((t) => all.includes(t))) return null
      const score = terms.reduce((s, t) => s + (title.startsWith(t) ? 6 : title.includes(t) ? 4 : 1), 0) + (e.kind === 'Lab' ? 1 : 0)
      return { e, score }
    })
    .filter((x): x is { e: SearchEntry; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.e)
}
