import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { LabSection, Outcome, Presets, Stage, type Preset } from '@/components/lab/LabParts'
import { LifecycleDiagram } from './LifecycleDiagram'
import { LAYERS, lifecycleSteps, type Scenario } from './engine'

const PRESETS: Preset<Scenario>[] = [
  { id: 'success', title: 'Happy path', description: 'A valid order is created: 201.' },
  { id: 'validation', title: 'Invalid body', description: '@Valid fails before your method runs: 400.' },
  { id: 'unauthenticated', title: 'Expired token', description: 'Security rejects it in the filter chain: 401.' },
  { id: 'notFound', title: 'Customer not found', description: 'The service throws, the advice maps it: 404.' },
]

const SUMMARY: Record<Scenario, { tone: 'commit' | 'rollback'; title: string; body: string }> = {
  success: { tone: 'commit', title: 'Every layer did its one job', body: 'Security authenticated the caller, the DispatcherServlet routed it, Jackson and Bean Validation built a valid DTO, the service ran in a transaction, and the response was serialized before postHandle.' },
  validation: { tone: 'rollback', title: 'Rejected before your method ran', body: 'Validation happens during argument resolution. MethodArgumentNotValidException skipped the controller body and the service entirely, and the advice turned it into a 400 with field errors.' },
  unauthenticated: { tone: 'rollback', title: 'Rejected at the door', body: 'Spring Security is a servlet filter, so the request never reached the DispatcherServlet. That is why a @ControllerAdvice cannot format a 401: customize the AuthenticationEntryPoint instead.' },
  notFound: { tone: 'rollback', title: 'Thrown deep, handled centrally', body: 'The service threw a runtime exception, the transactional proxy rolled back, and the DispatcherServlet handed the exception to the @ExceptionHandler that maps it to 404.' },
}

export default function RequestLifecycleView() {
  const [scenario, setScenario] = useState<Scenario>('success')
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const steps = lifecycleSteps(scenario)
  const step = steps[index]
  const atEnd = index === steps.length - 1

  useEffect(() => {
    if (!playing) return
    if (atEnd) { setPlaying(false); return }
    const t = setTimeout(() => setIndex((i) => i + 1), 1000)
    return () => clearTimeout(t)
  }, [playing, index, atEnd])

  const choose = (s: Scenario) => { setScenario(s); setIndex(0); setPlaying(true) }
  const layerLabel = LAYERS.find((l) => l.id === step.layer)?.label

  return (
    <div className="space-y-12">
      <LabSection title="Try a scenario">
        <Presets presets={PRESETS} active={scenario} onSelect={choose} />
      </LabSection>

      <LabSection title="Follow the request" actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => { setPlaying(false); setIndex((i) => Math.max(0, i - 1)) }} disabled={index === 0} aria-label="Previous step"><ChevronLeft className="size-4" /></Button>
          <Button size="sm" onClick={() => { if (atEnd) setIndex(0); setPlaying((p) => !p) }}>
            {playing ? <><Pause className="size-4" /> Pause</> : <><Play className="size-4" /> {atEnd ? 'Replay' : 'Play'}</>}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { setPlaying(false); setIndex((i) => Math.min(steps.length - 1, i + 1)) }} disabled={atEnd} aria-label="Next step"><ChevronRight className="size-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => { setIndex(0); setPlaying(false) }}><RotateCcw className="size-4" /> Reset</Button>
        </div>
      }>
        <Stage label="Spring Boot request lifecycle">
          <div className="grid gap-8 md:grid-cols-[18rem_1fr]">
            <LifecycleDiagram steps={steps} index={index} />
            <div className="min-w-0">
              <p className="text-sm text-muted">Step {index + 1} of {steps.length} / {layerLabel} / {step.direction === 'in' ? 'request' : 'response'}</p>
              <h3 key={`${scenario}-${index}`} className={cn('mt-2 animate-fade-up font-display text-3xl font-semibold', step.status === 'error' && 'text-rollback')}>{step.title}</h3>
              <p className="mt-3 max-w-prose text-lg">{step.detail}</p>
              <ol className="mt-8 space-y-0.5 border-t border-line pt-4">
                {steps.map((s, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => { setIndex(i); setPlaying(false) }}
                      className={cn('flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm', i === index ? 'bg-surface' : 'hover:bg-surface/60', i > index && 'text-muted')}>
                      <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-muted">{i + 1}</span>
                      <span className={cn('size-1.5 shrink-0 rounded-full', s.status === 'error' ? 'bg-rollback' : s.direction === 'in' ? 'bg-signal' : 'bg-commit')} aria-hidden />
                      <span className="truncate">{s.title}</span>
                      <span className="ml-auto hidden shrink-0 text-xs text-muted sm:inline">{LAYERS.find((l) => l.id === s.layer)?.label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Stage>
      </LabSection>

      {atEnd && (
        <Outcome tone={SUMMARY[scenario].tone} title={SUMMARY[scenario].title} status={steps.at(-1)?.title}>
          <p>{SUMMARY[scenario].body}</p>
        </Outcome>
      )}
    </div>
  )
}
