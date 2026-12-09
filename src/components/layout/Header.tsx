import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, m } from 'framer-motion'
import { Download, Menu, Search, X } from 'lucide-react'
import { SearchDialog } from '@/components/search/SearchDialog'
import { cn } from '@/lib/cn'
import { site } from '@/content/site'
import { ButtonLink } from '@/components/ui/Button'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { NAV_ITEMS } from './nav'

const linkCls = ({ isActive }: { isActive: boolean }) =>
  cn('whitespace-nowrap rounded-md px-2 py-1.5 text-[0.93rem] transition-colors', isActive ? 'text-ink bg-surface-2' : 'text-muted hover:text-ink')

export function Header() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-bg">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV_ITEMS.filter((i) => i.primary).map((item) => (
              <li key={item.to}><NavLink to={item.to} className={linkCls}>{item.label}</NavLink></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search (Ctrl+K)"
            className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-muted hover:bg-surface-2 hover:text-ink lg:border lg:border-line lg:pr-2">
            <Search className="size-[18px]" />
            <span className="hidden text-sm lg:inline">Search</span>
            <kbd className="hidden rounded border border-line px-1 font-mono text-[0.7rem] lg:inline">⌘K</kbd>
          </button>
          <ThemeToggle />
          <span className="hidden sm:block">
            <ButtonLink to={site.resumePath} download variant="secondary" size="sm">
              <Download className="size-4" /> Resume
            </ButtonLink>
          </span>
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg hover:bg-surface-2 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
    </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Rendered outside <header>: its backdrop-filter would otherwise become the containing block of this fixed sheet. */}
      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-nav"
            aria-label="Primary"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-line bg-bg xl:hidden"
          >
            <ul className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
              {NAV_ITEMS.map((item) => (
                <li key={item.to} className="border-b border-line">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => cn('block py-4 font-display text-2xl font-semibold', isActive ? 'text-ink' : 'text-muted')}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li className="pt-6">
                <ButtonLink to={site.resumePath} download variant="primary" className="w-full">
                  <Download className="size-4" /> Download resume
                </ButtonLink>
              </li>
            </ul>
          </m.nav>
        )}
      </AnimatePresence>
    </>
  )
}
