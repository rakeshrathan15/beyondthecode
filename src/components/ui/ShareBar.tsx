import { useState } from 'react'
import { Check, Link2, Share2 } from 'lucide-react'
import { LinkedInIcon, XIcon } from './BrandIcons'
import { Button } from './Button'

/** Share links use each network's public share URL — no SDKs, no tracking scripts. */
export function ShareBar({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false)
  const encoded = encodeURIComponent(url)
  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard blocked */ }
  }

  const linkCls = 'inline-flex size-9 items-center justify-center rounded-lg border border-line text-muted hover:border-ink/40 hover:text-ink'
  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 text-sm text-muted">Share</span>
      <a className={linkCls} href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">
        <LinkedInIcon className="size-4" />
      </a>
      <a className={linkCls} href={`https://twitter.com/intent/tweet?url=${encoded}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
        <XIcon className="size-4" />
      </a>
      <button type="button" className={linkCls} onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'}>
        {copied ? <Check className="size-4 text-commit" /> : <Link2 className="size-4" />}
      </button>
      {canNativeShare && (
        <span className="sm:hidden"><Button variant="ghost" size="sm" onClick={() => navigator.share({ title, url }).catch(() => undefined)} aria-label="Share using your device">
          <Share2 className="size-4" />
        </Button></span>
      )}
    </div>
  )
}
