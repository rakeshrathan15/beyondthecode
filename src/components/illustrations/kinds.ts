/** Which original illustration represents a topic, lab or lesson. */
export type ArtKind = 'jwt' | 'nplusone' | 'transaction' | 'cache' | 'threads' | 'exceptions' | 'request'

const BY_LAB: Record<string, ArtKind> = {
  jwt: 'jwt', 'n-plus-one': 'nplusone', transactions: 'transaction', 'redis-cache': 'cache',
  'thread-pool': 'threads', 'exception-handling': 'exceptions', 'request-lifecycle': 'request',
}
const BY_CATEGORY: Record<string, ArtKind> = {
  Security: 'jwt', 'Spring Security': 'jwt', 'JPA & Hibernate': 'nplusone', Databases: 'nplusone',
  Caching: 'cache', 'Java Concurrency': 'threads', 'Spring Boot': 'request', 'Building blocks': 'cache', 'Case study': 'request',
}

export const artForLab = (id: string): ArtKind => BY_LAB[id] ?? 'request'
export const artForCategory = (category: string): ArtKind => BY_CATEGORY[category] ?? 'request'

/** A lesson linked to a lab uses that lab's art, so the same concept always looks the same. */
export const artFor = (entry: { playground?: string; category: string }): ArtKind =>
  entry.playground ? artForLab(entry.playground) : artForCategory(entry.category)
