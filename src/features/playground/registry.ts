import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { Difficulty } from '@/components/ui/Badge'

export interface SimulatorMeta {
  id: string
  title: string
  summary: string
  topic: string
  /** The question the lab answers, shown as its opening line. */
  question: string
  /** Curiosity-first title shown above the concept name. */
  hook: string
  level: Difficulty
  /** What the learner should walk away knowing. Shown beside the simulator. */
  takeaways: string[]
  article?: string
  View: LazyExoticComponent<ComponentType>
}

/** Add a simulator: create simulators/<id>/{engine.ts,View.tsx} and register it here. */
export const SIMULATORS: SimulatorMeta[] = [
  {
    id: 'request-lifecycle',
    hook: 'What happens when you hit an API?',
    question: 'What actually happens between an HTTP request arriving and your controller method running?',
    level: 'Beginner',
    title: 'Spring Boot request lifecycle',
    summary: 'Follow one HTTP request from Tomcat through filters, DispatcherServlet and your layers.',
    topic: 'Spring Boot',
    takeaways: [
      'Spring Security runs as a servlet filter, so rejected requests never reach your controllers or @ControllerAdvice.',
      'Bean Validation runs during argument resolution, before your controller method body.',
      'For @ResponseBody, the body is written before postHandle runs.',
    ],
    article: 'spring-boot-request-lifecycle',
    View: lazy(() => import('./simulators/request-lifecycle/View')),
  },
  {
    id: 'n-plus-one',
    hook: 'Why does Hibernate run 101 queries?',
    question: 'Why does loading 50 authors and their books send 51 queries to the database?',
    level: 'Intermediate',
    title: 'N+1 query simulator',
    summary: 'Compare lazy loading, JOIN FETCH, @EntityGraph and batch fetching by the SQL they produce.',
    topic: 'JPA & Hibernate',
    takeaways: [
      'Lazy collections accessed in a loop cost one query per parent.',
      'JOIN FETCH and @EntityGraph load the graph in one query but paginate in memory for collections.',
      'Batch fetching needs 1 + ceil(N / batch size) queries and keeps pagination intact.',
    ],
    article: 'n-plus-one-queries-spring-data-jpa',
    View: lazy(() => import('./simulators/n-plus-one/View')),
  },
  {
    id: 'jwt',
    hook: 'Can you break a JWT?',
    question: 'What happens when someone tampers with a token, sends an expired one, or lacks the right role?',
    level: 'Beginner',
    title: 'JWT authentication',
    summary: 'Sign a real HS256 token, tamper with it and watch verification fail.',
    topic: 'Security',
    takeaways: [
      'The header and payload are Base64URL-encoded, so anyone can read them.',
      'The signature detects changes; it does not hide data.',
      'Expiry is checked after the signature. A valid signature can still be an expired token.',
    ],
    article: 'jwt-is-encoded-not-encrypted',
    View: lazy(() => import('./simulators/jwt/View')),
  },
  {
    id: 'transactions',
    hook: 'What happens when a payment fails?',
    question: 'Which exceptions roll a transaction back, and which ones silently commit half a transfer?',
    level: 'Intermediate',
    title: 'Transaction commit and rollback',
    summary: 'Throw different exceptions mid-transfer and inspect what the database kept.',
    topic: 'Spring Boot',
    takeaways: [
      'By default only RuntimeException and Error trigger a rollback.',
      'A caught exception is invisible to the transaction proxy.',
      'REQUIRES_NEW commits independently of the outer transaction.',
    ],
    article: 'transactional-rollback-rules',
    View: lazy(() => import('./simulators/transactions/View')),
  },
  {
    id: 'redis-cache',
    hook: 'Why is caching faster?',
    question: 'When does a cache make reads fast, and when does it serve data that is no longer true?',
    level: 'Beginner',
    title: 'Redis caching',
    summary: 'See cache hits, misses, TTL expiry and stale reads with @Cacheable, @CachePut and @CacheEvict.',
    topic: 'Caching',
    takeaways: [
      'Cache-aside reads hit Redis first and fall back to the database on a miss.',
      'Updating the database without updating or evicting the cache serves stale data until the TTL ends.',
      '@Cacheable has no TTL by itself; configure it on the RedisCacheManager.',
    ],
    View: lazy(() => import('./simulators/redis-cache/View')),
  },
  {
    id: 'thread-pool',
    hook: 'What happens when a thread pool is full?',
    question: 'Why does a pool with maxPoolSize = 4 often run only 2 threads?',
    level: 'Advanced',
    title: 'Java thread pool',
    summary: 'Submit tasks to a ThreadPoolExecutor and watch it fill core threads, the queue, then extra threads.',
    topic: 'Java Concurrency',
    takeaways: [
      'Threads beyond corePoolSize start only when the queue is full.',
      'An unbounded queue means maximumPoolSize is never used.',
      'CallerRunsPolicy slows the producer down instead of dropping work.',
    ],
    article: 'threadpoolexecutor-growth-order',
    View: lazy(() => import('./simulators/thread-pool/View')),
  },
  {
    id: 'exception-handling',
    hook: 'Can one handler manage every API error?',
    question: 'How does one exception become a clean, consistent HTTP error response?',
    level: 'Beginner',
    title: 'Global exception handling',
    summary: 'Throw exceptions from different layers and see which @ExceptionHandler answers.',
    topic: 'Spring Boot',
    takeaways: [
      'The most specific matching @ExceptionHandler wins, based on the class hierarchy.',
      'Without an advice, most custom exceptions become a generic 500.',
      'A catch-all handler should log details and return a safe message with a trace ID.',
    ],
    View: lazy(() => import('./simulators/exception-handling/View')),
  },
]

export const simulatorById = (id: string) => SIMULATORS.find((s) => s.id === id)
