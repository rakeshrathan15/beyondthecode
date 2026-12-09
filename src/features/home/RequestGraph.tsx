import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

/**
 * Hero experiment: an API request travelling through a Spring Boot app as a node graph.
 * Pick what goes wrong; the packet stops where the real framework would stop it.
 * Wide screens get a left-to-right zigzag, phones a top-to-bottom one, so labels stay readable.
 */
type NodeId = 'client' | 'security' | 'controller' | 'service' | 'db'
type Layout = { w: number; h: number; nodes: Record<NodeId, { x: number; y: number }>; back: (from: { x: number; y: number }) => string; label: { x: number; y: number } }

const LABELS: Record<NodeId, { label: string; sub: string }> = {
  client: { label: 'Client', sub: 'POST /orders' },
  security: { label: 'Security', sub: 'JWT filter' },
  controller: { label: 'Controller', sub: '@Valid DTO' },
  service: { label: 'Service', sub: '@Transactional' },
  db: { label: 'Database', sub: 'PostgreSQL' },
}
const ORDER: NodeId[] = ['client', 'security', 'controller', 'service', 'db']

const WIDE: Layout = {
  w: 660, h: 330,
  nodes: { client: { x: 70, y: 170 }, security: { x: 205, y: 80 }, controller: { x: 340, y: 170 }, service: { x: 475, y: 80 }, db: { x: 590, y: 170 } },
  back: (f) => `M${f.x},${f.y + 26} Q${(f.x + 70) / 2},300 70,196`,
  label: { x: 330, y: 300 },
}
const TALL: Layout = {
  w: 330, h: 470,
  nodes: { client: { x: 80, y: 40 }, security: { x: 240, y: 125 }, controller: { x: 80, y: 210 }, service: { x: 240, y: 295 }, db: { x: 165, y: 385 } },
  back: (f) => `M${f.x - 56},${f.y} Q10,${(f.y + 40) / 2 + 40} 24,40`,
  label: { x: 30, y: 455 },
}

export type Scenario = 'ok' | 'token' | 'body' | 'missing'
export const SCENARIOS: Array<{ id: Scenario; label: string; stop: NodeId; status: number; text: string }> = [
  { id: 'ok', label: 'Valid request', stop: 'db', status: 201, text: 'Every layer passed. The order was saved and the transaction committed.' },
  { id: 'token', label: 'Expired token', stop: 'security', status: 401, text: 'Rejected in the security filter chain. No controller code ever ran.' },
  { id: 'body', label: 'Invalid body', stop: 'controller', status: 400, text: '@Valid failed while binding the DTO, before your method was called.' },
  { id: 'missing', label: 'Unknown customer', stop: 'db', status: 404, text: 'The query found nothing, the service threw, and the global handler answered 404.' },
]

function useNarrow() {
  const query = '(max-width: 639px)'
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

export function RequestGraph({ className }: { className?: string }) {
  const [scenario, setScenario] = useState<Scenario>('ok')
  const [run, setRun] = useState(0)
  const L = useNarrow() ? TALL : WIDE
  const sc = SCENARIOS.find((s) => s.id === scenario)!
  const stopIdx = ORDER.indexOf(sc.stop)
  const failed = sc.status >= 400
  const tone = failed ? 'var(--c-rollback)' : 'var(--c-commit)'
  const stop = L.nodes[sc.stop]
  const forward = ORDER.slice(0, stopIdx + 1).map((id, i) => `${i ? 'L' : 'M'}${L.nodes[id].x},${L.nodes[id].y}`).join(' ')
  const back = L.back(stop)
  const travel = `${forward} ${back.replace(/^M[^ ]+/, `L${back.split(' ')[0].slice(1)}`)}`
  const dur = `${1 + stopIdx * 0.45}s`

  // SMIL animations added after page load must be started explicitly, otherwise they jump to the end.
  const motion = useRef<SVGAnimateMotionElement>(null)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    motion.current?.beginElement()
  }, [run, L])

  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const pick = (s: Scenario) => { setScenario(s); setRun((r) => r + 1) }

  return (
    <div className={cn('w-full', className)}>
      <div role="group" aria-label="Choose what goes wrong" className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button key={s.id} type="button" aria-pressed={scenario === s.id} onClick={() => pick(s.id)}
            className={cn('rounded-full border px-3.5 py-1.5 text-sm transition-colors',
              scenario === s.id ? 'border-concept bg-concept/15 text-ink' : 'border-line text-muted hover:border-concept/50 hover:text-ink')}>
            {s.label}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${L.w} ${L.h}`} className="mt-5 w-full" role="img" aria-label={`Request flow: ${sc.label}, HTTP ${sc.status}`}>
        <defs>
          <pattern id="rg-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--c-stage-dot)" /></pattern>
        </defs>
        <rect width={L.w} height={L.h} fill="url(#rg-dots)" />
        {ORDER.slice(0, -1).map((id, i) => {
          const a = L.nodes[id], b = L.nodes[ORDER[i + 1]]
          const on = i < stopIdx
          return <line key={id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on ? 'var(--c-concept)' : 'var(--c-line)'} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={on ? '' : '5 6'} />
        })}
        <path d={back} fill="none" stroke={tone} strokeWidth="2" strokeDasharray="4 6" opacity="0.85" />
        <text x={L.label.x} y={L.label.y} textAnchor={L === WIDE ? 'middle' : 'start'} fill={tone} fontSize="13" fontFamily="var(--font-mono)" fontWeight="600">HTTP {sc.status} ← response</text>

        {ORDER.map((id, i) => {
          const n = L.nodes[id]
          const isStop = id === sc.stop
          const on = i <= stopIdx
          return (
            <g key={id} transform={`translate(${n.x - 56},${n.y - 26})`} opacity={on ? 1 : 0.45}>
              {isStop && <rect x="-5" y="-5" width="122" height="62" rx="16" fill="none" stroke={tone} strokeOpacity="0.3" strokeWidth="5" />}
              <rect width="112" height="52" rx="12" fill="var(--c-surface)" stroke={isStop ? tone : on ? 'var(--c-concept)' : 'var(--c-line)'} strokeWidth={isStop ? 2.5 : 1.5} />
              <text x="56" y="23" textAnchor="middle" fill="var(--c-ink)" fontSize="14" fontWeight="600">{LABELS[id].label}</text>
              <text x="56" y="40" textAnchor="middle" fill="var(--c-muted)" fontSize="11" fontFamily="var(--font-mono)">{LABELS[id].sub}</text>
            </g>
          )
        })}

        {!reduce && <circle key={`${run}-${L.w}`} r="7" fill={tone} stroke="var(--c-bg)" strokeWidth="2.5">
          <animateMotion ref={motion} begin="indefinite" dur={dur} fill="freeze" path={travel} />
        </circle>}
      </svg>

      <p aria-live="polite" className="mt-2 flex items-start gap-3 text-[0.95rem] text-muted">
        <span className="shrink-0 rounded-md px-2 py-0.5 font-mono text-sm font-semibold" style={{ background: `color-mix(in srgb, ${tone} 15%, transparent)`, color: tone }}>{sc.status}</span>
        <span className="text-ink/85">{sc.text}</span>
      </p>
    </div>
  )
}
