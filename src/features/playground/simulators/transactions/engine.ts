/**
 * Spring @Transactional semantics for a money transfer:
 *   debit(A) → audit.record() → [failure point] → credit(B)
 * Rollback rules follow Spring's defaults: roll back on RuntimeException/Error, commit on checked
 * exceptions unless rollbackFor says otherwise. REQUIRES_NEW commits independently of the caller.
 */
export type Failure = 'none' | 'runtime' | 'checked' | 'checkedRollbackFor' | 'swallowed' | 'innerRollbackOnly'
export type Propagation = 'REQUIRED' | 'REQUIRES_NEW'

export interface TxInput {
  failure: Failure
  auditPropagation: Propagation
  amount: number
  balances: { A: number; B: number }
}

export type LogKind = 'tx' | 'sql' | 'error' | 'info'
export interface LogLine { kind: LogKind; text: string }

export interface TxResult {
  log: LogLine[]
  finalBalances: { A: number; B: number }
  auditRows: number
  outcome: 'committed' | 'rolledBack'
  callerSees: string
  consistent: boolean
}

export const FAILURE_LABELS: Record<Failure, string> = {
  none: 'No failure',
  runtime: 'RuntimeException',
  checked: 'Checked exception',
  checkedRollbackFor: 'Checked + rollbackFor',
  swallowed: 'Exception caught and logged',
  innerRollbackOnly: 'Inner bean fails, outer catches',
}

export function simulateTransfer(input: TxInput): TxResult {
  const log: LogLine[] = []
  const committed = { ...input.balances }
  let committedAudit = 0
  // Pending changes in the outer transaction T1
  const pending = { ...input.balances }
  let pendingAudit = 0

  const push = (kind: LogKind, text: string) => log.push({ kind, text })

  push('tx', 'BEGIN T1  (transfer, REQUIRED)')
  pending.A -= input.amount
  push('sql', `UPDATE account SET balance = ${pending.A} WHERE id = 'A'   -- in T1, not yet visible`)

  if (input.auditPropagation === 'REQUIRED') {
    push('tx', 'audit.record() joins T1')
    pendingAudit += 1
    push('sql', 'INSERT INTO audit_log ...   -- in T1')
  } else {
    push('tx', 'SUSPEND T1, BEGIN T2  (audit.record, REQUIRES_NEW)')
    push('sql', 'INSERT INTO audit_log ...   -- in T2')
    committedAudit += 1
    push('tx', 'COMMIT T2, RESUME T1  — audit row is now durable')
  }

  let rollback = false
  let callerSees = 'transfer() returned normally'

  switch (input.failure) {
    case 'none':
      pending.B += input.amount
      push('sql', `UPDATE account SET balance = ${pending.B} WHERE id = 'B'   -- in T1`)
      break
    case 'runtime':
      push('error', 'throw new IllegalStateException("limit exceeded")   // unchecked')
      push('info', 'Proxy sees a RuntimeException → rollback')
      rollback = true
      callerSees = 'IllegalStateException propagated to the caller'
      break
    case 'checked':
      push('error', 'throw new InsufficientFundsException()   // checked')
      push('info', 'Proxy sees a checked exception → COMMIT (default rule)')
      callerSees = 'InsufficientFundsException propagated, but the debit was committed'
      break
    case 'checkedRollbackFor':
      push('error', 'throw new InsufficientFundsException()   // checked, rollbackFor = Exception.class')
      push('info', 'rollbackFor matches → rollback')
      rollback = true
      callerSees = 'InsufficientFundsException propagated to the caller'
      break
    case 'swallowed':
      push('error', 'checkDailyLimit() throws inside try { … }')
      push('info', 'catch (LimitExceededException e) { log.warn(...) }  — credit skipped, method returns normally')
      push('info', 'Proxy sees a normal return → COMMIT')
      break
    case 'innerRollbackOnly':
      push('tx', 'ledgerService.credit() joins T1  (another bean, REQUIRED)')
      push('error', 'ledgerService.credit() throws RuntimeException')
      push('info', 'Inner proxy marks T1 as rollback-only')
      push('info', 'Outer method catches the exception and returns normally')
      push('info', 'Proxy tries to commit, finds rollback-only → rollback')
      rollback = true
      callerSees = 'UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only'
      break
  }

  if (rollback) {
    push('tx', 'ROLLBACK T1')
  } else {
    committed.A = pending.A
    committed.B = pending.B
    committedAudit += pendingAudit
    push('tx', 'COMMIT T1')
  }

  const total = input.balances.A + input.balances.B
  return {
    log,
    finalBalances: committed,
    auditRows: committedAudit,
    outcome: rollback ? 'rolledBack' : 'committed',
    callerSees,
    consistent: committed.A + committed.B === total,
  }
}
