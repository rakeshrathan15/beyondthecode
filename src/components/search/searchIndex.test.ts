import { describe, expect, it, vi } from 'vitest'

vi.mock('@/features/playground/registry', () => ({
  SIMULATORS: [{ id: 'jwt', title: 'JWT authentication', topic: 'Security', summary: 'tokens', takeaways: [] }],
}))
vi.mock('@/features/articles/articles', () => ({ articles: [{ slug: 'n1', title: 'The N+1 query problem', category: 'JPA', summary: 'lazy loading', tags: ['jpa'], body: '' }] }))
vi.mock('@/features/system-design/caseStudies', () => ({ caseStudies: [] }))

const { search } = await import('./searchIndex')

describe('global search', () => {
  it('finds labs and articles by title', () => {
    expect(search('jwt')[0].url).toBe('/playground/jwt')
    expect(search('n+1')[0].url).toBe('/articles/n1')
  })
  it('requires every term', () => {
    expect(search('jwt nonexistentterm')).toEqual([])
  })
})
