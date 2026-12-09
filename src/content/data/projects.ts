export interface Project {
  slug: string
  title: string
  summary: string
  problem: string
  solution: string
  stack: string[]
  /** Main building blocks, in the order a request or data flows through them. */
  architecture: Array<{ name: string; role: string }>
  decisions: Array<{ decision: string; why: string }>
  challenges: Array<{ challenge: string; solution: string }>
  lessons: string[]
  links: { live?: string; repo?: string }
  image?: string
}

/**
 * Engineering case studies. Replace the [placeholders] with your own work.
 * Only include facts you can explain in an interview, and never confidential company systems or screenshots.
 */
export const projects: Project[] = [
  {
    slug: 'beyondthecode',
    title: 'BeyondTheCode',
    summary: 'This site: an engineering knowledge platform with interactive backend labs.',
    problem: 'Backend behaviour such as N+1 queries, transaction rollback rules and thread-pool growth is hard to understand from text alone, and hard to show in a portfolio.',
    solution: 'Visual lessons written in Markdown, paired with browser-based labs that model the documented rules of Spring, Hibernate and the JDK.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Vitest', 'Vercel'],
    architecture: [
      { name: 'Markdown content', role: 'Articles and case studies with frontmatter; embedded figures via fenced blocks.' },
      { name: 'Lab engines', role: 'Pure TypeScript modules that model framework rules, covered by unit tests.' },
      { name: 'React views', role: 'Render engine state as diagrams, controls and explanations.' },
      { name: 'Post-build step', role: 'Writes per-page meta HTML and a sitemap for link previews and SEO.' },
      { name: 'Vercel', role: 'Serves the static build on the free plan.' },
    ],
    decisions: [
      { decision: 'Separate engines from views', why: 'The technical claims are testable without a browser, and each view stays a thin rendering layer.' },
      { decision: 'No backend', why: 'Free hosting, nothing to secure or keep running, and the structure leaves room for a Spring Boot API later.' },
      { decision: 'Content as files', why: 'Publishing a post is one Markdown file and an image: no code changes and no CMS.' },
    ],
    challenges: [
      { challenge: 'Social previews for a single-page app', solution: 'A post-build script writes a static HTML page per article with its own Open Graph tags.' },
      { challenge: 'Keeping simulations honest', solution: 'Each lab is labelled as a browser simulation, and its engine is checked against known values, such as the reference token on jwt.io.' },
    ],
    lessons: ['Explaining a concept visually exposes the gaps in your own understanding.', 'Tests on the rules matter more than tests on the pixels.'],
    links: { live: '/', repo: 'https://github.com/rakeshrathan15/beyondthecode' },
  },
  {
    slug: 'project-two',
    title: '[Project name]',
    summary: '[One line: what it is and who it is for.]',
    problem: '[The problem or constraint you started with.]',
    solution: '[What you built, in two sentences.]',
    stack: ['Java', 'Spring Boot', 'PostgreSQL'],
    architecture: [{ name: '[Component]', role: '[What it is responsible for]' }],
    decisions: [{ decision: '[A design decision]', why: '[Why you chose it over the alternative]' }],
    challenges: [{ challenge: '[A hard problem you hit]', solution: '[How you solved it]' }],
    lessons: ['[What you would do differently next time]'],
    links: {},
  },
  {
    slug: 'project-three',
    title: '[Project name]',
    summary: '[One line: what it is and who it is for.]',
    problem: '[The problem or constraint you started with.]',
    solution: '[What you built, in two sentences.]',
    stack: ['Flutter', 'BLoC', 'Spring Boot'],
    architecture: [{ name: '[Component]', role: '[What it is responsible for]' }],
    decisions: [{ decision: '[A design decision]', why: '[Why you chose it]' }],
    challenges: [{ challenge: '[A hard problem you hit]', solution: '[How you solved it]' }],
    lessons: ['[A lesson learned]'],
    links: {},
  },
]

export const isPlaceholder = (p: Project) => p.title.trim().startsWith('[')
