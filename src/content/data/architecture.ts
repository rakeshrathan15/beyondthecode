/**
 * Architecture Explorer content: a typical Spring Boot microservice system.
 * Coordinates are on a 1000 × 600 canvas (keep nodes 20+ units from the edges). Edit freely; the explorer renders whatever is here.
 */
export type ArchLayer = 'Client' | 'Edge' | 'Gateway' | 'Services' | 'Data' | 'Messaging'

export interface ArchComponent {
  id: string
  name: string
  layer: ArchLayer
  x: number
  y: number
  role: string
  why: string
  tradeoffs: string[]
  failure: string
  inSpring: string
}

export interface ArchFlow { id: string; title: string; description: string; path: string[]; notes: string[] }

export const ARCH_COMPONENTS: ArchComponent[] = [
  {
    id: 'client', name: 'Client', layer: 'Client', x: 70, y: 300,
    role: 'Browser or mobile app that calls the public API.',
    why: 'Everything starts here. It holds the access token and retries failed requests.',
    tradeoffs: ['Never trust input from it: validate on the server.', 'Retries must be safe: send idempotency keys on writes.'],
    failure: 'Clients cannot be controlled. Design APIs so that duplicate or out-of-order requests do no harm.',
    inSpring: 'Flutter or React app; calls the API with a Bearer token.',
  },
  {
    id: 'cdn', name: 'CDN', layer: 'Edge', x: 240, y: 90,
    role: 'Caches static files and public responses at locations close to users.',
    why: 'Removes most traffic for images, scripts and public pages before it reaches your servers.',
    tradeoffs: ['Cached content can be stale until purged or expired.', 'Personalized responses must not be cached publicly.'],
    failure: 'Requests fall back to the origin, which must be able to absorb the extra load.',
    inSpring: 'Set Cache-Control headers from Spring (ResponseEntity.ok().cacheControl(...)).',
  },
  {
    id: 'lb', name: 'Load balancer', layer: 'Edge', x: 240, y: 400,
    role: 'Spreads requests across healthy gateway instances and terminates TLS.',
    why: 'Lets you run several instances and replace them without downtime.',
    tradeoffs: ['Health checks must reflect real readiness, not just "process is up".', 'Sticky sessions undermine even load spreading.'],
    failure: 'Run it redundantly (managed cloud load balancers are). If an instance fails health checks, it stops receiving traffic.',
    inSpring: 'Point health checks at Actuator: /actuator/health/readiness.',
  },
  {
    id: 'gateway', name: 'API Gateway', layer: 'Gateway', x: 430, y: 400,
    role: 'Single entry point: routing, token validation, rate limiting and CORS.',
    why: 'Cross-cutting concerns live in one place instead of in every service.',
    tradeoffs: ['An extra network hop on every request.', 'Business logic creeping into the gateway makes it a bottleneck to change.'],
    failure: 'Everything behind it is unreachable, so run several instances behind the load balancer.',
    inSpring: 'Spring Cloud Gateway with route predicates and filters.',
  },
  {
    id: 'auth', name: 'Auth service', layer: 'Gateway', x: 430, y: 130,
    role: 'Signs users in and issues access and refresh tokens.',
    why: 'Keeps credentials and signing keys in one hardened service.',
    tradeoffs: ['Stateless JWTs are fast to verify but hard to revoke before they expire.', 'Short token lifetimes mean more refresh traffic.'],
    failure: 'New logins fail, but existing valid tokens keep working because services verify signatures without calling it.',
    inSpring: 'Spring Authorization Server or a hosted identity provider; services use spring-boot-starter-oauth2-resource-server.',
  },
  {
    id: 'order', name: 'Order service', layer: 'Services', x: 640, y: 220,
    role: 'Owns orders: validation, persistence and the OrderCreated event.',
    why: 'One service owns one part of the domain and its data, so teams can deploy independently.',
    tradeoffs: ['Cross-service queries need APIs or events instead of joins.', 'Distributed transactions are replaced by sagas.'],
    failure: 'Orders cannot be placed; other features keep working if callers use timeouts and circuit breakers.',
    inSpring: 'Spring Boot + Spring Data JPA + Resilience4j around outbound calls.',
  },
  {
    id: 'payment', name: 'Payment service', layer: 'Services', x: 640, y: 400,
    role: 'Charges the customer when an order is created and publishes the result.',
    why: 'Isolates the riskiest integration (a payment provider) behind its own boundary.',
    tradeoffs: ['Must be idempotent: the same event can arrive twice.', 'Failures must trigger compensating actions, such as cancelling the order.'],
    failure: 'Events wait in Kafka until it recovers, so no payment request is lost.',
    inSpring: '@KafkaListener consumer with an idempotency table and a circuit breaker on the provider.',
  },
  {
    id: 'notification', name: 'Notification service', layer: 'Services', x: 640, y: 530,
    role: 'Sends email, SMS and push messages in reaction to events.',
    why: 'Slow third-party providers never block the order flow.',
    tradeoffs: ['Delivery is eventually consistent: a message may arrive seconds later.', 'Needs deduplication and retry topics.'],
    failure: 'Messages are delayed, not lost, and are sent when the service catches up.',
    inSpring: '@KafkaListener with retry topics and a dead-letter topic.',
  },
  {
    id: 'redis', name: 'Redis', layer: 'Data', x: 870, y: 90,
    role: 'In-memory cache for hot reads, plus rate-limit counters and short-lived data.',
    why: 'Sub-millisecond reads take load off the database.',
    tradeoffs: ['Cached data can be stale: decide on TTLs and eviction.', 'Memory is limited and more expensive than disk.'],
    failure: 'Reads fall back to the database (cache-aside), which must survive the extra load.',
    inSpring: 'spring-boot-starter-data-redis with @Cacheable and a RedisCacheManager TTL.',
  },
  {
    id: 'postgres', name: 'PostgreSQL', layer: 'Data', x: 870, y: 250,
    role: 'Primary database: the source of truth for orders and payments.',
    why: 'Transactions, constraints and SQL keep critical data correct.',
    tradeoffs: ['A single primary limits write throughput.', 'Schema changes need migrations (Flyway or Liquibase).'],
    failure: 'Writes stop until failover promotes a replica. Expect a short outage and plan retries.',
    inSpring: 'Spring Data JPA over HikariCP; @Transactional at the service layer.',
  },
  {
    id: 'replica', name: 'Read replica', layer: 'Data', x: 870, y: 390,
    role: 'A copy of the primary that serves read-only queries.',
    why: 'Scales reads without touching the primary.',
    tradeoffs: ['Replication lag: a read right after a write may not see it yet.', 'Route only queries that tolerate slight staleness.'],
    failure: 'Reads move back to the primary, or to another replica.',
    inSpring: 'A routing DataSource that sends @Transactional(readOnly = true) to the replica.',
  },
  {
    id: 'kafka', name: 'Kafka', layer: 'Messaging', x: 870, y: 530,
    role: 'Durable event log that connects services asynchronously.',
    why: 'Producers and consumers scale and fail independently; events can be replayed.',
    tradeoffs: ['Eventual consistency between services.', 'Consumers must handle duplicates and ordering per partition.'],
    failure: 'Producers buffer or fail; the outbox pattern ensures events are published once Kafka is back.',
    inSpring: 'spring-kafka: KafkaTemplate for producing, @KafkaListener for consuming.',
  },
]

export const ARCH_EDGES: Array<[string, string]> = [
  ['client', 'cdn'], ['client', 'lb'], ['lb', 'gateway'], ['gateway', 'auth'], ['gateway', 'order'], ['gateway', 'payment'],
  ['order', 'redis'], ['order', 'postgres'], ['order', 'replica'], ['order', 'kafka'], ['postgres', 'replica'],
  ['payment', 'postgres'], ['payment', 'kafka'], ['notification', 'kafka'],
]

export const ARCH_FLOWS: ArchFlow[] = [
  {
    id: 'read', title: 'Read an order', description: 'A cache-aside read through the gateway.',
    path: ['client', 'lb', 'gateway', 'order', 'redis', 'replica'],
    notes: ['TLS ends at the load balancer.', 'The gateway verifies the JWT signature locally, without calling the auth service.', 'Order service checks Redis first.', 'On a miss it reads the replica, then caches the result.'],
  },
  {
    id: 'write', title: 'Place an order', description: 'A write that fans out through events.',
    path: ['client', 'lb', 'gateway', 'order', 'postgres', 'kafka', 'payment', 'notification'],
    notes: ['The order and an outbox row are saved in one transaction.', 'The outbox relay publishes OrderCreated to Kafka.', 'Payment and notification consume it independently.', 'The client gets 202 Accepted before payment completes.'],
  },
  {
    id: 'login', title: 'Sign in', description: 'Getting the token every later request carries.',
    path: ['client', 'lb', 'gateway', 'auth'],
    notes: ['Credentials go to the auth service only.', 'It returns a short-lived access token and a refresh token.', 'Later requests carry the access token in the Authorization header.'],
  },
  {
    id: 'static', title: 'Load the app', description: 'Static assets never reach your servers.',
    path: ['client', 'cdn'],
    notes: ['Scripts, styles and images come from the CDN edge closest to the user.'],
  },
]
