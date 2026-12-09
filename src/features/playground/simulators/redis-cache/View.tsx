import { useState } from 'react'
import { Clock, Database, MonitorSmartphone, Server, Trash2, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { FlowDiagram, type FlowNode, type NodeStatus } from '@/components/lab/FlowDiagram'
import { CodeBlock, LabSection, Outcome, Presets, Stage, type Preset } from '@/components/lab/LabParts'
import { Console, Readout, Segmented, type ConsoleTone } from '../../components/SimControls'
import { advance, evict, get, hitRatio, initialCacheState, LATENCY, update, type CacheEvent, type CacheState, type UpdateStrategy } from './engine'

type Step = { state: CacheState; event: CacheEvent }
type PresetId = 'cold' | 'warm' | 'stale' | 'ttl'

const PRESETS: Preset<PresetId>[] = [
  { id: 'cold', title: 'Cold cache', description: 'First read misses and goes to the database.' },
  { id: 'warm', title: 'Cache hit', description: 'The second read is served by Redis.' },
  { id: 'stale', title: 'Stale read', description: 'Price updated without touching the cache.' },
  { id: 'ttl', title: 'TTL expiry', description: 'The entry expires and the next read misses.' },
]

const STRATEGIES: Array<{ value: UpdateStrategy; label: string }> = [
  { value: 'cachePut', label: '@CachePut' },
  { value: 'cacheEvict', label: '@CacheEvict' },
  { value: 'none', label: 'Nothing' },
]

function describe(e: CacheEvent): { text: string; tone: ConsoleTone } {
  switch (e.type) {
    case 'hit': return { text: `GET products::${e.id} → HIT (${e.latencyMs} ms)${e.stale ? '  ⚠ stale: the database has a newer price' : ''}`, tone: e.stale ? 'rollback' : 'commit' }
    case 'miss': return { text: `GET products::${e.id} → ${e.expired ? 'EXPIRED' : 'MISS'} → SELECT from database → SET with TTL (${e.latencyMs} ms)`, tone: 'signal' }
    case 'update': return { text: `UPDATE product ${e.id} price=${e.value.price} → ${e.strategy === 'cachePut' ? 'SET products::' + e.id : e.strategy === 'cacheEvict' ? 'DEL products::' + e.id : 'cache untouched'}`, tone: e.strategy === 'none' ? 'rollback' : 'default' }
    case 'evict': return { text: `DEL products::${e.id}`, tone: 'muted' }
    case 'tick': return { text: `⏱ +${e.seconds}s${e.expired.length ? `, expired: ${e.expired.map((i) => 'products::' + i).join(', ')}` : ''}`, tone: 'muted' }
  }
}

function explain(e: CacheEvent | undefined, ttl: number): { tone: 'commit' | 'rollback' | 'neutral'; title: string; body: string; status?: string } {
  if (!e) return { tone: 'neutral', title: 'Waiting for a request', body: 'Pick a scenario or press Get on a product.' }
  switch (e.type) {
    case 'hit': return e.stale
      ? { tone: 'rollback', title: 'Fast, but wrong', status: `${e.latencyMs} ms`, body: 'Redis answered in about a millisecond, but with an old price. The database was updated without updating or evicting the cache, so readers see stale data until the TTL runs out.' }
      : { tone: 'commit', title: 'Cache hit', status: `${e.latencyMs} ms`, body: '@Cacheable found the key in Redis and returned it without running the method, so the database was not touched.' }
    case 'miss': return { tone: 'neutral', title: e.expired ? 'Expired, so a miss' : 'Cache miss', status: `${e.latencyMs} ms`, body: `The key was ${e.expired ? 'past its TTL' : 'not in Redis'}, so the method ran, read the database and stored the result for ${ttl} seconds.` }
    case 'update': return e.strategy === 'none'
      ? { tone: 'rollback', title: 'Database changed, cache did not', body: 'The next read of this product will be a fast, stale hit. Add @CacheEvict (safest) or @CachePut.' }
      : { tone: 'commit', title: e.strategy === 'cachePut' ? 'Cache refreshed with @CachePut' : 'Cache entry evicted', body: e.strategy === 'cachePut' ? 'The method ran and its return value replaced the cached entry.' : 'The key was deleted. The next read misses once and reloads fresh data. Evicting avoids races where an older value overwrites a newer one.' }
    case 'evict': return { tone: 'neutral', title: 'Entry evicted', body: 'The next read will miss and reload from the database.' }
    case 'tick': return { tone: 'neutral', title: `Time moved on ${e.seconds} seconds`, body: e.expired.length ? `Redis removed ${e.expired.length} expired key(s).` : 'No entries expired yet.' }
  }
}

export default function RedisCacheView() {
  const [state, setState] = useState<CacheState>(() => initialCacheState(30))
  const [log, setLog] = useState<CacheEvent[]>([])
  const [strategy, setStrategy] = useState<UpdateStrategy>('cacheEvict')
  const [preset, setPreset] = useState<PresetId | null>(null)
  const [runKey, setRunKey] = useState(0)

  const apply = (...steps: Array<(s: CacheState) => Step>) => (from: CacheState, events: CacheEvent[]) => {
    let s = from
    const evs = [...events]
    for (const step of steps) { const r = step(s); s = r.state; evs.unshift(r.event) }
    setState(s); setLog(evs.slice(0, 40)); setRunKey((k) => k + 1)
  }
  const act = (step: (s: CacheState) => Step) => { setPreset(null); apply(step)(state, log) }

  function applyPreset(id: PresetId) {
    setPreset(id)
    const fresh = initialCacheState(30)
    if (id === 'cold') apply((s) => get(s, 1))(fresh, [])
    if (id === 'warm') apply((s) => get(s, 1), (s) => get(s, 1))(fresh, [])
    if (id === 'stale') { setStrategy('none'); apply((s) => get(s, 1), (s) => update(s, 1, s.db[1].price + 100, 'none'), (s) => get(s, 1))(fresh, []) }
    if (id === 'ttl') apply((s) => get(s, 1), (s) => advance(s, 30), (s) => get(s, 1))(fresh, [])
  }

  const last = log[0]
  const hit = last?.type === 'hit'
  const toDb = last?.type === 'miss' || last?.type === 'update'
  const st = (i: number): NodeStatus => {
    if (!last || last.type === 'tick' || last.type === 'evict') return i === 2 ? 'active' : 'idle'
    if (i <= 1) return 'ok'
    if (i === 2) return hit ? (last.stale ? 'error' : 'ok') : 'ok'
    return toDb ? 'active' : 'skipped'
  }
  const nodes: FlowNode[] = [
    { id: 'client', label: 'Client', sub: 'GET /products/{id}', icon: MonitorSmartphone },
    { id: 'service', label: 'ProductService', sub: '@Cacheable', icon: Server },
    { id: 'redis', label: 'Redis', sub: `≈ ${LATENCY.redis} ms`, icon: Zap, badge: hit ? 'HIT' : last?.type === 'miss' ? 'MISS' : undefined },
    { id: 'db', label: 'PostgreSQL', sub: `≈ ${LATENCY.database} ms`, icon: Database },
  ].map((n, i) => ({ ...n, status: st(i) }))
  const why = explain(last, state.ttl)

  return (
    <div className="space-y-12">
      <LabSection title="Try a scenario">
        <Presets presets={PRESETS} active={preset} onSelect={applyPreset} />
      </LabSection>

      <LabSection title="Request path" description="Cache-aside: check Redis first, fall back to the database, then store the result.">
        <Stage label="Cache-aside flow">
          <FlowDiagram label="Client to database" nodes={nodes} done={last && last.type !== 'tick' ? (toDb ? [0, 1, 2] : [0, 1]) : []}
            active={last && last.type !== 'tick' && last.type !== 'evict' ? { index: toDb ? 2 : 1, direction: 'forward', tone: hit ? (last.stale ? 'rollback' : 'commit') : 'signal', runKey } : null} />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Readout label="Hit ratio" value={`${Math.round(hitRatio(state) * 100)}%`} tone="commit" />
            <Readout label="Hits / misses" value={`${state.hits} / ${state.misses}`} />
            <Readout label="Total latency" value={`${state.totalLatencyMs} ms`} />
            <Readout label="Simulated clock" value={`${state.now}s`} />
          </div>
        </Stage>
      </LabSection>

      <Outcome tone={why.tone} title={why.title} status={why.status}><p>{why.body}</p></Outcome>

      <div className="grid gap-10 lg:grid-cols-2">
        <LabSection title="Products" actions={<Button variant="secondary" size="sm" onClick={() => act((s) => advance(s, 10))}><Clock className="size-4" /> +10 s</Button>}>
          <Segmented label="When a price changes" value={strategy} options={STRATEGIES} onChange={(v: UpdateStrategy) => { setPreset(null); setStrategy(v) }} wrap />
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {Object.values(state.db).map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2 py-3">
                <span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className="text-sm text-muted">Database price ₹{p.price}</span></span>
                <Button size="sm" variant="secondary" onClick={() => act((s) => get(s, p.id))}>Get</Button>
                <Button size="sm" variant="ghost" onClick={() => act((s) => update(s, p.id, s.db[p.id].price + 100, strategy))}>+₹100</Button>
              </li>
            ))}
          </ul>
        </LabSection>

        <LabSection title="Redis contents">
          {Object.keys(state.cache).length === 0 ? <p className="rounded-xl border border-dashed border-line p-6 text-muted">Empty. Get a product to populate it.</p> : (
            <ul className="space-y-2">
              {Object.entries(state.cache).map(([id, e]) => {
                const ttlLeft = e.expiresAt - state.now
                const stale = e.value.price !== state.db[Number(id)].price
                return (
                  <li key={id} className={cn('rounded-xl border p-3', stale ? 'border-rollback/60 bg-rollback/5' : 'border-line bg-surface')}>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">products::{id}</span>
                      <span className="text-sm">₹{e.value.price}</span>
                      {stale && <span className="text-sm text-rollback">stale</span>}
                      <Button size="sm" variant="ghost" className="ml-auto" onClick={() => act((s) => evict(s, Number(id)))} aria-label={`Evict products::${id}`}><Trash2 className="size-4" /></Button>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" role="meter" aria-valuemin={0} aria-valuemax={state.ttl} aria-valuenow={ttlLeft} aria-label="Time to live">
                      <div className="h-full bg-signal transition-[width]" style={{ width: `${(ttlLeft / state.ttl) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted">TTL {ttlLeft}s</p>
                  </li>
                )
              })}
            </ul>
          )}
        </LabSection>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <LabSection title="Commands"><Console label="Cache commands" lines={log.map(describe)} emptyText="Nothing yet." maxHeight="max-h-72" /></LabSection>
        <LabSection title="The Spring code">
          <CodeBlock code={`@Cacheable(value = "products", key = "#id")
public Product get(long id) { return repo.findById(id).orElseThrow(); }

${strategy === 'cachePut' ? '@CachePut(value = "products", key = "#id")\n' : strategy === 'cacheEvict' ? '@CacheEvict(value = "products", key = "#id")\n' : '// no cache annotation: Redis keeps the old value\n'}public Product updatePrice(long id, int price) { ... }

// TTL lives on the cache manager, not the annotation
RedisCacheConfiguration.defaultCacheConfig()
    .entryTtl(Duration.ofSeconds(${state.ttl}));`} highlight={[4]} />
        </LabSection>
      </div>
    </div>
  )
}
