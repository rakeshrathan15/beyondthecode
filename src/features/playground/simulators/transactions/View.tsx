import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, CircleDot, FileText, Flag, Play, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { FlowDiagram, type FlowNode, type NodeStatus } from '@/components/lab/FlowDiagram'
import { CodeBlock, LabSection, Outcome, Presets, Stage, type Preset } from '@/components/lab/LabParts'
import { useStepRunner } from '@/components/lab/useStepRunner'
import { Console, Segmented, type ConsoleTone } from '../../components/SimControls'
import { FAILURE_LABELS, simulateTransfer, type Failure, type LogKind, type Propagation } from './engine'

const INITIAL = { A: 1000, B: 500 }
const AMOUNT = 200

const STEP4: Record<Failure, string> = {
  none: `    accounts.credit(to, amount);`,
  runtime: `    throw new IllegalStateException("limit exceeded");`,
  checked: `    throw new InsufficientFundsException(); // checked`,
  checkedRollbackFor: `    throw new InsufficientFundsException(); // checked`,
  swallowed: `    try {
        checkDailyLimit(to, amount);   // throws
        accounts.credit(to, amount);
    } catch (LimitExceededException e) {
        log.warn("credit skipped", e);
    }`,
  innerRollbackOnly: `    try {
        ledgerService.credit(to, amount); // @Transactional bean, throws
    } catch (RuntimeException e) {
        log.warn("credit failed", e);
    }`,
}

const WHY: Record<Failure, string> = {
  none: 'Every statement succeeded and the method returned normally, so the proxy committed T1.',
  runtime: 'A RuntimeException left the method. Spring rolls back on unchecked exceptions and errors by default.',
  checked: 'A checked exception left the method. By default Spring commits on checked exceptions, so the debit was saved without the credit.',
  checkedRollbackFor: 'rollbackFor = Exception.class tells Spring to roll back on checked exceptions too.',
  swallowed: 'The exception was caught inside the method, so the proxy saw a normal return and committed the half-finished transfer.',
  innerRollbackOnly: 'The inner transactional bean marked T1 rollback-only. The outer method caught the exception, but Spring could not commit and threw UnexpectedRollbackException.',
}

const PRESETS: Preset<Failure>[] = (Object.keys(FAILURE_LABELS) as Failure[]).map((f) => ({
  id: f,
  title: FAILURE_LABELS[f],
  description: {
    none: 'The happy path.',
    runtime: 'An unchecked exception after the debit.',
    checked: 'A checked exception after the debit.',
    checkedRollbackFor: 'The same, with rollbackFor configured.',
    swallowed: 'try/catch inside the transactional method.',
    innerRollbackOnly: 'Another bean throws; the caller catches it.',
  }[f],
}))

const toneFor: Record<LogKind, ConsoleTone> = { tx: 'signal', sql: 'default', error: 'rollback', info: 'muted' }

export default function TransactionsView() {
  const [failure, setFailure] = useState<Failure>('checked')
  const [propagation, setPropagation] = useState<Propagation>('REQUIRED')
  const runner = useStepRunner(4, 650)
  const result = useMemo(() => simulateTransfer({ failure, auditPropagation: propagation, amount: AMOUNT, balances: INITIAL }), [failure, propagation])

  const choose = (f: Failure) => { setFailure(f); runner.run() }
  const fails = failure !== 'none'
  const status = (i: number): NodeStatus => {
    if (runner.step < 0) return 'idle'
    if (runner.running) return i === runner.step ? 'active' : i < runner.step ? 'ok' : 'idle'
    if (i === 3) return fails ? 'error' : 'ok'
    if (i === 4) return result.consistent ? 'ok' : 'error'
    return 'ok'
  }
  const nodes: FlowNode[] = [
    { id: 'begin', label: 'BEGIN T1', sub: '@Transactional proxy', icon: CircleDot },
    { id: 'debit', label: 'Debit A', sub: `−₹${AMOUNT}`, icon: ArrowUpRight },
    { id: 'audit', label: 'Audit log', sub: propagation, icon: FileText },
    { id: 'step4', label: fails ? 'Exception' : 'Credit B', sub: fails ? FAILURE_LABELS[failure] : `+₹${AMOUNT}`, icon: fails ? Zap : ArrowDownRight },
    { id: 'end', label: runner.done ? (result.outcome === 'committed' ? 'COMMIT' : 'ROLLBACK') : 'Commit or rollback?', sub: runner.done ? (result.consistent ? 'consistent' : 'inconsistent') : 'decided by the proxy', icon: Flag },
  ].map((n, i) => ({ ...n, status: status(i) }))

  const code = `@Transactional${failure === 'checkedRollbackFor' ? '(rollbackFor = Exception.class)' : ''}
public void transfer(String from, String to, BigDecimal amount) {
    accounts.debit(from, amount);
    audit.record(from, to, amount);   // ${propagation}
${STEP4[failure]}
}`
  const lost = INITIAL.A + INITIAL.B - (result.finalBalances.A + result.finalBalances.B)

  return (
    <div className="space-y-12">
      <LabSection title="Pick what goes wrong" description={`A transfer of ₹${AMOUNT} from account A to account B. Each scenario runs the transfer.`}>
        <Presets presets={PRESETS} active={failure} onSelect={choose} />
      </LabSection>

      <LabSection title="Inside the transaction" actions={<Button onClick={runner.run}><Play className="size-4" /> Run transfer</Button>}>
        <Stage label="Transaction timeline">
          <FlowDiagram label="Transaction steps" nodes={nodes}
            active={runner.running ? { index: runner.step, direction: 'forward', tone: runner.step >= 2 && fails ? 'rollback' : 'signal', runKey: runner.runId } : null}
            done={Array.from({ length: runner.done ? 4 : Math.max(0, runner.step) }, (_, i) => i)} />
          <div className="mt-6 max-w-sm">
            <Segmented label="audit.record() propagation" value={propagation} onChange={(p: Propagation) => { setPropagation(p); runner.run() }}
              options={[{ value: 'REQUIRED', label: 'REQUIRED (joins T1)' }, { value: 'REQUIRES_NEW', label: 'REQUIRES_NEW' }]} />
          </div>
        </Stage>
      </LabSection>

      <div className="grid gap-10 lg:grid-cols-2">
        <LabSection title="The code">
          <CodeBlock code={code} highlight={[1, 5, 6, 7, 8, 9, 10].filter((l) => l === 1 ? failure === 'checkedRollbackFor' : fails)} />
        </LabSection>
        <LabSection title="Database after the call">
          {runner.done ? (
            <table className="w-full text-left">
              <thead><tr className="text-sm text-muted"><th className="pb-2 font-normal">Row</th><th className="pb-2 font-normal">Before</th><th className="pb-2 font-normal">After</th></tr></thead>
              <tbody className="font-mono tabular-nums">
                <Row label="account A" before={INITIAL.A} after={result.finalBalances.A} />
                <Row label="account B" before={INITIAL.B} after={result.finalBalances.B} />
                <Row label="audit_log rows" before={0} after={result.auditRows} />
                <Row label="total money" before={INITIAL.A + INITIAL.B} after={result.finalBalances.A + result.finalBalances.B} />
              </tbody>
            </table>
          ) : <p className="text-muted" aria-live="polite">Running…</p>}
        </LabSection>
      </div>

      {runner.done && (
        <Outcome tone={result.consistent ? 'commit' : 'rollback'} status={result.outcome === 'committed' ? 'COMMIT' : 'ROLLBACK'}
          title={result.consistent ? (result.outcome === 'committed' ? 'Transfer saved, money consistent' : 'Everything undone, money consistent') : `Committed half a transfer: ₹${lost} vanished`}>
          <p>{WHY[failure]}</p>
          {propagation === 'REQUIRES_NEW' && result.outcome === 'rolledBack' && <p>The audit row survived because REQUIRES_NEW committed it in its own transaction, T2.</p>}
          <p className="text-muted">Caller sees: <code>{result.callerSees}</code></p>
        </Outcome>
      )}

      <LabSection title="Transaction log">
        <Console label="Transaction log" lines={runner.done ? result.log.map((l) => ({ text: l.text, tone: toneFor[l.kind] })) : []} emptyText="Run the transfer to see each statement." />
      </LabSection>
    </div>
  )
}

function Row({ label, before, after }: { label: string; before: number; after: number }) {
  return (
    <tr className="border-t border-line">
      <td className="py-2.5 font-sans">{label}</td>
      <td className="py-2.5 text-muted">{before}</td>
      <td className={cn('py-2.5', after !== before && 'font-semibold text-signal-ink')}>{after}</td>
    </tr>
  )
}
