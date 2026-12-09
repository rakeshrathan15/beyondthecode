import { describe, expect, it } from 'vitest'
import { CASES, matchHandler, resolve } from './engine'

const byId = (id: string) => CASES.find((c) => c.id === id)!

describe('exception handling', () => {
  it('picks the most specific @ExceptionHandler', () => {
    expect(matchHandler(byId('conflict'))?.exception).toBe('DataIntegrityViolationException')
    expect(matchHandler(byId('unexpected'))?.exception).toBe('Exception')
  })
  it('maps not-found to 404 with an advice, 500 without', () => {
    expect(resolve(byId('notFound'), true).status).toBe(404)
    expect(resolve(byId('notFound'), false).status).toBe(500)
  })
  it('validation errors are 400 even without an advice', () => {
    expect(resolve(byId('validation'), false).status).toBe(400)
  })
  it('the fallback handler never leaks exception details', () => {
    expect(JSON.stringify(resolve(byId('unexpected'), true).body)).not.toContain('NullPointer')
  })
})
