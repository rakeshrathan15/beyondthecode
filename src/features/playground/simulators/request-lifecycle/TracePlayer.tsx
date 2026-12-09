import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { LifecycleDiagram } from './LifecycleDiagram'
import { lifecycleSteps } from './engine'

const steps = lifecycleSteps('success')

/** The site's signature moment: a real request trace that plays on its own and pauses on demand. */
export function TracePlayer({ showLink = true }: { showLink?: boolean }) {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(!reduce)

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % steps.length), index === steps.length - 1 ? 2600 : 1250)
    return () => clearTimeout(t)
  }, [playing, index])

  const step = steps[index]
  return (
    <figure className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <figcaption className="font-mono text-sm">POST /api/orders</figcaption>
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause the request trace' : 'Play the request trace'}
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
      <div className="mt-4">
        <LifecycleDiagram steps={steps} index={index} compact />
      </div>
      <div className="mt-4 min-h-[5.5rem] border-t border-line pt-4" aria-live="off">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={index} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <p className="font-medium">{step.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted">{step.detail}</p>
          </m.div>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className="tabular-nums text-muted">{index + 1}/{steps.length}</span>
        {!playing && index < steps.length - 1 && (
          <button type="button" className="text-muted hover:text-ink" onClick={() => setIndex((i) => i + 1)}>Next step</button>
        )}
        {showLink && <Link to="/playground/request-lifecycle" className="font-medium underline decoration-concept decoration-2 underline-offset-4">Step through it yourself</Link>}
      </div>
    </figure>
  )
}
