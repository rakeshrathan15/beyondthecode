import { useEffect, useMemo, useState } from 'react'
import { Boxes, Code2, Database, Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { FlowDiagram, type FlowNode } from '@/components/lab/FlowDiagram'
import { CodeBlock, LabSection, Outcome, Presets, Stage, type Preset } from '@/components/lab/LabParts'
import { Console, RangeField, Segmented } from '../../components/SimControls'
import { simulateNPlusOne, type FetchStrategy } from './engine'

const STRATEGIES: Array<{ value: FetchStrategy; label: string }> = [
  { value: 'lazy', label: 'Lazy loop' },
  { value: 'joinFetch', label: 'JOIN FETCH' },
  { value: 'entityGraph', label: '@EntityGraph' },
  { value: 'batch', label: 'Batch fetch' },
]

const CODE: Record<FetchStrategy, string> = {
  lazy: `List<Author> authors = authorRepository.findAll();
authors.forEach(a -> a.getBooks().size()); // touches each lazy collection`,
  joinFetch: `@Query("select a from Author a left join fetch a.books")
List<Author> findAllWithBooks();`,
  entityGraph: `@EntityGraph(attributePaths = "books")
List<Author> findAll();`,
  batch: `# application.properties
spring.jpa.properties.hibernate.default_batch_fetch_size=BATCH`,
}

const WHY: Record<FetchStrategy, (n: number, q: number, b: number) => { tone: 'commit' | 'rollback'; title: string; body: string; tradeoff: string }> = {
  lazy: (n, q) => ({ tone: q > 10 ? 'rollback' : 'commit', title: `${q} queries for ${n} authors`, body: 'Hibernate loads the authors, then fetches each lazy books collection the first time the loop touches it: one query per author.', tradeoff: 'Fine for one entity by id. In a loop over a list it grows with every row, and each query is a network round trip.' }),
  joinFetch: (n) => ({ tone: 'commit', title: `1 query for ${n} authors`, body: 'A left join fetch loads authors and their books in a single SQL statement.', tradeoff: 'With a Pageable, Hibernate paginates in memory because SQL limits count joined rows, not authors. Two List collections in one fetch throw MultipleBagFetchException.' }),
  entityGraph: (n) => ({ tone: 'commit', title: `1 query for ${n} authors`, body: '@EntityGraph tells Spring Data to add the same left join, without writing JPQL.', tradeoff: 'Same pagination caveat as JOIN FETCH. Good for keeping derived query methods readable.' }),
  batch: (n, q, b) => ({ tone: q > 10 ? 'rollback' : 'commit', title: `${q} queries for ${n} authors`, body: `Collections stay lazy, but Hibernate loads books for up to ${b} authors per query: 1 + ⌈${n} / ${b}⌉ = ${q}.`, tradeoff: 'Pagination keeps working because the author query is untouched. The best default when you page through parents.' }),
}

type PresetId = 'small' | 'big' | 'join' | 'paged'
const PRESETS: Preset<PresetId>[] = [
  { id: 'small', title: 'Ten authors, lazy', description: 'Looks harmless in development.' },
  { id: 'big', title: 'A hundred authors, lazy', description: 'The same code on production data.' },
  { id: 'join', title: 'Fix with JOIN FETCH', description: 'One query for the whole graph.' },
  { id: 'paged', title: 'Paginated list', description: 'Batch fetching keeps paging intact.' },
]

const MAX_LOG_LINES = 40

export default function NPlusOneView() {
  const [preset, setPreset] = useState<PresetId | null>('small')
  const [authors, setAuthors] = useState(10)
  const [books, setBooks] = useState(3)
  const [strategy, setStrategy] = useState<FetchStrategy>('lazy')
  const [batchSize, setBatchSize] = useState(25)
  const [runKey, setRunKey] = useState(0)

  const result = useMemo(
    () => simulateNPlusOne({ authors, booksPerAuthor: books, strategy, batchSize, roundTripMs: 2 }),
    [authors, books, strategy, batchSize],
  )
  // Replay the round trips whenever the experiment changes.
  useEffect(() => setRunKey((k) => k + 1), [authors, strategy, batchSize])

  function applyPreset(id: PresetId) {
    setPreset(id)
    if (id === 'small') { setAuthors(10); setStrategy('lazy') }
    if (id === 'big') { setAuthors(100); setStrategy('lazy') }
    if (id === 'join') { setAuthors(100); setStrategy('joinFetch') }
    if (id === 'paged') { setAuthors(100); setStrategy('batch'); setBatchSize(25) }
  }
  const touch = <T,>(fn: (v: T) => void) => (v: T) => { setPreset(null); fn(v) }

  const nodes: FlowNode[] = [
    { id: 'app', label: 'Your code', sub: 'AuthorService', icon: Code2, status: 'ok' },
    { id: 'hibernate', label: 'Hibernate', sub: 'Persistence context', icon: Boxes, status: 'ok' },
    { id: 'db', label: 'PostgreSQL', sub: `${result.queryCount} round trip${result.queryCount === 1 ? '' : 's'}`, icon: Database, status: result.queryCount > 10 ? 'error' : 'ok', badge: `${result.queryCount}×` },
  ]
  const comparison = STRATEGIES.map((s) => ({ ...s, q: simulateNPlusOne({ authors, booksPerAuthor: books, strategy: s.value, batchSize, roundTripMs: 2 }).queryCount }))
  const maxQ = Math.max(...comparison.map((c) => c.q))
  const why = WHY[strategy](authors, result.queryCount, batchSize)

  const lines = result.statements.slice(0, MAX_LOG_LINES).map((s, i) => ({ text: `[${String(i + 1).padStart(3, ' ')}] ${s.sql};  -- ${s.rows} rows`, tone: i === 0 ? ('signal' as const) : ('default' as const) }))
  if (result.statements.length > MAX_LOG_LINES) lines.push({ text: `… ${result.statements.length - MAX_LOG_LINES} more statements`, tone: 'default' })

  return (
    <div className="space-y-12">
      <LabSection title="Try a scenario">
        <Presets presets={PRESETS} active={preset} onSelect={applyPreset} />
      </LabSection>

      <LabSection title="Where the queries go" actions={<Button variant="secondary" onClick={() => setRunKey((k) => k + 1)}><Play className="size-4" /> Replay</Button>}>
        <Stage label="Application, Hibernate and database">
          <FlowDiagram label="Query path" nodes={nodes} done={[0, 1]}
            active={{ index: 1, direction: 'forward', tone: result.queryCount > 10 ? 'rollback' : 'commit', packets: result.queryCount, runKey }} />
          <div className="mt-6 flex flex-wrap gap-[3px]" aria-hidden>
            {result.statements.slice(0, 201).map((_, i) => (
              <span key={`${runKey}-${i}`} className={cn('size-2.5 rounded-[2px] animate-fade-up', i === 0 ? 'bg-signal' : result.queryCount > 10 ? 'bg-rollback/70' : 'bg-commit/80')}
                style={{ animationDelay: `${Math.min(i, 120) * 12}ms` }} />
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">Each square is one SQL statement. Simulated from Hibernate's documented behaviour; not a measured benchmark.</p>
        </Stage>
      </LabSection>

      <div className="grid gap-10 lg:grid-cols-[20rem_1fr]">
        <LabSection title="Experiment">
          <div className="space-y-5">
            <RangeField label="Authors loaded (N)" value={authors} min={1} max={200} onChange={touch(setAuthors)} />
            <RangeField label="Books per author" value={books} min={0} max={10} onChange={touch(setBooks)} />
            <Segmented label="Fetch strategy" value={strategy} options={STRATEGIES} onChange={touch(setStrategy)} wrap />
            {strategy === 'batch' && <RangeField label="Batch size" value={batchSize} min={1} max={100} onChange={touch(setBatchSize)} />}
          </div>
        </LabSection>

        <LabSection title="Before and after" description={`Statements needed for ${authors} authors with each strategy.`}>
          <ul className="space-y-3">
            {comparison.map((c) => (
              <li key={c.value} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-3">
                <span className={cn('text-sm', c.value === strategy ? 'font-semibold' : 'text-muted')}>{c.label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-surface-2">
                  <span className={cn('block h-full rounded-full transition-[width] duration-500', c.q > 10 ? 'bg-rollback/80' : 'bg-commit')} style={{ width: `${Math.max(2, (c.q / maxQ) * 100)}%` }} />
                </span>
                <span className="text-right font-mono text-sm tabular-nums">{c.q}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6"><CodeBlock label="Repository code" code={CODE[strategy].replace('BATCH', String(batchSize))} /></div>
        </LabSection>
      </div>

      <Outcome tone={why.tone} title={why.title} status={`${result.queryCount} SQL`}>
        <p>{why.body}</p>
        <p className="text-muted"><b className="text-ink">Trade-off.</b> {why.tradeoff}</p>
      </Outcome>

      <LabSection title="Hibernate SQL log">
        <Console label="Generated SQL" lines={lines} />
      </LabSection>
    </div>
  )
}
