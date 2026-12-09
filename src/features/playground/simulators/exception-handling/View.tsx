import { useState } from 'react'
import { Boxes, Reply, Route, ServerCog, ShieldQuestion, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { FlowDiagram, type FlowNode } from '@/components/lab/FlowDiagram'
import { LabSection, Outcome, Stage } from '@/components/lab/LabParts'
import { useStepRunner } from '@/components/lab/useStepRunner'
import { CASES, HANDLERS, resolve, type ExceptionId } from './engine'

/** Five endpoints, each failing in a different way. */
const ENDPOINTS: Array<{ id: ExceptionId; method: string; path: string }> = [
  { id: 'notFound', method: 'GET', path: '/api/orders/42' },
  { id: 'validation', method: 'POST', path: '/api/orders' },
  { id: 'conflict', method: 'POST', path: '/api/users' },
  { id: 'illegalArgument', method: 'POST', path: '/api/coupons/apply' },
  { id: 'unexpected', method: 'GET', path: '/api/invoices/7' },
]

const statusTone = (s: number) => (s >= 500 ? 'text-rollback' : 'text-signal-ink')

export default function ExceptionHandlingView() {
  const [id, setId] = useState<ExceptionId>('notFound')
  const runner = useStepRunner(4, 550)
  const c = CASES.find((x) => x.id === id)!
  const ep = ENDPOINTS.find((e) => e.id === id)!
  const withAdvice = resolve(c, true, ep.path)
  const without = resolve(c, false, ep.path)

  const pick = (next: ExceptionId) => { setId(next); runner.run() }
  const nodes: FlowNode[] = [
    { id: 'controller', label: 'Controller', sub: `${ep.method} ${ep.path}`, icon: Route },
    { id: 'thrower', label: c.thrownIn.split('.')[0].replace(/\(.*$/, ''), sub: c.className, icon: Zap },
    { id: 'dispatcher', label: 'DispatcherServlet', sub: 'processHandlerException()', icon: ServerCog },
    { id: 'resolver', label: '@RestControllerAdvice', sub: `@ExceptionHandler(${withAdvice.handler?.exception})`, icon: ShieldQuestion },
    { id: 'response', label: 'Response', sub: 'application/problem+json', icon: Reply, badge: runner.done ? String(withAdvice.status) : undefined },
  ].map((n, i) => ({
    ...n,
    status: runner.running ? (i === runner.step ? 'active' : i < runner.step ? 'ok' : 'idle') : i === 1 ? 'error' : i === 4 && withAdvice.status >= 500 ? 'error' : 'ok',
  }))

  return (
    <div className="space-y-12">
      <LabSection title="Call an endpoint" description="Five APIs, five different failures. Each call runs through the same global handler.">
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line" role="radiogroup" aria-label="Endpoints">
          {ENDPOINTS.map((e) => {
            const ce = CASES.find((x) => x.id === e.id)!
            const r = resolve(ce, true, e.path)
            return (
              <li key={e.id}>
                <button type="button" role="radio" aria-checked={id === e.id} onClick={() => pick(e.id)}
                  className={cn('grid w-full grid-cols-[4rem_1fr_auto] items-center gap-3 px-4 py-3 text-left sm:grid-cols-[4rem_1fr_16rem_3rem]', id === e.id ? 'bg-surface' : 'hover:bg-surface/60')}>
                  <span className="font-mono text-xs font-semibold text-muted">{e.method}</span>
                  <span className={cn('min-w-0 truncate font-mono text-sm', id === e.id && 'font-semibold')}>{e.path}</span>
                  <span className="hidden truncate text-sm text-muted sm:block">{ce.label}</span>
                  <span className={cn('text-right font-mono text-sm font-semibold', statusTone(r.status))}>{r.status}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </LabSection>

      <LabSection title="From exception to response">
        <Stage label="Exception path">
          <FlowDiagram label="Exception handling path" nodes={nodes}
            active={runner.running ? { index: runner.step, direction: 'forward', tone: runner.step === 0 ? 'signal' : 'rollback', runKey: runner.runId } : null}
            done={runner.done ? [0, 1, 2, 3] : Array.from({ length: Math.max(0, runner.step) }, (_, i) => i)} />
        </Stage>
      </LabSection>

      <LabSection title="Which handler wins?" description="The closest match in the exception's class hierarchy.">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <ol className="space-y-1 font-mono text-sm">
            {c.hierarchy.map((cls, i) => {
              const matched = withAdvice.handler?.exception === cls
              return (
                <li key={cls} style={{ paddingLeft: `${i * 0.9}rem` }} className={cn('[overflow-wrap:anywhere]', matched ? 'font-semibold text-signal-ink' : 'text-muted')}>
                  {i > 0 && '↳ '}{cls}{matched && '  ← handled here'}
                </li>
              )
            })}
          </ol>
          <pre className="min-w-0 overflow-x-auto rounded-xl bg-code-bg py-4 font-mono text-[0.85rem] leading-relaxed text-code-ink">
            <span className="block px-4 text-[#8b97ad]">@RestControllerAdvice</span>
            <span className="block px-4 text-[#8b97ad]">{'public class GlobalExceptionHandler {'}</span>
            {HANDLERS.map((h) => (
              <span key={h.exception} className={cn('block px-4', withAdvice.handler === h ? 'bg-signal/15 text-[#f0b232]' : 'text-[#8b97ad]')}>
                {`  @ExceptionHandler(${h.exception}.class)  // → ${h.status}`}
              </span>
            ))}
            <span className="block px-4 text-[#8b97ad]">{'}'}</span>
          </pre>
        </div>
      </LabSection>

      <LabSection title="With and without a global handler">
          <div className="grid gap-6 md:grid-cols-2">
            {[{ title: 'With @RestControllerAdvice', r: withAdvice, ct: 'application/problem+json' }, { title: 'Without', r: without, ct: 'application/json (Spring Boot /error)' }].map(({ title, r, ct }) => (
              <div key={title} className="min-w-0">
                <p className="text-sm font-medium">{title}</p>
                <p className={cn('mt-1 font-mono text-lg font-semibold', statusTone(r.status))}>HTTP {r.status}</p>
                <p className="text-xs text-muted">{ct}</p>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-code-bg p-4 font-mono text-[0.8rem] leading-relaxed text-code-ink">{JSON.stringify(r.body, null, 2)}</pre>
              </div>
            ))}
          </div>
      </LabSection>

      <Outcome tone={withAdvice.status < 500 ? 'commit' : 'neutral'} status={`${withAdvice.status} vs ${without.status}`}
        title={withAdvice.status === without.status ? 'Same status, better body' : `The handler turned a ${without.status} into a ${withAdvice.status}`}>
        <p>{c.className} was thrown in {c.thrownIn}. {withAdvice.resolvedBy}.</p>
        <p className="text-muted">Without an advice: {c.defaultResolver}. {without.status === 500 ? 'The client cannot tell a missing order from a server bug.' : 'The status is right, but the field errors are hidden by default.'}</p>
        {id === 'unexpected' && <p>The catch-all handler logs the stack trace with the trace ID and returns a generic message. Stack traces never go to clients.</p>}
        <p className="flex items-center gap-2 text-sm text-muted"><Boxes className="size-4" /> One class gives every endpoint the same RFC 9457 error format.</p>
      </Outcome>
    </div>
  )
}
