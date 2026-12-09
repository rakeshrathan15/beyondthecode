import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Plays a flow one connector at a time. `step` is the index of the active connector,
 * -1 before a run and `total` once finished. Reduced-motion users jump straight to the result.
 */
export function useStepRunner(total: number, delayMs = 650) {
  const [step, setStep] = useState(total)
  const [runId, setRunId] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (step < 0 || step >= total) return
    timer.current = setTimeout(() => setStep((s) => s + 1), delayMs)
    return () => clearTimeout(timer.current)
  }, [step, total, delayMs, runId])

  const run = useCallback(() => {
    clearTimeout(timer.current)
    setRunId((r) => r + 1)
    setStep(reduce ? total : 0)
  }, [total, reduce])

  return { step, running: step >= 0 && step < total, done: step >= total, run, runId }
}
