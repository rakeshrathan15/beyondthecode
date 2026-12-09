import { describe, expect, it } from 'vitest'
import { simulateTransfer, type Failure, type Propagation } from './engine'

const run = (failure: Failure, auditPropagation: Propagation = 'REQUIRED') =>
  simulateTransfer({ failure, auditPropagation, amount: 200, balances: { A: 1000, B: 500 } })

describe('transaction simulator', () => {
  it('commits both sides when nothing fails', () => {
    const r = run('none')
    expect(r.finalBalances).toEqual({ A: 800, B: 700 })
    expect(r.auditRows).toBe(1)
  })
  it('rolls back on a RuntimeException', () => {
    const r = run('runtime')
    expect(r.finalBalances).toEqual({ A: 1000, B: 500 })
    expect(r.auditRows).toBe(0)
  })
  it('commits the debit on a checked exception (money disappears)', () => {
    const r = run('checked')
    expect(r.outcome).toBe('committed')
    expect(r.finalBalances).toEqual({ A: 800, B: 500 })
    expect(r.consistent).toBe(false)
  })
  it('rolls back a checked exception when rollbackFor is set', () => {
    expect(run('checkedRollbackFor').finalBalances).toEqual({ A: 1000, B: 500 })
  })
  it('commits when the exception is swallowed', () => {
    expect(run('swallowed').consistent).toBe(false)
  })
  it('REQUIRES_NEW audit survives an outer rollback', () => {
    expect(run('runtime', 'REQUIRES_NEW').auditRows).toBe(1)
  })
  it('rollback-only from an inner REQUIRED bean surfaces as UnexpectedRollbackException', () => {
    const r = run('innerRollbackOnly')
    expect(r.outcome).toBe('rolledBack')
    expect(r.callerSees).toContain('UnexpectedRollbackException')
  })
})
