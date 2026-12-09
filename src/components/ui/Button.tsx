import { Link } from 'react-router-dom'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'inverse'
type Size = 'sm' | 'md'

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap'
const variants: Record<Variant, string> = {
  primary: 'bg-brand-btn text-white hover:brightness-110',
  secondary: 'border border-line bg-surface text-ink hover:border-concept/60',
  ghost: 'text-ink hover:bg-surface-2',
  /** For use on dark (ink) panels */
  accent: 'bg-signal text-[#172033] hover:brightness-105',
  inverse: 'text-bg hover:bg-bg/10',
}
const sizes: Record<Size, string> = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5 text-[0.95rem]' }

interface Common { variant?: Variant; size?: Size; className?: string; children: ReactNode }

export function buttonClasses({ variant = 'primary', size = 'md', className }: Omit<Common, 'children'>) {
  return cn(base, variants[variant], sizes[size], className)
}

export function Button({ variant, size, className, ...rest }: Common & ComponentPropsWithoutRef<'button'>) {
  return <button type="button" className={buttonClasses({ variant, size, className })} {...rest} />
}

/** Internal links use the router; external/file links render a plain anchor. */
export function ButtonLink({ to, variant, size, className, children, download, external }: Common & { to: string; download?: boolean; external?: boolean }) {
  const cls = buttonClasses({ variant, size, className })
  if (external || download || /^(https?:|mailto:)/.test(to)) {
    return (
      <a href={to} className={cls} download={download || undefined} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    )
  }
  return <Link to={to} className={cls}>{children}</Link>
}
