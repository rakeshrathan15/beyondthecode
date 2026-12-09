import { describe, expect, it } from 'vitest'
import { parseFrontmatter } from './frontmatter'
import { matchesQuery, readingMinutes } from './text'

describe('parseFrontmatter', () => {
  it('parses scalars, inline arrays and block arrays', () => {
    const src = `---
title: "N+1: the silent killer"
date: 2026-11-02
featured: true
order: 3
tags: [jpa, hibernate]
images:
  - /images/posts/a.png
  - /images/posts/b.png
---
# Body`
    const { data, body } = parseFrontmatter(src)
    expect(data.title).toBe('N+1: the silent killer')
    expect(data.date).toBe('2026-11-02')
    expect(data.featured).toBe(true)
    expect(data.order).toBe(3)
    expect(data.tags).toEqual(['jpa', 'hibernate'])
    expect(data.images).toEqual(['/images/posts/a.png', '/images/posts/b.png'])
    expect(body.trim()).toBe('# Body')
  })

  it('returns the whole source as body when there is no frontmatter', () => {
    expect(parseFrontmatter('hello').body).toBe('hello')
  })
})

describe('text helpers', () => {
  it('matches every term case-insensitively', () => {
    expect(matchesQuery('spring jpa', 'Spring Data', ['JPA'])).toBe(true)
    expect(matchesQuery('redis', 'Spring Data')).toBe(false)
  })
  it('ignores code blocks when estimating reading time', () => {
    expect(readingMinutes('word '.repeat(440) + '```\n' + 'x '.repeat(5000) + '\n```')).toBe(2)
  })
})
