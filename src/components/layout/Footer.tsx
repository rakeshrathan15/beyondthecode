import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { site } from '@/content/site'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { NAV_ITEMS } from './nav'

export function Footer() {
  const social = [
    { href: site.links.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
    { href: site.links.github, label: 'GitHub', Icon: GitHubIcon },
    { href: `mailto:${site.links.email}`, label: 'Email', Icon: Mail },
  ]
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold">{site.tagline}</p>
          <p className="mt-2 text-muted">{site.author}, {site.title}</p>
          <div className="mt-6 flex gap-2">
            {social.map(({ href, label, Icon }) => (
              <a key={label} href={href} aria-label={label} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-muted hover:border-ink/40 hover:text-ink">
                <Icon className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[0.95rem]">
            {NAV_ITEMS.map((n) => (
              <li key={n.to}><Link to={n.to} className="text-muted hover:text-ink">{n.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-muted sm:px-8">
          © {new Date().getFullYear()} {site.author}. Built with React, TypeScript and Tailwind CSS.
        </p>
      </div>
    </footer>
  )
}
