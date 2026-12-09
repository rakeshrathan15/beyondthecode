import { Container } from './Container'

interface Props { title: string; intro?: string; children?: React.ReactNode }

/** Consistent page opening: one heading, one sentence, optional controls. */
export function PageHeader({ title, intro, children }: Props) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="hero-glow pointer-events-none absolute inset-0" />
      <Container className="relative pt-14 pb-10 sm:pt-20 sm:pb-12">
        <h1 className="max-w-3xl text-h1 font-semibold tracking-[-0.035em]">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </header>
  )
}
