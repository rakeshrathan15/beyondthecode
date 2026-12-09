/**
 * How Spring MVC turns an exception into an HTTP response, with and without a @RestControllerAdvice.
 * The advice's @ExceptionHandler is chosen by the closest match in the exception's class hierarchy.
 */
export type ExceptionId = 'notFound' | 'validation' | 'conflict' | 'illegalArgument' | 'unexpected'

export interface ExceptionCase {
  id: ExceptionId
  label: string
  className: string
  thrownIn: string
  /** Class hierarchy from the exception itself up to Throwable. */
  hierarchy: string[]
  /** What Spring does without an advice. */
  defaultStatus: number
  defaultResolver: string
}

export const CASES: ExceptionCase[] = [
  {
    id: 'notFound', label: 'Order not found', className: 'ResourceNotFoundException', thrownIn: 'OrderService.findById()',
    hierarchy: ['ResourceNotFoundException', 'RuntimeException', 'Exception', 'Throwable'],
    defaultStatus: 500, defaultResolver: 'No resolver handles it; Spring Boot forwards to /error (BasicErrorController)',
  },
  {
    id: 'validation', label: 'Invalid request body', className: 'MethodArgumentNotValidException', thrownIn: 'argument resolution (@Valid)',
    hierarchy: ['MethodArgumentNotValidException', 'BindException', 'Exception', 'Throwable'],
    defaultStatus: 400, defaultResolver: 'DefaultHandlerExceptionResolver sets 400; field errors are hidden by default',
  },
  {
    id: 'conflict', label: 'Duplicate email', className: 'DataIntegrityViolationException', thrownIn: 'UserRepository.save()',
    hierarchy: ['DataIntegrityViolationException', 'NonTransientDataAccessException', 'DataAccessException', 'NestedRuntimeException', 'RuntimeException', 'Exception', 'Throwable'],
    defaultStatus: 500, defaultResolver: 'No resolver handles it; Spring Boot forwards to /error',
  },
  {
    id: 'illegalArgument', label: 'Bad business input', className: 'IllegalArgumentException', thrownIn: 'PricingService.applyCoupon()',
    hierarchy: ['IllegalArgumentException', 'RuntimeException', 'Exception', 'Throwable'],
    defaultStatus: 500, defaultResolver: 'No resolver handles it; Spring Boot forwards to /error',
  },
  {
    id: 'unexpected', label: 'Unexpected bug', className: 'NullPointerException', thrownIn: 'InvoiceMapper.toDto()',
    hierarchy: ['NullPointerException', 'RuntimeException', 'Exception', 'Throwable'],
    defaultStatus: 500, defaultResolver: 'No resolver handles it; Spring Boot forwards to /error',
  },
]

export interface Handler { exception: string; status: number; title: string; detail: (c: ExceptionCase) => string }

/** The handlers declared in the sample GlobalExceptionHandler, in source order. */
export const HANDLERS: Handler[] = [
  { exception: 'ResourceNotFoundException', status: 404, title: 'Resource not found', detail: () => 'Order 42 was not found.' },
  { exception: 'MethodArgumentNotValidException', status: 400, title: 'Validation failed', detail: () => 'customerId: must not be blank; quantity: must be greater than 0' },
  { exception: 'DataIntegrityViolationException', status: 409, title: 'Conflict', detail: () => 'A user with this email already exists.' },
  { exception: 'IllegalArgumentException', status: 400, title: 'Bad request', detail: () => 'Coupon SAVE50 has expired.' },
  { exception: 'Exception', status: 500, title: 'Internal error', detail: () => 'Something went wrong. Quote the traceId when contacting support.' },
]

export function matchHandler(c: ExceptionCase): Handler | undefined {
  let best: Handler | undefined
  let bestDepth = Infinity
  for (const h of HANDLERS) {
    const depth = c.hierarchy.indexOf(h.exception)
    if (depth >= 0 && depth < bestDepth) {
      best = h
      bestDepth = depth
    }
  }
  return best
}

export interface ExceptionOutcome { status: number; resolvedBy: string; body: Record<string, unknown>; handler?: Handler }

export function resolve(c: ExceptionCase, withAdvice: boolean, path = '/api/orders/42'): ExceptionOutcome {
  if (withAdvice) {
    const h = matchHandler(c)!
    return {
      status: h.status,
      handler: h,
      resolvedBy: `ExceptionHandlerExceptionResolver → @ExceptionHandler(${h.exception}.class)`,
      body: { type: 'about:blank', title: h.title, status: h.status, detail: h.detail(c), instance: path, traceId: '6f1c2a9e4b7d' },
    }
  }
  const error = c.defaultStatus === 400 ? 'Bad Request' : 'Internal Server Error'
  return {
    status: c.defaultStatus,
    resolvedBy: c.defaultResolver,
    body: { timestamp: '2026-12-08T10:15:30.000+00:00', status: c.defaultStatus, error, path },
  }
}
