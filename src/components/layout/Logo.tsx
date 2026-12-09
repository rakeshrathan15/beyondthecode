import { Link } from 'react-router-dom'
import { site } from '@/content/site'

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label={`${site.name} home`}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden>
        <rect width="64" height="64" rx="14" className="fill-ink" />
        <path d="M14 20h14M14 32h24M14 44h10" className="stroke-bg/60" strokeWidth="5" strokeLinecap="round" />
        <circle cx="48" cy="44" r="7" className="fill-signal" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight">{site.name}</span>
    </Link>
  )
}
