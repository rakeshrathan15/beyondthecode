import type { Difficulty } from '@/components/ui/Badge'
export type { Difficulty }
export type QuestionKind = 'Concept' | 'Scenario' | 'Code'

export interface InterviewQuestion {
  id: string
  category: string
  difficulty: Difficulty
  question: string
  /** Markdown. Keep answers interview-length: what you would say in two minutes. */
  answer: string
  related?: string
  kind?: QuestionKind
  /** What an interviewer is likely to ask next. */
  followUps?: string[]
  /** The answer that loses points. */
  mistake?: string
}

export const interviewQuestions: InterviewQuestion[] = [
  // ---------- Core Java ----------
  {
    id: 'equals-hashcode', category: 'Core Java', difficulty: 'Beginner',
    question: 'Why must equals() and hashCode() be overridden together?',
    answer: `Hash-based collections first use \`hashCode()\` to pick a bucket, then \`equals()\` to find the match inside it. The contract says **equal objects must have equal hash codes**.

If you override only \`equals()\`, two equal objects can land in different buckets, so \`set.contains(x)\` returns false and a \`HashSet\` stores duplicates. For JPA entities, base both on a stable business key or the id, and handle the not-yet-persisted case carefully.`,
    followUps: ['What happens if a HashMap key\'s hashCode changes after insertion?', 'How would you implement equals() for a JPA entity?'],
    mistake: 'Saying "equals() is enough because HashMap compares objects". The bucket is chosen by hashCode() first.',
  },
  {
    id: 'string-immutable', category: 'Core Java', difficulty: 'Beginner',
    question: 'Why is String immutable in Java?',
    answer: `- **String pool**: literals can be shared safely because nobody can change them.
- **Security**: class names, file paths and URLs passed as strings cannot be altered after validation.
- **Thread safety**: immutable objects need no synchronization.
- **Hash caching**: \`hashCode()\` is computed once and cached, which makes strings fast \`HashMap\` keys.

Use \`StringBuilder\` when building strings in a loop.`,
  },
  {
    id: 'hashmap-internals', category: 'Core Java', difficulty: 'Intermediate',
    question: 'How does HashMap work internally in Java 8+?',
    answer: `An array of buckets. \`put\` spreads the key's hash (\`h ^ (h >>> 16)\`), takes \`hash & (n - 1)\` as the index, and stores a node there. Collisions form a linked list; once a bucket holds more than 8 entries and the table has at least 64 buckets, the list becomes a **red-black tree**, so worst-case lookup is O(log n) instead of O(n).

When size exceeds \`capacity × loadFactor\` (0.75 by default), the table doubles and entries are redistributed. \`HashMap\` is not thread-safe; use \`ConcurrentHashMap\` for concurrent access.`,
    followUps: ['Why is the table size always a power of two?', 'Why is HashMap not thread-safe, and what can go wrong?'],
    mistake: 'Claiming lookups are always O(1). Collisions make them O(log n) per bucket since Java 8, O(n) before.',
  },
  {
    id: 'checked-unchecked', category: 'Core Java', difficulty: 'Beginner',
    question: 'Checked vs unchecked exceptions: when do you use each?',
    answer: `**Checked** exceptions (subclasses of \`Exception\` but not \`RuntimeException\`) must be declared or caught. Use them when the caller can reasonably recover, such as a missing file the user can choose again.

**Unchecked** exceptions (\`RuntimeException\`) signal programming errors or failures the caller cannot fix. Most Spring code uses unchecked exceptions, and Spring's \`@Transactional\` only rolls back on unchecked exceptions by default.`,
    related: '/articles/transactional-rollback-rules',
  },
  {
    id: 'streams-lazy', category: 'Core Java', difficulty: 'Intermediate',
    question: 'What does it mean that streams are lazy?',
    answer: `Intermediate operations (\`filter\`, \`map\`, \`sorted\`) only describe the pipeline. Nothing runs until a **terminal** operation (\`collect\`, \`forEach\`, \`findFirst\`) is called.

Elements flow through the pipeline one at a time, so \`stream.filter(...).findFirst()\` stops as soon as it finds a match. Stateful operations like \`sorted\` must see every element first. A stream can be consumed only once.`,
  },
  // ---------- Concurrency ----------
  {
    id: 'volatile-vs-synchronized', category: 'Concurrency', difficulty: 'Intermediate',
    question: 'volatile vs synchronized: what does each guarantee?',
    answer: `\`volatile\` guarantees **visibility** and ordering: a write by one thread is seen by later reads in other threads. It does **not** make compound actions atomic, so \`count++\` on a volatile field is still a race.

\`synchronized\` guarantees **mutual exclusion and visibility**: only one thread holds the monitor, and changes made inside are visible to the next thread that acquires it. For counters, prefer \`AtomicInteger\` or \`LongAdder\`.`,
    followUps: ['When would you use AtomicInteger over synchronized?', 'What is a happens-before relationship?'],
    mistake: 'Saying volatile makes count++ thread-safe.',
  },
  {
    id: 'thread-pool-order', category: 'Concurrency', difficulty: 'Intermediate',
    question: 'In what order does ThreadPoolExecutor use core threads, the queue and max threads?',
    answer: `1. Below \`corePoolSize\`: start a new thread.
2. Otherwise: put the task in the queue.
3. Queue full: start threads up to \`maximumPoolSize\`.
4. Still full: apply the rejection policy.

So with an unbounded queue, as in \`Executors.newFixedThreadPool\`, the pool never grows past core size and tasks can pile up until memory runs out.`,
    related: '/playground/thread-pool',
    followUps: ['What does CallerRunsPolicy do?', 'How do virtual threads change pool sizing?'],
    mistake: 'Saying the pool grows to max as soon as core threads are busy.',
  },
  {
    id: 'completablefuture', category: 'Concurrency', difficulty: 'Advanced',
    question: 'How would you call three services in parallel and combine the results?',
    answer: `\`\`\`java
var a = CompletableFuture.supplyAsync(() -> users.get(id), executor);
var b = CompletableFuture.supplyAsync(() -> orders.recent(id), executor);
var c = CompletableFuture.supplyAsync(() -> rewards.balance(id), executor);

Dashboard d = CompletableFuture.allOf(a, b, c)
    .thenApply(v -> new Dashboard(a.join(), b.join(), c.join()))
    .orTimeout(2, TimeUnit.SECONDS)
    .join();
\`\`\`

Pass a dedicated executor instead of the common ForkJoinPool for blocking I/O, add a timeout, and decide per call whether a failure should fail the whole response or fall back with \`exceptionally\`. On Java 21, virtual threads make the simple blocking version cheap too.`,
  },
  {
    id: 'deadlock', category: 'Concurrency', difficulty: 'Intermediate',
    question: 'What causes a deadlock and how do you prevent it?',
    answer: `Two or more threads each hold a lock the other needs, and none will release first. All four conditions must hold: mutual exclusion, hold-and-wait, no preemption and circular wait.

Break circular wait by **always acquiring locks in a fixed global order**, for example by account id in a transfer. Alternatives: \`tryLock\` with a timeout, or narrower locking. Diagnose with a thread dump (\`jstack\`), which reports found deadlocks.`,
  },
  // ---------- Spring Boot ----------
  {
    id: 'autoconfig', category: 'Spring Boot', difficulty: 'Intermediate',
    question: 'How does Spring Boot auto-configuration work?',
    answer: `\`@SpringBootApplication\` includes \`@EnableAutoConfiguration\`. Boot reads the auto-configuration classes listed in \`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\` from every jar on the classpath.

Each one is guarded by conditions such as \`@ConditionalOnClass\`, \`@ConditionalOnMissingBean\` and \`@ConditionalOnProperty\`. So adding \`spring-boot-starter-data-redis\` puts Redis classes on the classpath and a \`RedisConnectionFactory\` appears, unless you define your own bean, which then wins. Run with \`--debug\` to see the condition evaluation report.`,
  },
  {
    id: 'bean-scopes', category: 'Spring Boot', difficulty: 'Beginner',
    question: 'What bean scopes does Spring support, and what is the default?',
    answer: `**Singleton** (default): one instance per application context. Must be stateless or thread-safe, because every request thread shares it.

**Prototype**: a new instance on every lookup. Web scopes: **request**, **session** and **application**.

Injecting a prototype or request-scoped bean into a singleton only happens once, so use \`ObjectProvider<T>\` or a scoped proxy to get a fresh instance each time.`,
  },
  {
    id: 'transactional-proxy', category: 'Spring Boot', difficulty: 'Advanced',
    question: 'Why does @Transactional sometimes not work?',
    answer: `It is applied by a proxy, so it only works when the call goes **through the proxy**:

- **Self-invocation**: \`this.save()\` from another method in the same class bypasses the proxy.
- **Checked exceptions** commit by default; use \`rollbackFor\`.
- **Swallowed exceptions**: if you catch it, the proxy sees success.
- **Final classes or methods** cannot be proxied by CGLIB.
- The bean is created with \`new\` instead of being injected.`,
    related: '/playground/transactions',
    followUps: ['What does REQUIRES_NEW do?', 'Why does a checked exception commit?'],
    mistake: 'Saying @Transactional rolls back on every exception.',
  },
  {
    id: 'filter-vs-interceptor', category: 'Spring Boot', difficulty: 'Intermediate',
    question: 'Filter vs HandlerInterceptor vs AOP: where does each fit?',
    answer: `- **Filter** (Servlet API): runs for every request before Spring MVC, including static resources. Use for security, CORS, request IDs, compression.
- **HandlerInterceptor** (Spring MVC): runs around a matched handler, with access to the handler method. Use for per-endpoint checks or timing.
- **AOP aspect**: wraps bean method calls anywhere, not only web requests. Use for cross-cutting service logic such as auditing or metrics.`,
    related: '/playground/request-lifecycle',
  },
  {
    id: 'exception-handling', category: 'Spring Boot', difficulty: 'Beginner',
    question: 'How do you implement global exception handling in a REST API?',
    answer: `Create a \`@RestControllerAdvice\` with \`@ExceptionHandler\` methods that map exception types to responses. The most specific matching handler wins. Return \`ProblemDetail\` (RFC 9457) for a consistent error format.

Add a catch-all \`@ExceptionHandler(Exception.class)\` that logs the stack trace with a trace ID and returns a generic 500 message, so internals never leak to clients.`,
    related: '/playground/exception-handling',
    followUps: ['Why can\'t @ControllerAdvice handle a 401 from Spring Security?', 'What is ProblemDetail?'],
    mistake: 'Returning stack traces or exception messages straight to the client.',
  },
  // ---------- JPA & Hibernate ----------
  {
    id: 'n-plus-one', category: 'JPA & Hibernate', difficulty: 'Intermediate',
    question: 'What is the N+1 problem and how do you fix it?',
    answer: `Loading N parents and then touching a lazy association on each runs 1 + N queries. Fixes: \`join fetch\` or \`@EntityGraph\` (one query, but beware pagination with collections), batch fetching with \`hibernate.default_batch_fetch_size\` (1 + ⌈N / size⌉ queries), or a DTO projection when you only need a few fields.`,
    related: '/playground/n-plus-one',
    followUps: ['Why does JOIN FETCH break pagination?', 'Does FetchType.EAGER fix it?'],
    mistake: 'Answering "switch to EAGER". It keeps the extra queries and makes every load slower.',
  },
  {
    id: 'entity-states', category: 'JPA & Hibernate', difficulty: 'Intermediate',
    question: 'What are the JPA entity lifecycle states?',
    answer: `- **Transient**: created with \`new\`, unknown to the persistence context.
- **Managed**: attached to the persistence context. Changes are detected by dirty checking and flushed automatically.
- **Detached**: was managed, but the context closed. Changes are ignored unless you \`merge\`.
- **Removed**: scheduled for deletion on flush.

This is why calling \`save()\` after modifying a managed entity inside a transaction is unnecessary.`,
  },
  {
    id: 'lazy-init-exception', category: 'JPA & Hibernate', difficulty: 'Intermediate',
    question: 'What causes LazyInitializationException?',
    answer: `Accessing a lazy association after the persistence context is closed, typically when a controller or Jackson serializes an entity after the service's transaction ended.

Fix it by fetching what you need inside the transaction (fetch join, entity graph) and returning DTOs. Avoid "fixing" it with \`spring.jpa.open-in-view=true\` or \`FetchType.EAGER\`, which hide the problem and cause extra queries.`,
  },
  {
    id: 'optimistic-locking', category: 'JPA & Hibernate', difficulty: 'Advanced',
    question: 'Optimistic vs pessimistic locking?',
    answer: `**Optimistic**: add a \`@Version\` column. Updates run \`where id = ? and version = ?\`; if another transaction changed the row, zero rows match and Hibernate throws \`OptimisticLockException\`. No locks are held. Best when conflicts are rare.

**Pessimistic**: \`@Lock(PESSIMISTIC_WRITE)\` issues \`select … for update\` and blocks other writers until commit. Use for hot rows with frequent conflicts, like seat or inventory reservation, and keep the transaction short.`,
  },
  // ---------- Databases ----------
  {
    id: 'isolation-levels', category: 'Databases', difficulty: 'Advanced',
    question: 'Explain transaction isolation levels.',
    answer: `| Level | Prevents |
|---|---|
| Read uncommitted | Nothing (dirty reads possible) |
| Read committed | Dirty reads |
| Repeatable read | Dirty and non-repeatable reads |
| Serializable | All anomalies, including phantoms |

PostgreSQL defaults to **read committed**, MySQL InnoDB to **repeatable read**. Higher levels mean more conflicts or retries. In PostgreSQL, serializable transactions can fail with a serialization error, so the application must retry them.`,
    followUps: ['What is a phantom read?', 'What does PostgreSQL do differently at repeatable read?'],
    mistake: 'Picking SERIALIZABLE everywhere without planning for retries.',
  },
  {
    id: 'indexes', category: 'Databases', difficulty: 'Intermediate',
    question: 'When does an index not help a query?',
    answer: `- A function or cast on the column: \`where lower(email) = ?\` needs an expression index.
- A leading wildcard: \`like '%abc'\`.
- Low selectivity: the planner prefers a sequential scan when most rows match.
- Composite indexes where the query skips the leading column.

Always check with \`EXPLAIN ANALYZE\` instead of guessing, and remember that every index slows down writes.`,
  },
  // ---------- Security ----------
  {
    id: 'jwt-vs-session', category: 'Security', difficulty: 'Intermediate',
    question: 'JWT vs server-side sessions?',
    answer: `**Sessions** store state on the server and send an opaque ID cookie. Easy to revoke, but every instance needs access to the session store.

**JWTs** are self-contained and signed, so any service can verify them without a lookup. That suits microservices, but tokens cannot be revoked before \`exp\`. Use short-lived access tokens plus revocable refresh tokens, and remember the payload is readable by anyone.`,
    related: '/playground/jwt',
    followUps: ['How do you revoke a JWT before it expires?', 'When would you choose RS256 over HS256?'],
    mistake: 'Saying JWTs are encrypted. The payload is only Base64URL-encoded.',
  },
  {
    id: 'password-storage', category: 'Security', difficulty: 'Beginner',
    question: 'How should passwords be stored?',
    answer: `Never encrypted, never plain hashes like SHA-256. Use a slow, salted password hashing function: **bcrypt**, **scrypt** or **Argon2**. In Spring Security, use \`PasswordEncoderFactories.createDelegatingPasswordEncoder()\`, which stores the algorithm id with each hash so you can upgrade algorithms later.`,
  },
  // ---------- System design ----------
  {
    id: 'cache-invalidation', category: 'System Design', difficulty: 'Intermediate',
    question: 'How do you keep a cache consistent with the database?',
    answer: `Common approach: **cache-aside**. Read from the cache, on a miss load from the database and populate. On writes, update the database, then **evict** the key (\`@CacheEvict\`) rather than updating it, which avoids races where an older value overwrites a newer one.

Always set a TTL as a safety net. For multi-instance local caches, broadcast invalidations or use a shared cache such as Redis.`,
    related: '/playground/redis-cache',
    followUps: ['Why evict instead of updating the cache on writes?', 'What is a cache stampede and how do you prevent it?'],
    mistake: 'Forgetting a TTL, so a missed invalidation means stale data forever.',
  },
  {
    id: 'idempotency', category: 'System Design', difficulty: 'Advanced',
    question: 'How do you make a payment API safe to retry?',
    answer: `Require an **idempotency key** from the client on each logical operation. Store the key with the result in the same transaction as the side effect, enforced by a unique constraint. On a retry with the same key, return the stored result instead of charging again.

Combine this with timeouts and retries with backoff on the client, and with an outbox pattern if the operation must also publish an event.`,
  },
  {
    id: 'rate-limiting', category: 'System Design', difficulty: 'Intermediate',
    question: 'How would you rate-limit an API?',
    answer: `A **token bucket** per client: the bucket refills at a steady rate up to a capacity, and each request takes a token, so short bursts are allowed while the average rate is capped. Return \`429 Too Many Requests\` with a \`Retry-After\` header when it is empty.

For multiple instances, keep counters in Redis with atomic operations (a Lua script) or enforce limits at the API gateway.`,
    related: '/system-design/rate-limiter',
  },
  // ---------- Scenario and code questions ----------
  {
    id: 'scenario-slow-endpoint', category: 'Spring Boot', difficulty: 'Intermediate', kind: 'Scenario',
    question: 'An endpoint that lists 20 orders takes 2 seconds in production but 50 ms locally. How do you investigate?',
    answer: `1. **Measure first.** Check latency percentiles and traces (Actuator metrics, Micrometer tracing) to see where the time goes.
2. **Count the queries.** Enable Hibernate statistics or a datasource proxy in a staging environment. Twenty orders producing 21+ queries points to N+1.
3. **Check the queries themselves** with \`EXPLAIN ANALYZE\`: missing indexes only show up on production-sized data.
4. **Check the pools.** A saturated HikariCP or Tomcat pool shows up as time spent waiting, not executing.

Fix the cause you found, then verify with the same measurement.`,
    related: '/playground/n-plus-one',
    followUps: ['How would you prevent this regression in CI?', 'What would you look at in a thread dump?'],
    mistake: 'Jumping straight to "add a cache" before measuring where the time goes.',
  },
  {
    id: 'code-transactional-self-call', category: 'Spring Boot', difficulty: 'Advanced', kind: 'Code',
    question: 'Each row should be saved in its own transaction, but one failure rolls back everything. Why?',
    answer: `\`\`\`java
@Service
public class ImportService {
    @Transactional
    public void importAll(List<Row> rows) {
        rows.forEach(this::saveRow);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveRow(Row row) { repository.save(toEntity(row)); }
}
\`\`\`

\`this::saveRow\` is a call on the object itself, not through the Spring proxy, so \`REQUIRES_NEW\` is never applied. Every row joins the outer transaction, and one failure rolls them all back.

**Fix:** move \`saveRow\` into a separate bean and inject it, so the call goes through the proxy.`,
    related: '/playground/transactions',
    followUps: ['How else could you get the proxy (self-injection, TransactionTemplate)?'],
    mistake: 'Blaming the database or suggesting a lower isolation level.',
  },
  {
    id: 'scenario-401-403', category: 'Security', difficulty: 'Beginner', kind: 'Scenario',
    question: 'A logged-in user calls an admin endpoint. Should the API return 401 or 403?',
    answer: `**403 Forbidden.** The token is valid, so the server knows who the caller is; the caller simply lacks the role.

**401 Unauthorized** is for when the server cannot establish identity: missing, invalid or expired credentials. In Spring Security, the \`AuthenticationEntryPoint\` produces 401 and the \`AccessDeniedHandler\` produces 403.`,
    related: '/playground/jwt',
    followUps: ['Why would some APIs return 404 instead of 403?'],
    mistake: 'Returning 401 for every security failure.',
  },
  {
    id: 'code-cache-key', category: 'System Design', difficulty: 'Intermediate', kind: 'Code',
    question: 'Users see each other\'s data after adding a cache. What is wrong?',
    answer: `\`\`\`java
@Cacheable("dashboard")
public Dashboard load() {
    return build(SecurityContextHolder.getContext().getAuthentication().getName());
}
\`\`\`

The method has no parameters, so every caller shares **one** cache key. The first user's dashboard is served to everyone.

**Fix:** make the user part of the key, for example by passing the user id as a parameter, or with \`key = "#userId"\`.`,
    related: '/playground/redis-cache',
    followUps: ['What else must never be cached in a shared cache?'],
    mistake: 'Assuming the cache key includes the logged-in user automatically.',
  },
]

export const interviewCategories = [...new Set(interviewQuestions.map((q) => q.category))]
