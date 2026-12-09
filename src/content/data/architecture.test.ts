import { describe, expect, it } from 'vitest'
import { ARCH_COMPONENTS, ARCH_EDGES, ARCH_FLOWS } from './architecture'

const ids = new Set(ARCH_COMPONENTS.map((c) => c.id))

describe('architecture explorer data', () => {
  it('edges connect existing components', () => {
    for (const [a, b] of ARCH_EDGES) { expect(ids.has(a)).toBe(true); expect(ids.has(b)).toBe(true) }
  })
  it('every flow step is connected to an earlier step', () => {
    for (const f of ARCH_FLOWS) {
      f.path.forEach((id, i) => {
        expect(ids.has(id)).toBe(true)
        if (i === 0) return
        const linked = f.path.slice(0, i).some((prev) => ARCH_EDGES.some(([a, b]) => (a === prev && b === id) || (b === prev && a === id)))
        expect(linked, `${f.id}: ${id}`).toBe(true)
      })
    }
  })
})
