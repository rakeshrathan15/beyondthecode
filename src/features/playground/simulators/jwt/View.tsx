import { useEffect, useMemo, useState } from 'react'
import { KeyRound, Lock, MonitorSmartphone, Send, ServerCog, ShieldCheck, Ticket, Reply, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { FlowDiagram, type FlowNode, type NodeStatus } from '@/components/lab/FlowDiagram'
import { LabSection, Outcome, Presets, Stage, type Preset } from '@/components/lab/LabParts'
import { useStepRunner } from '@/components/lab/useStepRunner'
import { RangeField, Segmented } from '../../components/SimControls'
import { authorize, base64UrlDecode, signHs256, tamper, verifyHs256, type AccessDecision, type Role, type Verification } from './engine'

/**
 * Everything here runs in the browser. The demo secret below is visible to anyone who reads the page source,
 * which is exactly why a real signing key must never ship to a client.
 */
const DEMO_SECRET = 'demo-secret-visible-in-page-source'
const HEADER = '{"alg":"HS256","typ":"JWT"}'
const ISSUED_AT = 1_765_180_800
const TTL_MIN = 15

type Scenario = 'valid' | 'tampered' | 'wrongSecret' | 'expired' | 'missing' | 'forbidden'
type TokenMode = 'issued' | 'edited' | 'resigned' | 'none'
type Endpoint = 'orders' | 'admin'

const ENDPOINTS: Record<Endpoint, { label: string; path: string; role: Role }> = {
  orders: { label: 'GET /api/orders', path: 'GET /api/orders', role: 'USER' },
  admin: { label: 'DELETE /api/admin/users/7', path: 'DELETE /api/admin/users/7', role: 'ADMIN' },
}

const PRESETS: Preset<Scenario>[] = [
  { id: 'valid', title: 'Valid token', description: 'A USER reads their orders.' },
  { id: 'tampered', title: 'Tampered payload', description: 'Role edited to ADMIN, old signature kept.' },
  { id: 'wrongSecret', title: 'Invalid signature', description: 'Attacker re-signs with a guessed secret.' },
  { id: 'expired', title: 'Expired token', description: 'The same token, 20 minutes later.' },
  { id: 'missing', title: 'Missing token', description: 'No Authorization header at all.' },
  { id: 'forbidden', title: 'Insufficient role', description: 'A valid USER calls an ADMIN endpoint.' },
]

const payloadFor = (role: Role) => JSON.stringify({ sub: 'rakesh', role, iat: ISSUED_AT, exp: ISSUED_AT + TTL_MIN * 60 })
const pretty = (raw: string) => { try { return JSON.stringify(JSON.parse(raw), null, 2) } catch { return raw } }
const compact = (raw: string) => { try { return JSON.stringify(JSON.parse(raw)) } catch { return null } }

export default function JwtView() {
  const [scenario, setScenario] = useState<Scenario | null>('valid')
  const [role, setRole] = useState<Role>('USER')
  const [endpoint, setEndpoint] = useState<Endpoint>('orders')
  const [mode, setMode] = useState<TokenMode>('issued')
  const [payloadText, setPayloadText] = useState(pretty(payloadFor('USER')))
  const [attackerSecret, setAttackerSecret] = useState('secret123')
  const [minutes, setMinutes] = useState(0)

  const [issued, setIssued] = useState('')
  const [presented, setPresented] = useState<string | null>(null)
  const [verification, setVerification] = useState<Verification | null>(null)
  const runner = useStepRunner(5, 600)

  // The server issues a fresh token whenever the logged-in role changes.
  useEffect(() => { signHs256(HEADER, payloadFor(role), DEMO_SECRET).then(setIssued) }, [role])

  // Build the token the client actually sends, then verify it the way a resource server would.
  useEffect(() => {
    let alive = true
    ;(async () => {
      const body = compact(payloadText)
      let token: string | null = issued
      if (mode === 'none') token = null
      else if (mode === 'edited' && body) token = tamper(issued, body)
      else if (mode === 'resigned' && body) token = await signHs256(HEADER, body, attackerSecret)
      const v = token ? await verifyHs256(token, DEMO_SECRET, ISSUED_AT + minutes * 60) : null
      if (alive) { setPresented(token); setVerification(v) }
    })()
    return () => { alive = false }
  }, [issued, mode, payloadText, attackerSecret, minutes])

  const decision: AccessDecision | null = useMemo(
    () => (issued ? authorize(presented, verification, ENDPOINTS[endpoint].role) : null),
    [issued, presented, verification, endpoint],
  )

  function applyPreset(id: Scenario) {
    setScenario(id)
    const adminPayload = pretty(JSON.stringify({ ...JSON.parse(payloadFor('USER')), role: 'ADMIN' }))
    setRole('USER'); setMinutes(0); setPayloadText(pretty(payloadFor('USER')))
    switch (id) {
      case 'valid': setEndpoint('orders'); setMode('issued'); break
      case 'tampered': setEndpoint('admin'); setMode('edited'); setPayloadText(adminPayload); break
      case 'wrongSecret': setEndpoint('admin'); setMode('resigned'); setPayloadText(adminPayload); setAttackerSecret('secret123'); break
      case 'expired': setEndpoint('orders'); setMode('issued'); setMinutes(20); break
      case 'missing': setEndpoint('orders'); setMode('none'); break
      case 'forbidden': setEndpoint('admin'); setMode('issued'); break
    }
    runner.run()
  }

  const onEdit = (text: string) => {
    setScenario(null)
    setPayloadText(text)
    setMode(compact(text) === payloadFor(role) ? 'issued' : 'edited')
  }

  // Diagram state follows the animation; the verdict colours the last two nodes once it finishes.
  const failed = decision && decision.status !== 200
  const status = (i: number): NodeStatus => {
    if (mode === 'none' && (i === 1 || i === 2)) return 'skipped'
    if (runner.step < 0) return 'idle'
    if (runner.running) return i === runner.step ? 'active' : i < runner.step ? 'ok' : 'idle'
    if (i >= 4 && failed) return 'error'
    return 'ok'
  }
  const nodes: FlowNode[] = [
    { id: 'client', label: 'Client', sub: 'Browser or app', icon: MonitorSmartphone },
    { id: 'auth', label: 'Login', sub: 'POST /auth/login', icon: KeyRound },
    { id: 'jwt', label: 'JWT', sub: mode === 'none' ? 'not sent' : `role: ${verification?.payload?.role ?? '?'}`, icon: Ticket },
    { id: 'api', label: 'Protected API', sub: ENDPOINTS[endpoint].path, icon: ServerCog },
    { id: 'verify', label: 'Verification', sub: 'JwtDecoder + roles', icon: ShieldCheck },
    { id: 'response', label: 'Response', sub: runner.done && decision ? decision.title : 'waiting', icon: Reply, badge: runner.done && decision ? String(decision.status) : undefined },
  ].map((n, i) => ({ ...n, status: status(i) }))

  const [h, p, s] = presented?.split('.') ?? []
  const payloadValid = compact(payloadText) !== null

  return (
    <div className="space-y-12">
      <LabSection title="Try a scenario" description="Each one sets up the experiment below. Then change anything you like.">
        <Presets presets={PRESETS} active={scenario} onSelect={applyPreset} />
      </LabSection>

      <LabSection title="The authentication journey" actions={<Button onClick={runner.run}><Send className="size-4" /> Send request</Button>}>
        <Stage label="JWT request flow">
          <FlowDiagram label="Client to response" nodes={nodes}
            active={runner.running ? { index: runner.step, direction: 'forward', tone: 'concept', runKey: runner.runId } : null}
            done={runner.done ? [0, 1, 2, 3, 4] : Array.from({ length: Math.max(0, runner.step) }, (_, i) => i)} />
        </Stage>
        <p className="mt-3 flex items-start gap-2 text-sm text-muted">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-signal-ink" />
          Educational simulation: tokens are signed and verified in your browser with a demo key that anyone can read in the page source. In a real system only the server holds the key.
        </p>
      </LabSection>

      <div className="grid gap-10 lg:grid-cols-2">
        <LabSection title="The token">
          {presented ? (
            <>
              <p className="break-all rounded-xl border border-line bg-surface p-4 font-mono text-[0.85rem] leading-relaxed">
                <span className="text-rollback">{h}</span><span className="text-muted">.</span>
                <span className="text-concept">{p}</span><span className="text-muted">.</span>
                <span className="text-commit">{s}</span>
              </p>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div><dt className="font-medium text-rollback">Header</dt><dd className="text-muted">algorithm</dd></div>
                <div><dt className="font-medium text-concept">Payload</dt><dd className="text-muted">claims, readable by anyone</dd></div>
                <div><dt className="font-medium text-commit">Signature</dt><dd className="text-muted">proves nothing changed</dd></div>
              </dl>
              {h && <pre className="mt-4 overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-xs">{pretty(safeDecode(h))}</pre>}
            </>
          ) : (
            <p className="rounded-xl border border-dashed border-line p-6 text-muted">No token is sent. The request has no <code className="font-mono">Authorization</code> header.</p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Segmented label="Logged in as" value={role} onChange={(r: Role) => { setScenario(null); setRole(r); setMode('issued'); setPayloadText(pretty(payloadFor(r))) }}
              options={[{ value: 'USER', label: 'USER' }, { value: 'ADMIN', label: 'ADMIN' }]} />
            <Segmented label="Endpoint" value={endpoint} onChange={(e: Endpoint) => { setScenario(null); setEndpoint(e) }}
              options={[{ value: 'orders', label: 'Orders (USER)' }, { value: 'admin', label: 'Admin (ADMIN)' }]} />
          </div>
          <label className="mt-4 flex items-center gap-3 text-sm">
            <input type="checkbox" checked={mode === 'none'} onChange={(e) => { setScenario(null); setMode(e.target.checked ? 'none' : 'issued') }} className="size-4 accent-[var(--c-signal)]" />
            Send the request without a token
          </label>
        </LabSection>

        <LabSection title="Play the attacker">
          <label htmlFor="payload-edit" className="text-sm text-muted">Payload. Change <code className="font-mono">USER</code> to <code className="font-mono">ADMIN</code> and send again.</label>
          <textarea id="payload-edit" value={payloadText} onChange={(e) => onEdit(e.target.value)} rows={7} spellCheck={false} disabled={mode === 'none'}
            className={cn('mt-2 w-full rounded-xl border bg-code-bg p-4 font-mono text-[0.85rem] text-code-ink disabled:opacity-50', payloadValid ? 'border-line' : 'border-rollback')} />
          {!payloadValid && <p className="text-sm text-rollback">Not valid JSON, so it cannot be encoded.</p>}
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <label className="min-w-0 flex-1 text-sm text-muted">Guess the secret and re-sign
              <input value={attackerSecret} onChange={(e) => { setAttackerSecret(e.target.value); if (mode === 'resigned') setScenario(null) }}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 font-mono text-sm text-ink" />
            </label>
            <Button variant="secondary" disabled={!payloadValid || mode === 'none'} onClick={() => { setScenario(null); setMode('resigned'); runner.run() }}>Re-sign</Button>
          </div>
          <p className="mt-2 text-sm text-muted">
            {mode === 'edited' && 'Payload changed, original signature kept.'}
            {mode === 'resigned' && `Payload signed with “${attackerSecret || '(empty)'}”.`}
            {mode === 'issued' && 'Token exactly as the server issued it.'}
            {mode === 'none' && 'No token.'}
          </p>
          <div className="mt-6">
            <RangeField label="Time since the token was issued" value={minutes} min={0} max={30} onChange={(m) => { setScenario(null); setMinutes(m) }} suffix=" min" />
            <p className="mt-1 text-sm text-muted">Tokens in this lab expire after {TTL_MIN} minutes.</p>
          </div>
        </LabSection>
      </div>

      <LabSection title="What the server checked">
        <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Check n={1} label="Token present" ok={!!presented} />
          <Check n={2} label="Signature matches" ok={!!verification?.signatureValid} skipped={!presented} />
          <Check n={3} label="Not expired" ok={!!verification && verification.wellFormed && !verification.expired} skipped={!presented || !verification?.signatureValid} />
          <Check n={4} label={`Has ROLE_${ENDPOINTS[endpoint].role}`} ok={decision?.status === 200} skipped={decision?.status === 401} />
        </ol>
      </LabSection>

      {decision && runner.done && (
        <Outcome tone={decision.status === 200 ? 'commit' : 'rollback'} title={decision.title} status={`HTTP ${decision.status}`}>
          <p>{decision.reason}</p>
          <p className="text-muted">
            {decision.status === 401 && 'Spring Security rejects the request in its filter chain, so no controller and no @ControllerAdvice ever see it.'}
            {decision.status === 403 && '401 means "who are you?"; 403 means "I know who you are, and the answer is no".'}
            {decision.status === 200 && 'The BearerTokenAuthenticationFilter validated the token and the authorization rules passed.'}
          </p>
        </Outcome>
      )}
      {!runner.done && <p className="text-muted" aria-live="polite">Sending…</p>}
    </div>
  )
}

function safeDecode(part: string) { try { return base64UrlDecode(part) } catch { return '(not decodable)' } }

function Check({ n, label, ok, skipped }: { n: number; label: string; ok: boolean; skipped?: boolean }) {
  return (
    <li className={cn('rounded-xl border p-4', skipped ? 'border-dashed border-line opacity-60' : ok ? 'border-commit/40' : 'border-rollback/50')}>
      <span className="font-mono text-xs text-muted">Check {n}</span>
      <p className="mt-1 flex items-center gap-2 font-medium">
        {skipped ? <Lock className="size-4 text-muted" /> : <span className={cn('inline-flex size-5 items-center justify-center rounded-full text-xs font-bold', ok ? 'bg-commit/15 text-commit' : 'bg-rollback/15 text-rollback')} aria-hidden>{ok ? '✓' : '✗'}</span>}
        {label}
      </p>
      <span className="sr-only">{skipped ? 'not reached' : ok ? 'passed' : 'failed'}</span>
    </li>
  )
}
