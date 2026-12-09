import type { ArtKind } from './kinds'

/**
 * Original flat illustrations, one per concept. Two palettes:
 *  bold – saturated blocks for dark editorial layouts
 *  soft – pastel blocks for light learning layouts
 */
type Variant = 'bold' | 'soft'
const PAL = {
  bold: { bg: ['#ff8a3d', '#3b5bff', '#8b5cf6', '#14b8a6', '#f43f5e', '#f5b70a', '#0ea5e9'], ink: '#0c1222', paper: '#fff7ec', line: '#0c1222' },
  soft: { bg: ['#ffe3cc', '#dfe6ff', '#ece3ff', '#d5f5ef', '#ffe0e6', '#fff1c2', '#d8f0ff'], ink: '#141a2e', paper: '#ffffff', line: '#141a2e' },
}
const KIND_INDEX: Record<ArtKind, number> = { jwt: 2, nplusone: 1, transaction: 4, cache: 3, threads: 5, exceptions: 0, request: 6 }

export function Illustration({ kind, variant = 'bold', className, fit = 'slice' }: { kind: ArtKind; variant?: Variant; className?: string; fit?: 'slice' | 'meet' }) {
  const p = PAL[variant]
  const bg = p.bg[KIND_INDEX[kind]]
  const accent = p.bg[(KIND_INDEX[kind] + 3) % p.bg.length]
  const accent2 = p.bg[(KIND_INDEX[kind] + 5) % p.bg.length]
  const strong = variant === 'bold'
  const fillA = strong ? accent : PAL.bold.bg[(KIND_INDEX[kind] + 3) % 7]
  const fillB = strong ? accent2 : PAL.bold.bg[(KIND_INDEX[kind] + 5) % 7]
  const common = { stroke: p.line, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio={`xMidYMid ${fit}`} className={className} style={{ background: bg }} role="presentation" aria-hidden>
      <rect width="400" height="300" fill={bg} />
      {/* subtle grid shared by every scene */}
      {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="300" stroke={p.ink} strokeOpacity="0.06" />)}
      {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} stroke={p.ink} strokeOpacity="0.06" />)}
      {SCENES[kind]({ p, fillA, fillB, common })}
    </svg>
  )
}

interface SceneProps { p: typeof PAL.bold; fillA: string; fillB: string; common: Record<string, string | number> }

const SCENES: Record<ArtKind, (s: SceneProps) => React.ReactNode> = {
  jwt: ({ p, fillA, fillB, common }) => (
    <>
      {/* a token ticket in three parts, one being pried open */}
      <g transform="rotate(-8 200 150)">
        <rect x="70" y="105" width="85" height="80" rx="10" fill="#fb7185" {...common} />
        <rect x="160" y="105" width="85" height="80" rx="10" fill={fillA} {...common} />
        <rect x="250" y="105" width="85" height="80" rx="10" fill="#2dd4bf" {...common} />
        <circle cx="157" cy="145" r="4" fill={p.ink} /><circle cx="247" cy="145" r="4" fill={p.ink} />
        <path d="M180 130h45M180 145h30M180 160h40" {...common} />
      </g>
      {/* padlock */}
      <rect x="275" y="195" width="62" height="50" rx="8" fill={p.paper} {...common} />
      <path d="M287 195v-14a19 19 0 0 1 38 0v14" fill="none" {...common} />
      <circle cx="306" cy="218" r="6" fill={p.ink} />
      {/* crowbar */}
      <path d="M70 250 L150 190 l12 4" fill="none" stroke={p.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M70 250 L150 190 l12 4" fill="none" stroke={fillB} strokeWidth="4" strokeLinecap="round" />
      <path d="M110 70l10 18M135 60l2 20M160 72l-8 16" {...common} />
    </>
  ),
  nplusone: ({ p, fillA, common }) => (
    <>
      {/* one app firing many queries at a database */}
      <rect x="40" y="110" width="90" height="80" rx="12" fill={p.paper} {...common} />
      <path d="M58 135h54M58 150h40M58 165h48" {...common} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <path d={`M130 ${130 + (i % 3) * 20} C200 ${60 + i * 22}, 230 ${60 + i * 22}, 268 ${110 + i * 10}`} fill="none" stroke={p.ink} strokeWidth="2.5" strokeDasharray={i === 0 ? '' : '5 6'} />
          <circle cx={190 + (i % 3) * 14} cy={80 + i * 18} r="7" fill={i === 0 ? '#f5b70a' : '#fb7185'} stroke={p.ink} strokeWidth="2.5" />
        </g>
      ))}
      <ellipse cx="315" cy="105" rx="45" ry="16" fill={fillA} {...common} />
      <path d="M270 105v95c0 9 20 16 45 16s45-7 45-16v-95" fill={fillA} {...common} />
      <path d="M270 140c0 9 20 16 45 16s45-7 45-16M270 172c0 9 20 16 45 16s45-7 45-16" fill="none" {...common} />
      <text x="315" y="252" textAnchor="middle" fontFamily="var(--font-mono)" fontWeight="700" fontSize="22" fill={p.ink}>101×</text>
    </>
  ),
  transaction: ({ p, fillA, common }) => (
    <>
      {/* two accounts, a coin mid-transfer and a rollback arrow */}
      <rect x="40" y="120" width="105" height="90" rx="12" fill={p.paper} {...common} />
      <rect x="255" y="120" width="105" height="90" rx="12" fill={p.paper} {...common} />
      <text x="92" y="172" textAnchor="middle" fontWeight="700" fontSize="26" fill={p.ink}>A</text>
      <text x="307" y="172" textAnchor="middle" fontWeight="700" fontSize="26" fill={p.ink}>B</text>
      <circle cx="200" cy="120" r="24" fill="#f5b70a" {...common} />
      <text x="200" y="128" textAnchor="middle" fontWeight="800" fontSize="22" fill={p.ink}>₹</text>
      <path d="M150 150 C170 110, 175 110, 176 115" fill="none" {...common} />
      <path d="M300 230 C250 270, 150 270, 100 230" fill="none" stroke={fillA} strokeWidth="10" strokeLinecap="round" />
      <path d="M300 230 C250 270, 150 270, 100 230" fill="none" {...common} strokeDasharray="1 0" opacity="0.0" />
      <path d="M92 214 l8 18 l20 -4" fill="none" stroke={p.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M228 80l14-22M252 92l20-10" {...common} />
    </>
  ),
  cache: ({ p, fillA, fillB, common }) => (
    <>
      {/* fast lane to cache, slow lane to database */}
      <circle cx="70" cy="150" r="30" fill={p.paper} {...common} />
      <rect x="230" y="55" width="110" height="70" rx="12" fill={fillA} {...common} />
      <path d="M278 70 l-14 26 h18 l-10 24 l28 -34 h-18 l10 -16z" fill="#f5b70a" {...common} />
      <ellipse cx="285" cy="205" rx="45" ry="15" fill={fillB} {...common} />
      <path d="M240 205v40c0 8 20 15 45 15s45-7 45-15v-40" fill={fillB} {...common} />
      <path d="M100 140 C150 110, 180 95, 228 92" fill="none" stroke={p.ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M100 162 C150 200, 190 215, 238 222" fill="none" stroke={p.ink} strokeWidth="3" strokeDasharray="4 9" strokeLinecap="round" />
      <text x="160" y="96" fontFamily="var(--font-mono)" fontWeight="700" fontSize="16" fill={p.ink}>1ms</text>
      <text x="150" y="240" fontFamily="var(--font-mono)" fontWeight="700" fontSize="16" fill={p.ink}>45ms</text>
    </>
  ),
  threads: ({ p, fillA, fillB, common }) => (
    <>
      {/* worker lanes busy, queue full, one task bouncing off */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="150" y={45 + i * 50} width="200" height="36" rx="8" fill={i < 2 ? p.paper : 'none'} {...common} strokeDasharray={i < 2 ? '' : '6 6'} />
          {i < 2 && <rect x={160 + i * 30} y={52 + i * 50} width={110 - i * 20} height="22" rx="5" fill={i ? fillB : fillA} {...common} />}
        </g>
      ))}
      {[0, 1, 2].map((i) => <rect key={i} x={40 + i * 30} y="140" width="24" height="24" rx="4" fill={p.paper} {...common} />)}
      <rect x="70" y="205" width="26" height="26" rx="4" fill="#fb7185" {...common} transform="rotate(18 83 218)" />
      <path d="M100 196 q20 -22 40 -4" fill="none" {...common} />
      <path d="M60 250 l10 -10M80 256 l2 -14" {...common} />
    </>
  ),
  exceptions: ({ p, fillA, common }) => (
    <>
      {/* errors from many endpoints caught by one shield */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="40" y={40 + i * 58} width="96" height="36" rx="8" fill={p.paper} {...common} />
          <path d={`M136 ${58 + i * 58} C190 ${58 + i * 58}, 200 150, 236 150`} fill="none" stroke="#fb7185" strokeWidth="3" strokeDasharray="5 6" />
          <path d={`M${178 + (i % 2) * 8} ${60 + i * 50} l6 -10 l6 10 z`} fill="#f5b70a" {...common} />
        </g>
      ))}
      <path d="M290 80 l55 20 v45 c0 40 -25 65 -55 80 c-30 -15 -55 -40 -55 -80 v-45 z" fill={fillA} {...common} />
      <path d="M268 152 l16 16 l30 -34" fill="none" stroke={p.ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  request: ({ p, fillA, fillB, common }) => (
    <>
      {['C', 'S', 'C', 'D'].map((l, i) => (
        <g key={i}>
          <rect x={30 + i * 92} y="125" width="66" height="50" rx="10" fill={i === 3 ? fillA : p.paper} {...common} />
          <text x={63 + i * 92} y="157" textAnchor="middle" fontWeight="700" fontSize="20" fill={p.ink}>{l}</text>
          {i < 3 && <path d={`M${96 + i * 92} 150h26`} {...common} />}
        </g>
      ))}
      <circle cx="160" cy="150" r="8" fill={fillB} {...common} />
      <path d="M340 190 C300 260, 100 260, 63 190" fill="none" {...common} strokeDasharray="6 7" />
    </>
  ),
}
