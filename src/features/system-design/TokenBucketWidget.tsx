import { useEffect, useRef, useState } from 'react'
import { Send, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { Console, Panel, RangeField, type ConsoleTone } from '@/features/playground/components/SimControls'
import { refill, tryConsume, type Bucket } from './tokenBucket'

const now = () => performance.now() / 1000

export function TokenBucketWidget() {
  const [capacity, setCapacity] = useState(5)
  const [rate, setRate] = useState(1)
  const bucketRef = useRef<Bucket>({ tokens: 5, lastRefill: now() })
  const [tokens, setTokens] = useState(5)
  const [log, setLog] = useState<Array<{ text: string; tone: ConsoleTone }>>([])
  const counter = useRef(0)
  const cfg = { capacity, ratePerSecond: rate }
  const cfgRef = useRef(cfg)
  cfgRef.current = cfg

  useEffect(() => {
    bucketRef.current = { tokens: capacity, lastRefill: now() }
    setTokens(capacity)
  }, [capacity, rate])

  useEffect(() => {
    const t = setInterval(() => {
      bucketRef.current = refill(bucketRef.current, cfgRef.current, now())
      setTokens(bucketRef.current.tokens)
    }, 100)
    return () => clearInterval(t)
  }, [])

  function send(n: number) {
    const lines: Array<{ text: string; tone: ConsoleTone }> = []
    for (let i = 0; i < n; i++) {
      const d = tryConsume(bucketRef.current, cfg, now())
      bucketRef.current = d.bucket
      counter.current++
      lines.push(d.allowed
        ? { text: `#${counter.current}  200 OK`, tone: 'commit' }
        : { text: `#${counter.current}  429 Too Many Requests  Retry-After: ${Math.ceil(d.retryAfterSeconds)}s`, tone: 'rollback' })
    }
    setTokens(bucketRef.current.tokens)
    setLog((l) => [...lines.reverse(), ...l].slice(0, 30))
  }

  return (
    <div className="not-prose mb-12 grid gap-5 md:grid-cols-[1fr_1.2fr] grid-cols-1 [&>*]:min-w-0">
      <Panel title="Token bucket">
        <div className="space-y-4">
          <RangeField label="Capacity (burst size)" value={capacity} min={1} max={10} onChange={setCapacity} />
          <RangeField label="Refill rate" value={rate} min={0.5} max={5} step={0.5} onChange={setRate} suffix=" /s" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2" aria-label={`${Math.floor(tokens)} of ${capacity} tokens available`} role="img">
          {Array.from({ length: capacity }, (_, i) => {
            const fill = Math.max(0, Math.min(1, tokens - i))
            return (
              <span key={i} className="relative size-7 overflow-hidden rounded-full border-2 border-signal">
                <span className="absolute inset-x-0 bottom-0 bg-signal" style={{ height: `${fill * 100}%` }} />
              </span>
            )
          })}
        </div>
        <p className="mt-2 text-sm text-muted tabular-nums">{tokens.toFixed(1)} tokens available</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => send(1)}><Send className="size-4" /> Send request</Button>
          <Button size="sm" variant="secondary" onClick={() => send(10)}><Zap className="size-4" /> Burst of 10</Button>
        </div>
      </Panel>
      <Panel title="Responses">
        <Console label="Rate limiter responses" lines={log} emptyText="Send a request or a burst." maxHeight="max-h-72" />
        <p className={cn('mt-3 text-sm text-muted')}>Average throughput is capped at {rate} per second; short bursts of up to {capacity} pass immediately.</p>
      </Panel>
    </div>
  )
}
