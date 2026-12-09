/**
 * The ordered path a Spring MVC request takes, per scenario.
 * Each step names the real Spring/Servlet component involved.
 */
export type Layer = 'client' | 'tomcat' | 'filters' | 'dispatcher' | 'interceptor' | 'controller' | 'service' | 'repository' | 'database'
export type StepStatus = 'ok' | 'error'
export type Scenario = 'success' | 'validation' | 'unauthenticated' | 'notFound'

export interface LifecycleStep {
  layer: Layer
  title: string
  detail: string
  status: StepStatus
  direction: 'in' | 'out'
}

export const LAYERS: Array<{ id: Layer; label: string; component: string }> = [
  { id: 'client', label: 'Client', component: 'Browser / mobile app' },
  { id: 'tomcat', label: 'Tomcat', component: 'Connector + worker thread' },
  { id: 'filters', label: 'Filter chain', component: 'SecurityFilterChain, CORS…' },
  { id: 'dispatcher', label: 'DispatcherServlet', component: 'Front controller' },
  { id: 'interceptor', label: 'Interceptor', component: 'HandlerInterceptor' },
  { id: 'controller', label: 'Controller', component: '@RestController' },
  { id: 'service', label: 'Service', component: '@Service + @Transactional proxy' },
  { id: 'repository', label: 'Repository', component: 'Spring Data JPA' },
  { id: 'database', label: 'Database', component: 'PostgreSQL via HikariCP' },
]

const s = (layer: Layer, title: string, detail: string, direction: 'in' | 'out' = 'in', status: StepStatus = 'ok'): LifecycleStep =>
  ({ layer, title, detail, direction, status })

const inbound = [
  s('client', 'POST /api/orders', 'JSON body with a Bearer token in the Authorization header.'),
  s('tomcat', 'Request accepted', 'The NIO connector parses HTTP and hands the request to a worker thread from the pool (max 200 by default).'),
]
const authenticated = s('filters', 'Filters run', 'The SecurityFilterChain validates the JWT and stores the Authentication in the SecurityContextHolder. Other filters add CORS headers and a request ID.')
const routed = [
  s('dispatcher', 'Handler found', 'HandlerMapping matches POST /api/orders to OrderController#create.'),
  s('interceptor', 'preHandle()', 'Interceptors run before the handler. Returning false would stop the request here.'),
]
const bound = s('controller', 'Arguments resolved', 'Jackson (an HttpMessageConverter) reads JSON into CreateOrderRequest, then @Valid runs Bean Validation.')
const unwindOk = (status: string) => [
  s('dispatcher', 'afterCompletion()', 'Interceptors clean up. Runs even when the handler threw.', 'out'),
  s('filters', 'Filters unwind', 'Each filter finishes after chain.doFilter() returns. The SecurityContext is cleared.', 'out'),
  s('tomcat', 'Response flushed', 'The worker thread returns to the pool, ready for the next request.', 'out'),
  s('client', status, 'The client receives the status and body.', 'out'),
]

export function lifecycleSteps(scenario: Scenario): LifecycleStep[] {
  switch (scenario) {
    case 'success':
      return [
        ...inbound, authenticated, ...routed, bound,
        s('controller', 'create() invoked', 'The controller delegates to the service. No business logic lives here.'),
        s('service', 'Transaction opened', 'The @Transactional proxy begins a transaction before calling OrderService#create.'),
        s('repository', 'save(order)', 'Spring Data JPA persists the entity through the EntityManager.'),
        s('database', 'INSERT executed', 'Hibernate flushes the insert on a pooled connection from HikariCP.'),
        s('service', 'Transaction committed', 'The proxy commits when the method returns without a runtime exception.', 'out'),
        s('controller', 'Body written', 'ResponseEntity is serialized to JSON. For @ResponseBody the response is written before postHandle runs.', 'out'),
        s('interceptor', 'postHandle()', 'Runs after the handler. Too late to change headers on a @ResponseBody response.', 'out'),
        ...unwindOk('201 Created'),
      ]
    case 'validation':
      return [
        ...inbound, authenticated, ...routed,
        s('controller', 'Validation failed', '@Valid found a blank customerId. MethodArgumentNotValidException is thrown, so create() never runs.', 'in', 'error'),
        s('dispatcher', 'Exception resolved', 'ExceptionHandlerExceptionResolver finds the @ExceptionHandler in @RestControllerAdvice and builds a ProblemDetail.', 'out', 'error'),
        ...unwindOk('400 Bad Request'),
      ]
    case 'unauthenticated':
      return [
        ...inbound,
        s('filters', 'Authentication failed', 'The bearer token filter cannot validate the token. The AuthenticationEntryPoint writes the response immediately.', 'in', 'error'),
        s('tomcat', 'Response flushed', 'The DispatcherServlet, controllers and @ControllerAdvice were never involved.', 'out', 'error'),
        s('client', '401 Unauthorized', 'WWW-Authenticate: Bearer error="invalid_token"', 'out', 'error'),
      ]
    case 'notFound':
      return [
        ...inbound, authenticated, ...routed, bound,
        s('controller', 'create() invoked', 'The controller delegates to the service.'),
        s('service', 'Transaction opened', 'The @Transactional proxy begins a transaction.'),
        s('repository', 'findById(customerId)', 'Returns Optional.empty(): the customer does not exist.'),
        s('service', 'Exception thrown', 'orElseThrow(() -> new ResourceNotFoundException(...)). The runtime exception makes the proxy roll back.', 'out', 'error'),
        s('dispatcher', 'Exception resolved', '@ExceptionHandler(ResourceNotFoundException.class) maps it to a 404 ProblemDetail.', 'out', 'error'),
        ...unwindOk('404 Not Found'),
      ]
  }
}

export function layersReached(steps: LifecycleStep[]): Set<Layer> {
  return new Set(steps.map((st) => st.layer))
}
