import { useState } from 'react'
import { cn } from '@/lib/cn'
import { FAILURE_LABELS, simulateTransfer, type Failure } from '@/features/playground/simulators/transactions/engine'
import { FigureFrame } from './FigureFrame'

const OPTIONS: Failure[] = ['none', 'runtime', 'checked', 'checkedRollbackFor', 'swallowed']

export default function RollbackRulesFigure() {
  const [failure, setFailure] = useState<Failure>('checked')
  const r = simulateTransfer({ failure, auditPropagation: 'REQUIRED', amount: 200, balances: { A: 1000, B: 500 } })
  return (
    <FigureFrame caption="Transfer ₹200 from A to B. Pick what happens after the debit and see what the database keeps.">
      <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
        <div role="radiogroup" aria-label="What happens after the debit" className="flex flex-col gap-1.5">
          {OPTIONS.map((f) => (
            <button key={f} type="button" role="radio" aria-checked={failure === f} onClick={() => setFailure(f)}
              className={cn('rounded-lg border px-3 py-2 text-left text-sm', failure === f ? 'border-ink bg-surface font-medium' : 'border-transparent text-muted hover:text-ink')}>
              {FAILURE_LABELS[f]}
            </button>
          ))}
        </div>
        <div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[['Account A', r.finalBalances.A, 1000], ['Account B', r.finalBalances.B, 500], ['Total', r.finalBalances.A + r.finalBalances.B, 1500]].map(([label, v, before]) => (
              <div key={label} className="rounded-xl border border-line bg-surface p-3">
                <p className="text-sm text-muted">{label}</p>
                <p className={cn('font-display text-2xl font-semibold tabular-nums', v !== before && (label === 'Total' ? 'text-rollback' : 'text-signal-ink'))}>₹{v}</p>
              </div>
            ))}
          </div>
          <p className={cn('mt-4 font-medium', r.consistent ? 'text-commit' : 'text-rollback')}>
            {r.outcome === 'committed' ? 'Spring commits.' : 'Spring rolls back.'} {r.consistent ? 'Money is consistent.' : 'The debit was saved without the credit.'}
          </p>
        </div>
      </div>
    </FigureFrame>
  )
}
