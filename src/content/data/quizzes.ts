export interface QuizQuestion {
  prompt: string
  code?: string
  options: string[]
  answer: number
  explanation: string
}
export interface Quiz { id: string; title: string; topic: string; questions: QuizQuestion[] }

export const quizzes: Quiz[] = [
  {
    id: 'spring-internals', title: 'Spring Boot internals', topic: 'Spring Boot',
    questions: [
      {
        prompt: 'A request has an invalid JWT. Which component rejects it?',
        options: ['A @RestControllerAdvice', 'The SecurityFilterChain, before the DispatcherServlet', 'The HandlerInterceptor', 'The controller method'],
        answer: 1,
        explanation: 'Spring Security runs as a servlet filter. The request is rejected with 401 before Spring MVC, and therefore before any @ControllerAdvice, is involved.',
      },
      {
        prompt: 'When does @Valid on a @RequestBody parameter run?',
        options: ['Inside the controller method', 'During argument resolution, before the method is invoked', 'After the response is written', 'In the service layer'],
        answer: 1,
        explanation: 'The argument resolver deserializes the body and validates it. On failure it throws MethodArgumentNotValidException and the method never runs.',
      },
      {
        prompt: 'What is the default scope of a Spring bean?',
        options: ['Prototype', 'Request', 'Singleton', 'Session'],
        answer: 2,
        explanation: 'Singleton: one instance per application context, shared across all threads, so it must be stateless or thread-safe.',
      },
      {
        prompt: 'You define your own DataSource bean. What happens to Boot\'s auto-configured one?',
        options: ['Both are created', 'Startup fails', 'Boot backs off because of @ConditionalOnMissingBean', 'Yours is ignored'],
        answer: 2,
        explanation: 'Most auto-configurations are guarded by @ConditionalOnMissingBean, so a user-defined bean takes precedence.',
      },
      {
        prompt: 'A custom exception without @ResponseStatus escapes the controller and no advice handles it. What status does the client get?',
        options: ['400', '404', '500', '200 with an error body'],
        answer: 2,
        explanation: 'No resolver maps it, so it reaches Spring Boot\'s error handling, which responds with 500 Internal Server Error.',
      },
    ],
  },
  {
    id: 'jpa-transactions', title: 'JPA and transactions', topic: 'Data access',
    questions: [
      {
        prompt: 'This method throws a checked exception after the debit. What is saved?',
        code: '@Transactional\npublic void transfer() throws IOException {\n    debit();\n    throw new IOException();\n}',
        options: ['Nothing, the transaction rolls back', 'The debit is committed', 'It depends on the database', 'Spring throws UnexpectedRollbackException'],
        answer: 1,
        explanation: 'By default Spring rolls back only for RuntimeException and Error. Checked exceptions commit unless rollbackFor is set.',
      },
      {
        prompt: 'You load 100 authors and call getBooks() on each lazy collection. How many queries run?',
        options: ['1', '2', '100', '101'],
        answer: 3,
        explanation: 'One query for the authors plus one per author for books: the classic 1 + N.',
      },
      {
        prompt: 'With hibernate.default_batch_fetch_size=25, how many queries for the same 100 authors?',
        options: ['1', '5', '25', '101'],
        answer: 1,
        explanation: '1 query for authors + ⌈100 / 25⌉ = 4 batched queries for books, so 5.',
      },
      {
        prompt: 'An audit method uses REQUIRES_NEW and the outer transaction later rolls back. What happens to the audit row?',
        options: ['Rolled back too', 'Kept, because it committed in its own transaction', 'Kept only if flushed', 'Deadlock'],
        answer: 1,
        explanation: 'REQUIRES_NEW suspends the outer transaction and commits independently when the inner method returns.',
      },
      {
        prompt: 'What does a @Version column enable?',
        options: ['Pessimistic locking', 'Optimistic locking', 'Soft deletes', 'Auditing timestamps'],
        answer: 1,
        explanation: 'Hibernate adds the version to the update\'s where clause and throws OptimisticLockException if another transaction changed the row.',
      },
    ],
  },
  {
    id: 'java-concurrency', title: 'Java concurrency', topic: 'Java',
    questions: [
      {
        prompt: 'core=2, max=4, queue capacity=10. You submit 6 long tasks. How many threads run?',
        options: ['2', '4', '6', '1'],
        answer: 0,
        explanation: 'Two tasks start core threads, the other four fit in the queue. Extra threads start only when the queue is full.',
      },
      {
        prompt: 'Is count++ safe on a volatile int from many threads?',
        options: ['Yes, volatile makes it atomic', 'No, read-modify-write is still a race', 'Only on 64-bit JVMs', 'Only inside a stream'],
        answer: 1,
        explanation: 'volatile guarantees visibility, not atomicity. Use AtomicInteger, LongAdder or a lock.',
      },
      {
        prompt: 'Which rejection policy slows the producer down instead of dropping work?',
        options: ['AbortPolicy', 'DiscardPolicy', 'CallerRunsPolicy', 'DiscardOldestPolicy'],
        answer: 2,
        explanation: 'The submitting thread runs the task itself, so it cannot submit more until it finishes.',
      },
      {
        prompt: 'What queue does Executors.newFixedThreadPool(4) use?',
        options: ['SynchronousQueue', 'Bounded ArrayBlockingQueue(4)', 'Unbounded LinkedBlockingQueue', 'PriorityBlockingQueue'],
        answer: 2,
        explanation: 'An effectively unbounded LinkedBlockingQueue, so tasks can accumulate until memory runs out.',
      },
      {
        prompt: 'What is the most reliable way to prevent lock-ordering deadlocks?',
        options: ['Use more threads', 'Always acquire locks in a fixed global order', 'Make fields volatile', 'Call Thread.yield()'],
        answer: 1,
        explanation: 'A consistent order breaks the circular-wait condition, which every deadlock requires.',
      },
    ],
  },
  {
    id: 'security-caching', title: 'Security and caching', topic: 'Architecture',
    questions: [
      {
        prompt: 'Who can read the payload of an HS256 JWT?',
        options: ['Only the server', 'Anyone holding the token', 'Only clients with the secret', 'Nobody, it is encrypted'],
        answer: 1,
        explanation: 'The payload is Base64URL-encoded JSON. The signature protects integrity, not confidentiality.',
      },
      {
        prompt: 'An attacker changes "role":"USER" to "ADMIN" and keeps the signature. What happens?',
        options: ['The server accepts it', 'Verification fails because the signature no longer matches', 'The token expires', 'The role is ignored'],
        answer: 1,
        explanation: 'The server recomputes HMAC-SHA256 over the edited header and payload; it will not match the original signature.',
      },
      {
        prompt: 'You update a product in the database but neither evict nor update the cache. What do readers see?',
        options: ['The new value', 'The old value until the entry expires', 'An error', 'A cache miss'],
        answer: 1,
        explanation: 'The cache still holds the old value, so reads are stale until TTL expiry or eviction.',
      },
      {
        prompt: 'Where is a Redis TTL configured for Spring\'s @Cacheable?',
        options: ['@Cacheable(ttl = …)', 'On the RedisCacheManager / RedisCacheConfiguration', 'In the entity', 'It cannot be set'],
        answer: 1,
        explanation: '@Cacheable has no TTL attribute. Configure entryTtl on RedisCacheConfiguration, globally or per cache name.',
      },
      {
        prompt: 'Which is a good way to store passwords?',
        options: ['AES encryption', 'SHA-256 hash', 'bcrypt or Argon2', 'Base64'],
        answer: 2,
        explanation: 'Password hashing functions are deliberately slow and salted, which makes brute-forcing leaked hashes expensive.',
      },
    ],
  },
]
