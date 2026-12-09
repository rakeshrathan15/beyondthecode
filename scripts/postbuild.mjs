/**
 * Runs after `vite build`.
 * 1. Writes dist/<route>/index.html for every article, case study, simulator and main page,
 *    each with its own <title>, description, canonical URL and Open Graph tags. Crawlers that do not run
 *    JavaScript (LinkedIn, X, Slack) then show proper link previews. The React app still boots normally.
 * 2. Writes sitemap.xml and robots.txt with absolute URLs.
 */
import fs from 'node:fs'
import path from 'node:path'
import { resolveSiteUrl } from './site-url.mjs'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const SITE = resolveSiteUrl()
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function frontmatter(file) {
  const raw = fs.readFileSync(file, 'utf8')
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? ''
  const data = {}
  let listKey = null
  for (const line of block.split(/\r?\n/)) {
    const item = /^\s*-\s+(.*)$/.exec(line)
    if (item && listKey) { data[listKey].push(item[1].trim()); continue }
    const m = /^([\w-]+):\s*(.*)$/.exec(line)
    if (!m) continue
    const v = m[2].trim().replace(/^(['"])(.*)\1$/, '$2')
    if (v === '') { data[m[1]] = []; listKey = m[1] } else { data[m[1]] = v; listKey = null }
  }
  return data
}

function readCollection(dir, base) {
  const full = path.join(root, dir)
  if (!fs.existsSync(full)) return []
  return fs.readdirSync(full).filter((f) => f.endsWith('.md')).map((f) => {
    const d = frontmatter(path.join(full, f))
    if (d.draft === 'true') return null
    const images = Array.isArray(d.images) ? d.images : []
    return { route: `${base}/${f.replace(/\.md$/, '')}`, title: d.title, description: d.summary, image: d.cover || images[0], type: 'article', date: d.date }
  }).filter(Boolean)
}

// Each registry entry lists id, question, level, title and summary on their own lines.
const registry = fs.readFileSync(path.join(root, 'src/features/playground/registry.ts'), 'utf8')
const simulatorIds = registry.split(/\n {2}\{\n/).slice(1).map((block) => {
  const field = (name) => new RegExp(`\\n\\s*${name}: '((?:[^'\\\\]|\\\\.)*)'`).exec('\n' + block)?.[1]
  const id = field('id')
  return id && { route: `/playground/${id}`, title: field('title'), description: field('question') ?? field('summary') }
}).filter(Boolean)

const projectPages = [...fs.readFileSync(path.join(root, 'src/content/data/projects.ts'), 'utf8')
  .matchAll(/slug: '([a-z0-9-]+)',\s*\n\s*title: '([^']+)',\s*\n\s*summary: '([^']+)'/g)]
  .filter(([, , title]) => !title.startsWith('['))
  .map(([, slug, title, summary]) => ({ route: `/projects/${slug}`, title, description: summary }))

const pages = [
  { route: '/', title: null, description: null },
  { route: '/articles', title: 'Articles', description: 'Visual explanations of Java, Spring Boot, databases and backend engineering.' },
  { route: '/playground', title: 'Engineering playground', description: 'Interactive simulators for Spring Boot, JPA, JWT, transactions, Redis caching and Java thread pools.' },
  { route: '/playground/quiz', title: 'Technical quizzes', description: 'Short quizzes on Spring Boot, JPA, Java concurrency, security and caching.' },
  { route: '/system-design', title: 'System design lab', description: 'System design case studies with requirements, estimates and trade-offs.' },
  { route: '/interview', title: 'Interview preparation', description: 'Java, Spring Boot, JPA, concurrency and system design interview questions with answers.' },
  { route: '/roadmaps', title: 'Developer roadmaps', description: 'Learning paths for Java backend development and system design.' },
  { route: '/projects', title: 'Projects', description: 'Selected projects: the problem, the approach and the outcome.' },
  { route: '/about', title: 'About', description: 'Skills, experience and how I work.' },
  { route: '/contact', title: 'Contact', description: 'Get in touch.' },
  ...simulatorIds,
  ...projectPages,
  ...readCollection('src/content/articles', '/articles'),
  ...readCollection('src/content/system-design', '/system-design'),
]

const defaultTitle = /<title>(.*?)<\/title>/.exec(template)[1]
const defaultDesc = /<meta name="description" content="(.*?)"/.exec(template)[1]

function render(page) {
  const title = page.title ? `${page.title} — BeyondTheCode` : defaultTitle
  const desc = page.description || defaultDesc
  const url = SITE + (page.route === '/' ? '/' : page.route)
  const image = new URL(page.image || '/og-default.png', SITE + '/').toString()
  return template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content=".*?"/, `<meta name="description" content="${esc(desc)}"`)
    .replace(/<meta property="og:type" content=".*?"/, `<meta property="og:type" content="${page.type || 'website'}"`)
    .replace(/<meta property="og:title" content=".*?"/, `<meta property="og:title" content="${esc(title)}"`)
    .replace(/<meta property="og:description" content=".*?"/, `<meta property="og:description" content="${esc(desc)}"`)
    .replace(/<meta property="og:image" content=".*?"/, `<meta property="og:image" content="${esc(image)}"`)
    .replace('</head>', `  <meta property="og:url" content="${esc(url)}" />\n    <link rel="canonical" href="${esc(url)}" />\n  </head>`)
}

for (const page of pages) {
  const dir = path.join(dist, page.route)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), render(page))
}

const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.route === '/' ? '/' : p.route}</loc><lastmod>${p.date || today}</lastmod></url>`).join('\n')}
</urlset>
`
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`postbuild: ${pages.length} pre-rendered meta pages, sitemap.xml and robots.txt for ${SITE}`)
