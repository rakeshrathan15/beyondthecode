import { useState, type FormEvent } from 'react'
import { Check, Copy, Download, Mail, Send } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button, ButtonLink } from '@/components/ui/Button'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { site } from '@/content/site'

const field = 'mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-ink placeholder:text-muted focus:border-ink/40 focus:outline-none'

/** No backend: the form composes an email in the visitor's own mail app. */
export default function ContactPage() {
  useDocumentMeta({ title: 'Contact', description: `Get in touch with ${site.author}.` })
  const [copied, setCopied] = useState(false)

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const subject = encodeURIComponent(String(data.get('subject') || 'Hello from BeyondTheCode'))
    const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}`)
    window.location.href = `mailto:${site.links.email}?subject=${subject}&body=${body}`
  }

  async function copyEmail() {
    try { await navigator.clipboard.writeText(site.links.email); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* blocked */ }
  }

  const links = [
    { href: site.links.linkedin, label: 'LinkedIn', note: 'Technical posts and updates', Icon: LinkedInIcon },
    { href: site.links.github, label: 'GitHub', note: 'Code, including this site', Icon: GitHubIcon },
  ]

  return (
    <Container className="grid gap-14 pt-14 sm:pt-20 lg:grid-cols-[1fr_26rem]">
      <div>
        <h1 className="text-h1 font-semibold">Let's talk</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">Questions about an article, a role, or a system you are building. I read every message.</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ButtonLink to={`mailto:${site.links.email}`}><Mail className="size-4" /> {site.links.email}</ButtonLink>
          <Button variant="secondary" onClick={copyEmail} aria-live="polite">
            {copied ? <><Check className="size-4 text-commit" /> Copied</> : <><Copy className="size-4" /> Copy email</>}
          </Button>
        </div>

        <ul className="mt-10 divide-y divide-line border-y border-line">
          {links.map(({ href, label, note, Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 py-4 hover:text-ink">
                <Icon className="size-5" />
                <span className="flex-1"><span className="block font-medium">{label}</span><span className="text-sm text-muted">{note}</span></span>
              </a>
            </li>
          ))}
          <li>
            <a href={site.resumePath} download className="flex items-center gap-4 py-4">
              <Download className="size-5" />
              <span className="flex-1"><span className="block font-medium">Resume</span><span className="text-sm text-muted">PDF download</span></span>
            </a>
          </li>
        </ul>
      </div>

      <form onSubmit={onSubmit} className="h-fit rounded-xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-semibold">Write a message</h2>
        <p className="mt-1 text-sm text-muted">Sending opens your email app with this message filled in.</p>
        <label className="mt-5 block text-sm">Your name<input name="name" required autoComplete="name" className={field} /></label>
        <label className="mt-4 block text-sm">Subject<input name="subject" required className={field} placeholder="Backend role at…" /></label>
        <label className="mt-4 block text-sm">Message<textarea name="message" required rows={5} className={field} /></label>
        <Button type="submit" className="mt-5 w-full"><Send className="size-4" /> Open in email app</Button>
      </form>
    </Container>
  )
}
