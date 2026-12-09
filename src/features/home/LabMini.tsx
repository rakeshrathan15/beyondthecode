/** Tiny "live" previews for the homepage lab tiles, drawn with theme tokens. */
export function LabMini({ id }: { id: string }) {
  switch (id) {
    case 'jwt':
      return (
        <div className="font-mono text-[0.8rem] leading-relaxed break-all">
          <span className="text-rollback">eyJhbGciOiJIUzI1NiJ9</span>.<span className="text-concept">eyJyb2xlIjoiQURNSU4ifQ</span>.<span className="text-commit line-through">SflKxwRJSMeKKF2QT4f</span>
          <span className="mt-3 block w-fit rounded-md bg-rollback/15 px-2 py-0.5 text-sm font-semibold text-rollback">401 signature mismatch</span>
        </div>
      )
    case 'n-plus-one':
      return (
        <div className="flex flex-wrap gap-1" aria-hidden>
          {Array.from({ length: 48 }, (_, i) => <span key={i} className={i === 0 ? 'size-2.5 rounded-[3px] bg-signal' : 'size-2.5 rounded-[3px] bg-rollback/80'} />)}
        </div>
      )
    case 'transactions':
      return (
        <div className="grid grid-cols-3 gap-2 font-mono text-sm" aria-hidden>
          {[['A', '800', 'text-signal-ink'], ['B', '500', 'text-muted'], ['Total', '1300', 'text-rollback']].map(([k, v, c]) => (
            <div key={k} className="rounded-lg border border-line p-2"><span className="text-xs text-muted">{k}</span><span className={`block text-lg ${c}`}>{v}</span></div>
          ))}
        </div>
      )
    case 'redis-cache':
      return (
        <div className="space-y-2 font-mono text-sm" aria-hidden>
          <div className="flex items-center gap-2"><span className="h-2 w-16 rounded-full bg-commit" /><span className="text-commit">HIT 1 ms</span></div>
          <div className="flex items-center gap-2"><span className="h-2 w-40 rounded-full bg-signal" /><span className="text-signal-ink">MISS 46 ms</span></div>
        </div>
      )
    case 'thread-pool':
      return (
        <div className="space-y-1.5" aria-hidden>
          {[0.7, 0.45, 1, 1].map((w, i) => (
            <div key={i} className="h-3 rounded-full bg-surface-2"><div className={i < 2 ? 'h-full rounded-full bg-concept' : 'h-full rounded-full bg-rollback/70'} style={{ width: `${w * 100}%` }} /></div>
          ))}
        </div>
      )
    case 'exception-handling':
      return (
        <div className="flex flex-wrap gap-2 font-mono text-sm" aria-hidden>
          {['404', '400', '409', '500'].map((c) => <span key={c} className={c === '500' ? 'rounded-md bg-rollback/15 px-2 py-0.5 text-rollback' : 'rounded-md bg-signal/15 px-2 py-0.5 text-signal-ink'}>{c}</span>)}
        </div>
      )
    default:
      return null
  }
}
