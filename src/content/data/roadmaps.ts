export interface RoadmapItem {
  id: string
  title: string
  note?: string
  /** Sub-topics revealed when the milestone is expanded. */
  topics?: string[]
  link?: string
}
export interface RoadmapStage { title: string; items: RoadmapItem[] }
export interface Roadmap { id: string; title: string; summary: string; forWho: string; stages: RoadmapStage[] }

/** Stages are ordered: each builds on the previous one. Item ids must be unique within a roadmap. */
export const roadmaps: Roadmap[] = [
  {
    id: 'java',
    title: 'Java developer',
    summary: 'The language and runtime every Spring application stands on.',
    forWho: 'Starting with Java, or filling gaps before backend work.',
    stages: [
      {
        title: 'Language foundations',
        items: [
          { id: 'syntax', title: 'Types, control flow and methods', topics: ['Primitive vs reference types', 'String immutability', 'Packages and access modifiers'] },
          { id: 'oop', title: 'Object-oriented design', topics: ['Encapsulation, inheritance, polymorphism', 'Interfaces vs abstract classes', 'SOLID principles'] },
          { id: 'exceptions', title: 'Exceptions', topics: ['Checked vs unchecked', 'try-with-resources', 'Designing custom exceptions'] },
        ],
      },
      {
        title: 'Core libraries',
        items: [
          { id: 'collections', title: 'Collections', note: 'Know the complexity of each', topics: ['List, Set, Map implementations', 'equals() and hashCode()', 'HashMap internals'] },
          { id: 'generics', title: 'Generics', topics: ['Bounded types', 'Wildcards (PECS)', 'Type erasure'] },
          { id: 'functional', title: 'Lambdas and streams', topics: ['Functional interfaces', 'Lazy stream pipelines', 'Collectors'] },
          { id: 'modern', title: 'Modern Java (17–21)', topics: ['Records', 'Sealed classes', 'Pattern matching for switch'] },
        ],
      },
      {
        title: 'Concurrency',
        items: [
          { id: 'threads', title: 'Threads and the memory model', topics: ['synchronized and volatile', 'Atomic classes', 'Deadlocks'] },
          { id: 'executors', title: 'Executors and thread pools', link: '/playground/thread-pool', topics: ['ThreadPoolExecutor growth order', 'Rejection policies', 'Sizing CPU vs I/O work'] },
          { id: 'async', title: 'CompletableFuture and virtual threads', topics: ['Composing async calls', 'Timeouts', 'Virtual threads in Java 21'] },
        ],
      },
      {
        title: 'Runtime and tooling',
        items: [
          { id: 'jvm', title: 'JVM memory and garbage collection', topics: ['Heap vs stack', 'G1 basics', 'Reading GC logs'] },
          { id: 'build', title: 'Maven or Gradle', topics: ['Dependency management', 'Multi-module builds'] },
          { id: 'testing', title: 'JUnit 5 and Mockito' },
        ],
      },
    ],
  },
  {
    id: 'spring-boot',
    title: 'Spring Boot',
    summary: 'From your first REST endpoint to a production-ready service.',
    forWho: 'Comfortable with Java, new to Spring or using it without knowing the internals.',
    stages: [
      {
        title: 'Spring fundamentals',
        items: [
          { id: 'di', title: 'Dependency injection and beans', topics: ['Constructor injection', 'Bean scopes', 'Profiles and configuration properties'] },
          { id: 'autoconfig', title: 'How auto-configuration works', topics: ['@Conditional annotations', 'Starters', 'The condition evaluation report'] },
        ],
      },
      {
        title: 'Web layer',
        items: [
          { id: 'lifecycle', title: 'Request lifecycle', link: '/playground/request-lifecycle', topics: ['Filters vs interceptors', 'DispatcherServlet', 'Message converters'] },
          { id: 'rest', title: 'REST APIs with DTOs and validation', topics: ['@Valid and Bean Validation', 'Status codes', 'API versioning'] },
          { id: 'errors', title: 'Global exception handling', link: '/playground/exception-handling', topics: ['@RestControllerAdvice', 'ProblemDetail (RFC 9457)'] },
        ],
      },
      {
        title: 'Data layer',
        items: [
          { id: 'jpa', title: 'Spring Data JPA', topics: ['Entity lifecycle', 'Derived queries and @Query', 'Projections'] },
          { id: 'n1', title: 'Fetching and N+1', link: '/playground/n-plus-one' },
          { id: 'tx', title: 'Transactions', link: '/playground/transactions', topics: ['Rollback rules', 'Propagation', 'Self-invocation'] },
          { id: 'migrations', title: 'Flyway or Liquibase migrations' },
        ],
      },
      {
        title: 'Security',
        items: [
          { id: 'security-basics', title: 'Spring Security filter chain' },
          { id: 'jwt', title: 'JWT resource servers', link: '/playground/jwt', topics: ['401 vs 403', 'Token expiry and refresh', 'Role-based access'] },
        ],
      },
      {
        title: 'Production',
        items: [
          { id: 'cache', title: 'Caching with Redis', link: '/playground/redis-cache' },
          { id: 'actuator', title: 'Actuator, metrics and health checks' },
          { id: 'resilience', title: 'Resilience4j', topics: ['Timeouts', 'Retries with backoff', 'Circuit breakers'] },
          { id: 'testcontainers', title: 'Integration tests with Testcontainers' },
        ],
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend engineering',
    summary: 'Designing systems that stay correct and available as they grow.',
    forWho: 'Building services in production and preparing for system design interviews.',
    stages: [
      {
        title: 'Fundamentals',
        items: [
          { id: 'http', title: 'HTTP, REST and API design', topics: ['Idempotency', 'Pagination', 'Versioning'] },
          { id: 'estimates', title: 'Back-of-envelope estimates', topics: ['Latency numbers', 'Requests per second', 'Storage growth'] },
          { id: 'scaling', title: 'Scaling and load balancing' },
        ],
      },
      {
        title: 'Data at scale',
        items: [
          { id: 'caching', title: 'Caching strategies and invalidation', link: '/playground/redis-cache' },
          { id: 'replication', title: 'Replication and read replicas' },
          { id: 'sharding', title: 'Partitioning and sharding' },
        ],
      },
      {
        title: 'Distributed systems',
        items: [
          { id: 'messaging', title: 'Queues, events and Kafka' },
          { id: 'outbox', title: 'Outbox pattern and sagas' },
          { id: 'consistency', title: 'CAP and consistency models' },
          { id: 'rate-limit', title: 'Rate limiting', link: '/system-design/rate-limiter' },
        ],
      },
      {
        title: 'Practice',
        items: [
          { id: 'explorer', title: 'Explore a reference architecture', link: '/system-design#explorer' },
          { id: 'url-shortener', title: 'Design a URL shortener', link: '/system-design/url-shortener' },
          { id: 'notifications', title: 'Design a notification service', link: '/system-design/notification-service' },
        ],
      },
    ],
  },
  {
    id: 'full-stack',
    title: 'Full stack development',
    summary: 'Connecting a Spring Boot backend to web and mobile frontends.',
    forWho: 'Backend developers who also ship user interfaces.',
    stages: [
      {
        title: 'Web foundations',
        items: [
          { id: 'html-css', title: 'Semantic HTML and responsive CSS', topics: ['Flexbox and grid', 'Accessibility basics'] },
          { id: 'js-ts', title: 'JavaScript and TypeScript', topics: ['Async/await', 'Modules', 'Type safety at API boundaries'] },
        ],
      },
      {
        title: 'Frontend framework',
        items: [
          { id: 'react', title: 'React (web) or Flutter (mobile)', topics: ['Components and state', 'Routing', 'Forms and validation'] },
          { id: 'state', title: 'State management', topics: ['Server state vs UI state', 'BLoC in Flutter, hooks in React'] },
        ],
      },
      {
        title: 'Connecting to the backend',
        items: [
          { id: 'api-client', title: 'Calling REST APIs', topics: ['Error handling', 'Loading states', 'Retries'] },
          { id: 'auth-flow', title: 'Authentication flows', link: '/playground/jwt', topics: ['Storing tokens safely', 'Refresh tokens', 'CORS'] },
        ],
      },
      {
        title: 'Delivery',
        items: [
          { id: 'ci', title: 'CI with GitHub Actions' },
          { id: 'hosting', title: 'Hosting frontends and backends', topics: ['Static hosting', 'Containers', 'Environment configuration'] },
        ],
      },
    ],
  },
  {
    id: 'database',
    title: 'Database engineering',
    summary: 'SQL that stays fast and data that stays correct.',
    forWho: 'Developers who want to stop treating the database as a black box.',
    stages: [
      {
        title: 'SQL',
        items: [
          { id: 'queries', title: 'Joins, aggregation and subqueries' },
          { id: 'window', title: 'Window functions and CTEs' },
        ],
      },
      {
        title: 'Design',
        items: [
          { id: 'modeling', title: 'Data modelling and normalization' },
          { id: 'constraints', title: 'Constraints as business rules', topics: ['Unique, foreign key, check', 'Idempotency keys'] },
        ],
      },
      {
        title: 'Performance',
        items: [
          { id: 'indexes', title: 'Indexes', topics: ['B-tree basics', 'Composite index order', 'When indexes are not used'] },
          { id: 'explain', title: 'Reading EXPLAIN ANALYZE' },
          { id: 'orm', title: 'ORM pitfalls', link: '/playground/n-plus-one' },
        ],
      },
      {
        title: 'Correctness under load',
        items: [
          { id: 'isolation', title: 'Transactions and isolation levels', link: '/playground/transactions' },
          { id: 'locking', title: 'Optimistic and pessimistic locking' },
          { id: 'replicas', title: 'Replication, backups and recovery' },
        ],
      },
    ],
  },
  {
    id: 'genai',
    title: 'Generative AI for Java developers',
    summary: 'Adding LLM features to Spring applications, responsibly.',
    forWho: 'Java developers integrating AI features into existing products.',
    stages: [
      {
        title: 'Foundations',
        items: [
          { id: 'llm-basics', title: 'How LLMs work, at a practical level', topics: ['Tokens and context windows', 'Temperature', 'Why outputs vary'] },
          { id: 'prompting', title: 'Prompt design', topics: ['Clear instructions and examples', 'Structured output (JSON)'] },
        ],
      },
      {
        title: 'Building features',
        items: [
          { id: 'spring-ai', title: 'Calling models from Spring', note: 'For example with Spring AI', topics: ['Chat clients', 'Streaming responses', 'Timeouts and retries'] },
          { id: 'tools', title: 'Tool calling', topics: ['Letting the model call your services', 'Validating every argument'] },
        ],
      },
      {
        title: 'Retrieval (RAG)',
        items: [
          { id: 'embeddings', title: 'Embeddings and vector search', topics: ['Chunking documents', 'Similarity search', 'pgvector'] },
          { id: 'rag', title: 'Retrieval-augmented generation', topics: ['Grounding answers in your data', 'Citing sources'] },
        ],
      },
      {
        title: 'Production',
        items: [
          { id: 'eval', title: 'Evaluating quality', topics: ['Test sets', 'Regression checks'] },
          { id: 'safety', title: 'Security and privacy', topics: ['Prompt injection', 'Never sending secrets or personal data without need'] },
          { id: 'cost', title: 'Cost and latency', topics: ['Caching', 'Choosing smaller models'] },
        ],
      },
    ],
  },
]
