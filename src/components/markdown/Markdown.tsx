import { Children, isValidElement, Suspense, useState, type ReactElement, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypeHighlight from 'rehype-highlight'
import hljs from 'highlight.js/lib/core'
import java from 'highlight.js/lib/languages/java'
import typescript from 'highlight.js/lib/languages/typescript'
import sql from 'highlight.js/lib/languages/sql'
import yaml from 'highlight.js/lib/languages/yaml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import xml from 'highlight.js/lib/languages/xml'
import properties from 'highlight.js/lib/languages/properties'
import { Link } from 'react-router-dom'
import { AlertTriangle, Check, ChevronRight, Copy, GraduationCap, Lightbulb, MessageSquareQuote } from 'lucide-react'
import { cn } from '@/lib/cn'
import { FIGURES } from '@/features/articles/figures'

/** Only the languages this site writes about are bundled, keeping lesson pages light. */
const languages = { java, typescript, ts: typescript, sql, yaml, json, bash, shell: bash, xml, properties }
Object.entries(languages).forEach(([name, lang]) => hljs.registerLanguage(name, lang))

/** Fenced-block "languages" handled by custom components instead of the highlighter. */
const CUSTOM_BLOCKS = ['figure', 'compare-java', 'compare-sql', 'compare-properties', 'text']

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement(node)) return textOf((node as ReactElement<{ children?: ReactNode }>).props.children)
  return ''
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button type="button" aria-label={copied ? 'Copied' : 'Copy code'}
      onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* blocked */ } }}
      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 font-sans text-xs text-[#c9d2e1] opacity-0 transition-opacity hover:bg-white/20 focus-visible:opacity-100 group-hover:opacity-100">
      {copied ? <><Check className="size-3.5" /> Copied</> : <><Copy className="size-3.5" /> Copy</>}
    </button>
  )
}

function CodeBlock({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <div className="group relative my-6">
      {lang && <span className="absolute left-4 top-2.5 font-sans text-xs text-[#8b97ad]">{lang}</span>}
      <pre className={cn('overflow-x-auto p-5', lang && 'pt-9')}>{children}</pre>
      <CopyButton text={textOf(children)} />
    </div>
  )
}

/** ```compare-java   before … \n=====\n after …``` renders a side-by-side before/after. */
function Compare({ source, lang }: { source: string; lang: string }) {
  const [before, after] = source.split(/\n={3,}\n/)
  const block = (title: string, code: string, tone: 'rollback' | 'commit') => (
    <div className="min-w-0">
      <p className={cn('mb-2 flex items-center gap-2 text-sm font-medium', tone === 'commit' ? 'text-commit' : 'text-rollback')}>
        <span className={cn('size-2 rounded-full', tone === 'commit' ? 'bg-commit' : 'bg-rollback')} aria-hidden />{title}
      </p>
      <div className="group relative">
        <pre className={cn('m-0 overflow-x-auto rounded-xl border-l-4 bg-code-bg p-4 text-[0.85rem] leading-relaxed text-code-ink', tone === 'commit' ? 'border-l-commit' : 'border-l-rollback')}>
          <code className="hljs" dangerouslySetInnerHTML={{ __html: hljs.highlight(code.trim(), { language: lang }).value }} />
        </pre>
        <CopyButton text={code.trim()} />
      </div>
    </div>
  )
  return (
    <div className="not-prose my-8 grid gap-4">
      {block('Before', before ?? '', 'rollback')}
      {block('After', after ?? '', 'commit')}
    </div>
  )
}

const CALLOUTS: Array<{ match: RegExp; label: string; Icon: typeof Lightbulb; cls: string }> = [
  { match: /^analogy/i, label: 'Analogy', Icon: Lightbulb, cls: 'border-concept/40 bg-concept/[0.06] [--accent:var(--c-concept)]' },
  { match: /^common mistake/i, label: 'Common mistake', Icon: AlertTriangle, cls: 'border-rollback/40 bg-rollback/[0.06] [--accent:var(--c-rollback)]' },
  { match: /^interview takeaway/i, label: 'Interview takeaway', Icon: GraduationCap, cls: 'border-commit/40 bg-commit/[0.06] [--accent:var(--c-commit)]' },
  { match: /^note/i, label: 'Note', Icon: MessageSquareQuote, cls: 'border-line bg-surface [--accent:var(--c-muted)]' },
]

/**
 * Blockquotes double as lesson callouts:
 *   > **Analogy:** …   > **Common mistake:** …   > **Interview takeaway:** …
 *   > **Deep dive: Title** … (collapsible)
 */
function Blockquote({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement)
  const first = items[0] as ReactElement<{ children?: ReactNode }> | undefined
  const firstKids = first ? Children.toArray(first.props.children) : []
  const label = isValidElement(firstKids[0]) && (firstKids[0] as ReactElement).type === 'strong' ? textOf(firstKids[0]).trim() : ''

  if (/^deep dive/i.test(label)) {
    const title = label.replace(/^deep dive:?\s*/i, '') || 'Deep dive'
    const rest = [<p key="lead">{firstKids.slice(1)}</p>, ...items.slice(1)]
    return (
      <details className="not-prose group my-8 rounded-xl border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
          <span className="text-sm text-muted">Deep dive</span> {title}
        </summary>
        <div className="prose prose-btc max-w-none border-t border-line px-5 pb-2 [&>p:first-child]:mt-4">{rest}</div>
      </details>
    )
  }

  const callout = CALLOUTS.find((c) => c.match.test(label))
  if (callout) {
    const { Icon } = callout
    const body = [<p key="lead">{firstKids.slice(1)}</p>, ...items.slice(1)]
    return (
      <aside className={cn('not-prose my-8 rounded-xl border p-5', callout.cls)}>
        <p className="flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"><Icon className="size-4" aria-hidden /> {callout.label}</p>
        <div className="prose prose-btc mt-2 max-w-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{body}</div>
      </aside>
    )
  }
  return <blockquote>{children}</blockquote>
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-btc max-w-none prose-headings:font-display prose-headings:font-semibold prose-h2:mt-14 prose-h2:text-[1.75rem] prose-h3:mt-10">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { languages, detect: false, plainText: CUSTOM_BLOCKS }]]}
        components={{
          a: ({ href = '', children: c }) =>
            href.startsWith('/') ? <Link to={href}>{c}</Link> : <a href={href} target="_blank" rel="noopener noreferrer">{c}</a>,
          img: ({ src, alt }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" decoding="async" />,
          blockquote: Blockquote,
          pre: ({ children: c }) => {
            const code = Children.toArray(c)[0] as ReactElement<{ className?: string; children?: ReactNode }> | undefined
            const lang = /language-([\w-]+)/.exec(code?.props.className ?? '')?.[1]
            const raw = textOf(code?.props.children)
            if (lang === 'figure') {
              const Figure = FIGURES[raw.trim()]
              return Figure
                ? <Suspense fallback={<div className="my-10 h-48 rounded-2xl border border-line" />}><Figure /></Suspense>
                : <p className="text-rollback">Unknown figure “{raw.trim()}”.</p>
            }
            if (lang?.startsWith('compare-')) return <Compare source={raw} lang={lang.replace('compare-', '')} />
            return <CodeBlock lang={lang && lang !== 'text' ? lang : undefined}>{c}</CodeBlock>
          },
          table: ({ children: c }) => <div className="overflow-x-auto"><table>{c}</table></div>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
