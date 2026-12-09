/**
 * Real HS256 JSON Web Tokens using the Web Crypto API (RFC 7519 / RFC 7515).
 * Nothing is simulated: signatures produced here verify on jwt.io and in Spring Security.
 */
const encoder = new TextEncoder()
const decoder = new TextDecoder()

export function base64UrlEncode(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? encoder.encode(input) : input
  let binary = ''
  bytes.forEach((b) => (binary += String.fromCharCode(b)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=')
  const binary = atob(padded)
  return decoder.decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
}

async function hmacSha256(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data))
  return base64UrlEncode(new Uint8Array(sig))
}

export async function signHs256(headerJson: string, payloadJson: string, secret: string): Promise<string> {
  const unsigned = `${base64UrlEncode(headerJson)}.${base64UrlEncode(payloadJson)}`
  return `${unsigned}.${await hmacSha256(unsigned, secret)}`
}

export interface Verification {
  wellFormed: boolean
  signatureValid: boolean
  expired: boolean
  header?: Record<string, unknown>
  payload?: Record<string, unknown>
  expectedSignature?: string
  reason: string
}

/** Mirrors what a resource server checks: structure, algorithm, signature, then expiry. */
export async function verifyHs256(token: string, secret: string, nowSeconds: number): Promise<Verification> {
  const parts = token.split('.')
  if (parts.length !== 3) return { wellFormed: false, signatureValid: false, expired: false, reason: 'A JWT must have exactly three dot-separated parts.' }

  let header: Record<string, unknown>
  let payload: Record<string, unknown>
  try {
    header = JSON.parse(base64UrlDecode(parts[0]))
    payload = JSON.parse(base64UrlDecode(parts[1]))
  } catch {
    return { wellFormed: false, signatureValid: false, expired: false, reason: 'Header or payload is not valid Base64URL-encoded JSON.' }
  }

  if (header.alg !== 'HS256') {
    return { wellFormed: true, signatureValid: false, expired: false, header, payload, reason: `Rejected: algorithm "${String(header.alg)}" is not the expected HS256. Never let the token choose its own algorithm.` }
  }

  const expectedSignature = await hmacSha256(`${parts[0]}.${parts[1]}`, secret)
  const signatureValid = expectedSignature === parts[2]
  const exp = typeof payload.exp === 'number' ? payload.exp : undefined
  const expired = exp !== undefined && nowSeconds >= exp

  const reason = !signatureValid
    ? 'Signature mismatch: the header or payload was changed, or it was signed with a different secret. Respond 401.'
    : expired
      ? 'Signature is valid, but the token has expired (exp is in the past). Respond 401.'
      : 'Valid: signature matches and the token has not expired. The request is authenticated.'

  return { wellFormed: true, signatureValid, expired, header, payload, expectedSignature, reason }
}

/** Re-encodes an edited payload while keeping the original signature, which is what tampering looks like. */
export function tamper(token: string, newPayloadJson: string): string {
  const [h, , s] = token.split('.')
  return `${h}.${base64UrlEncode(newPayloadJson)}.${s}`
}

export type Role = 'USER' | 'ADMIN'
export interface AccessDecision { status: 200 | 401 | 403; title: string; reason: string }

/**
 * What Spring Security answers after authentication:
 * 401 when the caller cannot be authenticated, 403 when it is authenticated but lacks the role.
 */
export function authorize(token: string | null, verification: Verification | null, requiredRole: Role): AccessDecision {
  if (!token) {
    return { status: 401, title: 'No token, no identity', reason: 'The request has no Authorization header. Spring Security cannot authenticate the caller, so the AuthenticationEntryPoint answers 401 before any controller runs.' }
  }
  if (!verification || !verification.wellFormed || !verification.signatureValid || verification.expired) {
    return { status: 401, title: 'Authentication failed', reason: verification?.reason ?? 'The token could not be verified.' }
  }
  const role = verification.payload?.role
  const roles: Role[] = role === 'ADMIN' ? ['USER', 'ADMIN'] : role === 'USER' ? ['USER'] : []
  if (!roles.includes(requiredRole)) {
    return { status: 403, title: 'Authenticated, but not allowed', reason: `The token is valid, so the caller is known. The endpoint requires ROLE_${requiredRole} and the token grants ${role ? `ROLE_${String(role)}` : 'no role'}. The AccessDeniedHandler answers 403 Forbidden.` }
  }
  return { status: 200, title: 'Access granted', reason: 'Signature verified, token not expired and the role matches. The Authentication is stored in the SecurityContext and the controller runs.' }
}
