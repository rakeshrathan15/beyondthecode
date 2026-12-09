import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Container } from './Container'
import { ShareBar } from './ShareBar'

interface Props {
  back: { to: string; label: string }
  title: string
  summary?: string
  meta?: ReactNode
  badges?: ReactNode
  share: { title: string; url: string }
  /** Aligns the header with a two-column body (content + sidebar). */
  withSidebar?: boolean
  children?: ReactNode
}

/** Shared opening for articles, case studies and labs, so every detail page reads the same way. */
export function DetailHeader({ back, title, summary, meta, badges, share, withSidebar, children }: Props) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="hero-glow pointer-events-none absolute inset-0" />
      <Container className={withSidebar ? 'relative grid pt-10 pb-10 sm:pt-14 lg:grid-cols-[minmax(0,48rem)_14rem] lg:justify-center lg:gap-12' : 'relative pt-10 pb-10 sm:pt-14'}>
        <div className="min-w-0">
          <Link to={back.to} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> {back.label}
          </Link>
          {badges && <div className="mt-6 flex flex-wrap items-center gap-2">{badges}</div>}
          <h1 className="mt-4 max-w-4xl text-h1 font-semibold">{title}</h1>
          {summary && <p className="mt-4 max-w-2xl text-lg text-muted sm:text-xl">{summary}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-muted">{meta}</div>
            <ShareBar title={share.title} url={share.url} />
          </div>
          {children}
        </div>
      </Container>
    </header>
  )
}
