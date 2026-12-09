import { describe, expect, it } from 'vitest'
import { layersReached, lifecycleSteps } from './engine'

describe('request lifecycle', () => {
  it('success reaches the database and ends with 201', () => {
    const steps = lifecycleSteps('success')
    expect(layersReached(steps).has('database')).toBe(true)
    expect(steps.at(-1)?.title).toBe('201 Created')
  })
  it('an unauthenticated request never reaches the DispatcherServlet', () => {
    expect(layersReached(lifecycleSteps('unauthenticated')).has('dispatcher')).toBe(false)
  })
  it('a validation failure never reaches the service', () => {
    const r = layersReached(lifecycleSteps('validation'))
    expect(r.has('service')).toBe(false)
    expect(lifecycleSteps('validation').at(-1)?.title).toBe('400 Bad Request')
  })
  it('postHandle comes after the body is written on success', () => {
    const titles = lifecycleSteps('success').map((s) => s.title)
    expect(titles.indexOf('postHandle()')).toBeGreaterThan(titles.indexOf('Body written'))
  })
})
