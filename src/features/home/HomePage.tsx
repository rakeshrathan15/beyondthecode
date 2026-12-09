import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BookOpen, Download, FlaskConical, Mail } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { ConceptArt } from '@/components/ui/ConceptArt'
import { DifficultyBadge } from '@/components/ui/Badge'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/BrandIcons'
import { artFor } from '@/components/illustrations/kinds'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/lib/cn'
import { site } from '@/content/site'
import { isPlaceholder, projects } from '@/content/data/projects'
import { articles } from '@/features/articles/articles'
import { SIMULATORS } from '@/features/playground/registry'
import { caseStudies } from '@/features/system-design/caseStudies'
import { interviewQuestions } from '@/content/data/interview'
import { roadmaps } from '@/content/data/roadmaps'
import { RequestGraph } from './RequestGraph'
import { LabMini } from './LabMini'

const HEADLINE = ['Software engineering.', 'Beyond the theory.']

export default function HomePage() {
  useDocumentMeta({ description: `${site.author}, ${site.title}. See how software works: interactive labs and visual lessons for Java and Spring Boot.` })

  // The request lifecycle is the hero, so the bento shows the other six labs.
  const BENTO_ORDER = ['jwt', 'n-plus-one', 'transactions', 'redis-cache', 'thread-pool', 'exception-handling']
  const labs = BENTO_ORDER.map((id) => SIMULATORS.find((s) => s.id === id)).filter((s): s is (typeof SIMULATORS)[number] => !!s)
  const lead = articles.find((a) => a.featured) ?? articles[0]
  const side = articles.filter((a) => a !== lead).slice(0, 3)
  const realProjects = projects.filter((p) => !isPlaceholder(p))
  const counts = [
    [SIMULATORS.length, 'interactive labs', '/playground'],
    [articles.length, 'visual lessons', '/articles'],
    [interviewQuestions.length, 'interview questions', '/interview'],
    [roadmaps.length, 'learning roadmaps', '/roadmaps'],
  ] as const

  return (
    <>
      {/* Hero: the experiment is the first thing you see */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="hero-glow pointer-events-none absolute inset-0" />
        <Container className="relative grid grid-cols-1 items-center gap-12 pt-12 pb-20 sm:pt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:pt-24 [&>*]:min-w-0">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-concept/40 bg-concept/10 px-3 py-1 text-sm text-ink/90">
              <span className="size-1.5 rounded-full bg-commit" aria-hidden /> An interactive software engineering lab
            </span>
            <h1 className="mt-6 text-display font-semibold tracking-[-0.04em]">
              {HEADLINE[0]}<br /><span className="text-muted">{HEADLINE[1]}</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-ink/80 sm:text-xl">
              See how software works. Break things. Experiment. Understand the engineering behind every line of code.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/playground"><FlaskConical className="size-4" /> Explore the playground</ButtonLink>
              <ButtonLink to="/articles" variant="secondary"><BookOpen className="size-4" /> Read the lessons</ButtonLink>
            </div>
            <p className="mt-10 font-mono text-sm text-muted" aria-label="Visualize, experiment, understand">
              <span className="text-concept">visualize()</span> → <span className="text-signal-ink">experiment()</span> → <span className="text-commit">understand()</span>
            </p>
          </div>

          <figure className="rounded-2xl border border-line bg-surface p-1.5 shadow-[0_40px_120px_-50px_var(--c-concept)]">
            <figcaption className="flex items-center justify-between px-4 py-2.5 font-mono text-xs text-muted">
              <span className="truncate">experiment / what-happens-when-you-hit-an-api</span>
              <span className="flex shrink-0 items-center gap-1.5"><span className="size-1.5 animate-pulse rounded-full bg-commit" /> live</span>
            </figcaption>
            <div className="rounded-xl border border-line bg-bg p-4 sm:p-6">
              <RequestGraph />
            </div>
          </figure>
        </Container>
      </section>

      {/* Labs bento */}
      <Container className="pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(1.9rem,3.5vw,2.8rem)] font-semibold tracking-[-0.035em]">Learn by breaking things.</h2>
          <Link to="/playground" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">All {SIMULATORS.length} labs <ArrowRight className="size-4" /></Link>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-6">
          {labs.map((s, i) => (
            <li key={s.id} className={cn(i === 0 ? 'md:col-span-3 md:row-span-2' : i < 3 ? 'md:col-span-3' : 'md:col-span-2')}>
              <Link to={`/playground/${s.id}`} className="group flex h-full flex-col justify-between gap-8 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-concept/60">
                <div>
                  <span className="font-mono text-xs text-concept">{s.title}</span>
                  <h3 className={cn('mt-2 font-semibold tracking-tight', i === 0 ? 'text-3xl' : 'text-xl')}>{s.hook}</h3>
                </div>
                {i === 0 && <ConceptArt kind="jwt" className="aspect-[16/9] w-full rounded-xl" />}
                <LabMini id={s.id} />
                {i === 0 && <p className="max-w-md text-muted">Edit the payload, forge a signature, wait out the expiry, call an admin endpoint as a user. Watch Spring Security answer 401 or 403.</p>}
                <span className="inline-flex items-center gap-1.5 text-sm text-muted group-hover:text-ink">Run the experiment <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* Real numbers only */}
      <section className="border-y border-line">
        <Container>
          <dl className="grid grid-cols-2 md:grid-cols-4">
            {counts.map(([n, label, to], i) => (
              <div key={label} className={cn('border-line py-8', i % 2 === 1 && 'border-l pl-6', i >= 2 && 'max-md:border-t md:border-l md:pl-6')}>
                <dt className="sr-only">{label}</dt>
                <dd><Link to={to} className="group block"><span className="font-mono text-4xl font-semibold">{n}</span><span className="mt-1 block text-sm text-muted group-hover:text-ink">{label}</span></Link></dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Lessons: editorial lead + side stories with original illustrations */}
      <Container className="py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(1.9rem,3.5vw,2.8rem)] font-semibold tracking-[-0.035em]">Lessons that start with a picture.</h2>
          <Link to="/articles" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">All {articles.length} lessons <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <Link to={`/articles/${lead.slug}`} className="group block">
            <ConceptArt kind={artFor(lead)} className="aspect-[16/10] w-full rounded-2xl" />
            <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted"><span className="text-concept">Lead lesson</span>{lead.category}<DifficultyBadge level={lead.difficulty} /></p>
            <h3 className="mt-2 text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.03em] group-hover:underline group-hover:decoration-concept group-hover:decoration-2 group-hover:underline-offset-[6px]">{lead.title}</h3>
            <p className="mt-3 max-w-2xl text-lg text-muted">{lead.summary}</p>
          </Link>
          <ul className="divide-y divide-line">
            {side.map((a) => (
              <li key={a.slug} className="py-6 first:pt-0">
                <Link to={`/articles/${a.slug}`} className="group grid grid-cols-[7rem_1fr] gap-5">
                  <ConceptArt kind={artFor(a)} fit="meet" className="aspect-square w-full" />
                  <span>
                    <span className="text-sm text-concept">{a.category}</span>
                    <span className="mt-1 block text-xl font-semibold leading-snug tracking-tight group-hover:underline group-hover:decoration-concept group-hover:decoration-2 group-hover:underline-offset-4">{a.title}</span>
                    <span className="mt-2 block text-sm text-muted">{a.minutes} min read</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* Prepare */}
      <Container className="pb-24">
        <h2 className="text-[clamp(1.9rem,3.5vw,2.8rem)] font-semibold tracking-[-0.035em]">Prepare for the interview, and the job after it.</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/interview', title: 'Interview preparation', meta: `${interviewQuestions.length} questions with follow-ups and common mistakes` },
            { to: '/system-design', title: 'System design lab', meta: `Architecture explorer and ${caseStudies.length} case studies` },
            { to: '/roadmaps', title: 'Developer roadmaps', meta: `${roadmaps.length} learning paths with progress tracking` },
            { to: '/playground/quiz', title: 'Technical quizzes', meta: 'Five questions each, every answer explained' },
          ].map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-line p-6 hover:border-concept/60 hover:bg-surface">
                <span>
                  <span className="block text-lg font-semibold tracking-tight">{l.title}</span>
                  <span className="mt-1 block text-sm text-muted">{l.meta}</span>
                </span>
                <ArrowUpRight className="size-5 text-muted group-hover:text-concept" />
              </Link>
            </li>
          ))}
        </ul>
        {realProjects.length > 0 && (
          <p className="mt-8 text-muted">
            Building things too: <Link to={`/projects/${realProjects[0].slug}`} className="text-ink underline decoration-concept decoration-2 underline-offset-4">{realProjects[0].title}</Link>, {realProjects[0].summary.charAt(0).toLowerCase() + realProjects[0].summary.slice(1)}
          </p>
        )}
      </Container>

      {/* Author */}
      <Container>
        <section aria-labelledby="author-h" className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 md:flex-row md:items-center">
          <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-btn text-xl font-semibold text-white">RM</span>
          <div className="flex-1">
            <h2 id="author-h" className="text-xl font-semibold tracking-tight">Built by {site.author}</h2>
            <p className="text-muted">{site.title}. {site.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink to={site.links.github} external variant="secondary" size="sm"><GitHubIcon className="size-4" /> GitHub</ButtonLink>
            <ButtonLink to={site.links.linkedin} external variant="secondary" size="sm"><LinkedInIcon className="size-4" /> LinkedIn</ButtonLink>
            <ButtonLink to={site.resumePath} download variant="secondary" size="sm"><Download className="size-4" /> Resume</ButtonLink>
            <ButtonLink to="/about" variant="ghost" size="sm"><Mail className="size-4" /> About me</ButtonLink>
          </div>
        </section>
      </Container>
    </>
  )
}
