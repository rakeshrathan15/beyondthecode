import { describe, expect, it } from 'vitest'
import { base64UrlDecode, signHs256, tamper, verifyHs256 } from './engine'

const header = '{"alg":"HS256","typ":"JWT"}'
const payload = '{"sub":"1234567890","name":"John Doe","iat":1516239022}'

describe('JWT engine', () => {
  it('matches the RFC-style reference token from jwt.io', async () => {
    const token = await signHs256(header, payload, 'your-256-bit-secret')
    expect(token).toBe('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c')
  })

  it('round-trips unicode through Base64URL', async () => {
    const token = await signHs256(header, '{"name":"రాకేశ్"}', 's')
    expect(base64UrlDecode(token.split('.')[1])).toBe('{"name":"రాకేశ్"}')
  })

  it('rejects a tampered payload', async () => {
    const token = await signHs256(header, '{"role":"USER"}', 'secret')
    const result = await verifyHs256(tamper(token, '{"role":"ADMIN"}'), 'secret', 0)
    expect(result.signatureValid).toBe(false)
  })

  it('rejects a token signed with another secret', async () => {
    const token = await signHs256(header, '{}', 'attacker-secret')
    expect((await verifyHs256(token, 'server-secret', 0)).signatureValid).toBe(false)
  })

  it('flags expiry separately from signature validity', async () => {
    const token = await signHs256(header, '{"exp":100}', 'secret')
    const r = await verifyHs256(token, 'secret', 100)
    expect(r.signatureValid).toBe(true)
    expect(r.expired).toBe(true)
  })

  it('refuses alg=none tokens', async () => {
    const none = 'eyJhbGciOiJub25lIn0.e30.'
    expect((await verifyHs256(none, 'secret', 0)).signatureValid).toBe(false)
  })
})

import { authorize } from './engine'

describe('authorization decisions', () => {
  it('missing token → 401', () => {
    expect(authorize(null, null, 'USER').status).toBe(401)
  })
  it('valid USER token on an ADMIN endpoint → 403', async () => {
    const token = await signHs256(header, '{"role":"USER","exp":9999999999}', 'k')
    expect(authorize(token, await verifyHs256(token, 'k', 0), 'ADMIN').status).toBe(403)
  })
  it('ADMIN token satisfies USER endpoints → 200', async () => {
    const token = await signHs256(header, '{"role":"ADMIN","exp":9999999999}', 'k')
    expect(authorize(token, await verifyHs256(token, 'k', 0), 'USER').status).toBe(200)
  })
  it('tampered token → 401 even if it claims ADMIN', async () => {
    const token = await signHs256(header, '{"role":"USER"}', 'k')
    const forged = tamper(token, '{"role":"ADMIN"}')
    expect(authorize(forged, await verifyHs256(forged, 'k', 0), 'ADMIN').status).toBe(401)
  })
})
