import { Download, Mail } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { site } from '@/content/site'
import { profile } from '@/content/data/profile'
import { skillGroups } from '@/content/data/skills'
import { experience } from '@/content/data/experience'

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="grid gap-6 border-t border-line py-14 md:grid-cols-[14rem_1fr]">
      <h2 id={`${id}-h`} className="font-display text-2xl font-semibold">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default function AboutPage() {
  useDocumentMeta({ title: 'About', description: `${site.author}, ${site.title}. Skills, experience and how I work.` })
  const initials = site.author.split(' ').map((p) => p[0]).join('')

  return (
    <Container>
      <header className="grid gap-8 pt-14 pb-14 sm:pt-20 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h1 className="text-h1 font-semibold">{site.author}</h1>
          <p className="mt-2 text-xl text-muted">{site.title}{site.location && `, ${site.location}`}</p>
          <p className="mt-6 max-w-2xl text-lg">{profile.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to={site.resumePath} download><Download className="size-4" /> Download resume</ButtonLink>
            <ButtonLink to="/contact" variant="secondary"><Mail className="size-4" /> Get in touch</ButtonLink>
          </div>
        </div>
        {/* Replace with <img src="/images/profile.jpg" …> once you add a photo */}
        <div aria-hidden className="hidden size-40 items-center justify-center rounded-2xl bg-ink font-display text-5xl font-semibold text-bg md:flex">
          {initials}
        </div>
      </header>

      <Section id="story" title="About me">
        <div className="max-w-2xl space-y-4">{profile.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
      </Section>

      <Section id="principles" title="How I work">
        <dl className="grid gap-6 sm:grid-cols-2">
          {profile.principles.map((p) => (
            <div key={p.title}>
              <dt className="font-medium">{p.title}</dt>
              <dd className="mt-1 text-muted">{p.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="skills" title="Technical skills">
        <dl className="divide-y divide-line">
          {skillGroups.map((g) => (
            <div key={g.name} className="grid gap-2 py-4 first:pt-0 sm:grid-cols-[11rem_1fr]">
              <dt className="text-muted">{g.name}</dt>
              <dd className="flex flex-wrap gap-2">{g.skills.map((s) => <Tag key={s} className="text-ink">{s}</Tag>)}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="experience" title="Experience">
        <ol className="space-y-10">
          {experience.map((e) => (
            <li key={`${e.company}-${e.period}`} className="relative border-l-2 border-line pl-6">
              <span aria-hidden className="absolute -left-[7px] top-2 size-3 rounded-full bg-signal" />
              <p className="text-sm text-muted">{e.period}{e.location && `, ${e.location}`}</p>
              <h3 className="mt-1 font-display text-xl font-semibold">{e.role}</h3>
              <p className="text-muted">{e.company}</p>
              <p className="mt-3 max-w-2xl">{e.summary}</p>
              <ul className="mt-3 max-w-2xl list-disc space-y-1 pl-5 marker:text-muted">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              <div className="mt-4 flex flex-wrap gap-2">{e.stack.map((s) => <Tag key={s}>{s}</Tag>)}</div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="education" title="Education">
        <ul className="space-y-4">
          {profile.education.map((e) => (
            <li key={e.title}><p className="font-medium">{e.title}</p><p className="text-muted">{e.place}, {e.period}</p></li>
          ))}
        </ul>
      </Section>

      <Section id="open-to" title="Get in touch about">
        <p className="max-w-2xl">{profile.openTo}</p>
      </Section>
    </Container>
  )
}
