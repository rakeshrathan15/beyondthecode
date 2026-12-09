import { useState } from 'react'
import { simulateNPlusOne, type FetchStrategy } from '@/features/playground/simulators/n-plus-one/engine'
import { RangeField } from '@/features/playground/components/SimControls'
import { cn } from '@/lib/cn'
import { FigureFrame } from './FigureFrame'

const LANES: Array<{ strategy: FetchStrategy; label: string }> = [
  { strategy: 'lazy', label: 'Lazy loop' },
  { strategy: 'batch', label: 'Batch fetch (size 10)' },
  { strategy: 'joinFetch', label: 'JOIN FETCH' },
]

export default function NPlusOneFigure() {
  const [n, setN] = useState(20)
  return (
    <FigureFrame caption="Each square is one database round trip. Counts follow Hibernate's documented behaviour; they are not measured timings.">
      <div className="max-w-sm"><RangeField label="Authors loaded" value={n} min={1} max={60} onChange={setN} /></div>
      <div className="mt-6 space-y-5">
        {LANES.map(({ strategy, label }) => {
          const r = simulateNPlusOne({ authors: n, booksPerAuthor: 3, strategy, batchSize: 10, roundTripMs: 2 })
          return (
            <div key={strategy}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{label}</span>
                <span className={cn('font-mono text-sm', r.queryCount > 5 ? 'text-rollback' : 'text-commit')}>{r.queryCount} {r.queryCount === 1 ? 'query' : 'queries'}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1" aria-hidden>
                {Array.from({ length: r.queryCount }, (_, i) => (
                  <span key={i} className={cn('size-3 rounded-[3px]', i === 0 ? 'bg-signal' : r.queryCount > 5 ? 'bg-rollback/70' : 'bg-commit')} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </FigureFrame>
  )
}
