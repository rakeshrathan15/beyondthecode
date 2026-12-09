/**
 * Models the SQL Hibernate issues when loading N authors and touching each author's lazy `books`
 * collection, under four fetch strategies. Statement shapes follow Hibernate 6 behaviour.
 */
export type FetchStrategy = 'lazy' | 'joinFetch' | 'entityGraph' | 'batch'

export interface NPlusOneInput {
  authors: number
  booksPerAuthor: number
  strategy: FetchStrategy
  batchSize: number
  roundTripMs: number
}

export interface SqlStatement { sql: string; rows: number }

export interface NPlusOneResult {
  statements: SqlStatement[]
  queryCount: number
  rowsTransferred: number
  roundTripMs: number
}

const AUTHORS_SQL = 'select a.id, a.name from author a'
const JOIN_SQL = 'select a.id, a.name, b.id, b.title, b.author_id from author a left join book b on b.author_id = a.id'

export function simulateNPlusOne(input: NPlusOneInput): NPlusOneResult {
  const n = Math.max(0, Math.floor(input.authors))
  const books = Math.max(0, Math.floor(input.booksPerAuthor))
  const statements: SqlStatement[] = []

  switch (input.strategy) {
    case 'lazy': {
      statements.push({ sql: AUTHORS_SQL, rows: n })
      for (let id = 1; id <= n; id++) {
        statements.push({ sql: `select b.id, b.title from book b where b.author_id = ${id}`, rows: books })
      }
      break
    }
    case 'joinFetch':
    case 'entityGraph': {
      // A left join returns at least one row per author, plus one row per extra book.
      statements.push({ sql: JOIN_SQL, rows: n * Math.max(books, 1) })
      break
    }
    case 'batch': {
      const size = Math.max(1, Math.floor(input.batchSize))
      statements.push({ sql: AUTHORS_SQL, rows: n })
      for (let start = 1; start <= n; start += size) {
        const ids = Array.from({ length: Math.min(size, n - start + 1) }, (_, i) => start + i)
        statements.push({ sql: `select b.id, b.title, b.author_id from book b where b.author_id in (${ids.join(', ')})`, rows: ids.length * books })
      }
      break
    }
  }

  return {
    statements,
    queryCount: statements.length,
    rowsTransferred: statements.reduce((s, q) => s + q.rows, 0),
    roundTripMs: statements.length * input.roundTripMs,
  }
}
