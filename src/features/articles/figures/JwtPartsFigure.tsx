import { useState } from 'react'
import { cn } from '@/lib/cn'
import { FigureFrame } from './FigureFrame'

const PARTS = [
  { id: 'header', text: 'eyJhbGciOiJIUzI1NiJ9', color: 'text-rollback', ring: 'ring-rollback/30', decoded: '{ "alg": "HS256" }', note: 'Which algorithm signed the token. Readable by anyone.' },
  { id: 'payload', text: 'eyJzdWIiOiJyYWtlc2giLCJyb2xlIjoiVVNFUiJ9', color: 'text-concept', ring: 'ring-concept/30', decoded: '{ "sub": "rakesh", "role": "USER" }', note: 'Claims about the user. Base64URL-encoded, not encrypted: anyone can read it.' },
  { id: 'signature', text: 'mE3TQwVvfTb7nWMGjH4n0OQ9yS2pLm4Z8Yt1xK3aQcU', color: 'text-commit', ring: 'ring-commit/30', decoded: 'HMAC-SHA256(header.payload, secret)', note: 'Proves the first two parts were not changed. Only someone with the key can produce it.' },
]

export default function JwtPartsFigure() {
  const [active, setActive] = useState('payload')
  const part = PARTS.find((p) => p.id === active)!
  return (
    <FigureFrame caption="Select a part of the token to decode it. Example token; signature shortened for display.">
      <p className="break-all font-mono text-sm leading-relaxed sm:text-base">
        {PARTS.map((p, i) => (
          <span key={p.id}>
            <button type="button" onClick={() => setActive(p.id)} aria-pressed={active === p.id}
              className={cn('rounded px-0.5', p.color, active === p.id && `bg-surface ring-4 ${p.ring}`)}>{p.text}</button>
            {i < 2 && <span className="text-muted">.</span>}
          </span>
        ))}
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
        <code className={cn('rounded-lg bg-code-bg px-3 py-2 font-mono text-sm', part.id === 'header' ? 'text-[#ff8a9b]' : part.id === 'payload' ? 'text-[#c8b6ff]' : 'text-[#4fd1c0]')}>{part.decoded}</code>
        <p><b className="capitalize">{part.id}.</b> {part.note}</p>
      </div>
    </FigureFrame>
  )
}
