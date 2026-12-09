# BeyondTheCode

> Great engineering goes beyond writing code.

The personal engineering knowledge platform of **Rakesh Mekala**, Java Full Stack Developer. It hosts visual technical articles, interactive Spring Boot and Java simulators, a system design lab, interview preparation, developer roadmaps and quizzes.

**Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide icons, Geist fonts, Markdown and Vitest. The site is fully static, with no backend, database or paid services, and is hosted on Vercel's free plan.

---

## 1. Run locally

Requirements: **Node.js 20.19+** (Node 22 LTS recommended) and Git.

```bash
npm install          # install dependencies
npm run dev          # http://localhost:5173 with hot reload
npm run lint         # ESLint
npm test             # Vitest: lab engines, search and content integrity
npm run build        # type-check, production build, SEO post-build step
npm run check        # lint + test + build: the same checks CI runs
npm run preview      # serve the production build at http://localhost:4173
```

---

## 2. Make it yours (do this before publishing)

| What | Where |
|---|---|
| Email, LinkedIn, GitHub, optional location | `src/content/site.ts` |
| About text, working principles, "Open to" | `src/content/data/profile.ts` |
| Skills (grouped, no fake proficiency bars) | `src/content/data/skills.ts` |
| Work experience | `src/content/data/experience.ts` |
| Projects (problem → approach → outcome) | `src/content/data/projects.ts` |
| Resume PDF | replace `public/resume/Rakesh-Mekala-Resume.pdf` (keep the name, or change `resumePath` in `site.ts`) |
| Profile photo (optional) | add `public/images/profile.jpg` and swap the initials block in `src/features/about/AboutPage.tsx` |

| Education | `education` in `src/content/data/profile.ts` |

Anything in `[square brackets]` is a placeholder. Placeholder projects are hidden from the home page automatically. Search the project for `[` and `PLACEHOLDER` to find them all. Only add facts you can discuss in an interview, and never name confidential clients or internal systems.

The five starter articles, three system design case studies, interview answers and quizzes are technically reviewed sample content. Read them, rewrite them in your own voice and delete anything you don't want published under your name.

---

## 3. Publishing content (no code changes)

### A new article or LinkedIn post

1. Put any images in `public/images/posts/`. **Use PNG or JPG** for the first image, because LinkedIn and X do not show SVG previews.
2. Create `src/content/articles/<url-slug>.md`:

```markdown
---
title: Your post title
summary: One or two sentences. Used on cards, search and link previews.
date: 2026-12-20
category: Spring Boot          # new categories appear in the filter automatically
tags: [spring, performance]
cover: /images/posts/my-cover.png      # optional thumbnail + share image
images:                                 # optional: LinkedIn carousel slides, shown as a slider
  - /images/posts/my-post-1.png
  - /images/posts/my-post-2.png
linkedin: https://www.linkedin.com/posts/...   # optional "Discuss on LinkedIn" link
playground: n-plus-one          # optional: links to a simulator id
featured: false
draft: false                    # true = visible in `npm run dev` only
---

Write the article in Markdown. Code blocks with ```java, ```sql, ```yaml,
```json, ```bash, ```xml, ```properties and ```typescript are highlighted.
Tables, lists and images work as usual. Internal links like [this](/playground/jwt) stay in the app.
```

Optional frontmatter: `difficulty: Beginner | Intermediate | Advanced`, `hero: n-plus-one` (an interactive figure shown above the lesson) and `related: [other-slug]`.

#### Lesson building blocks

Write a lesson in plain Markdown, then add any of these where they help:

````markdown
> **Analogy:** A librarian answering one question at a time…
> **Common mistake:** Switching to FetchType.EAGER…
> **Interview takeaway:** N+1 means…
> **Deep dive: Why does JOIN FETCH break pagination?**
> Collapsible detail for curious readers.

```figure
n-plus-one
```

```compare-java
// Before
List<Author> findAll();
=====
// After
@EntityGraph(attributePaths = "books")
List<Author> findAll();
```
````

Available figures are `n-plus-one`, `request-path`, `rollback-rules`, `pool-order` and `jwt-parts`, registered in `src/features/articles/figures/index.ts`. Every code block gets a copy button automatically.

The file name becomes the URL (`/articles/<url-slug>`). Search, category filters, the home page, the sitemap and share previews all update automatically.

### Other content

| Content | File |
|---|---|
| System design case study | `src/content/system-design/<slug>.md` (same frontmatter; `interactive: token-bucket` embeds the rate-limiter widget) |
| Interview questions | `src/content/data/interview.ts`: answers are Markdown; optional `kind` (Concept, Scenario, Code), `followUps` and `mistake` |
| Quizzes | `src/content/data/quizzes.ts` |
| Roadmaps | `src/content/data/roadmaps.ts`: six paths, with expandable `topics` per milestone |
| Architecture Explorer | `src/content/data/architecture.ts`: components, edges and request flows |
| Project case studies | `src/content/data/projects.ts`: problem, solution, architecture, decisions, challenges, lessons |

`npm test` checks quiz answer indexes and unique ids, so a typo fails before deployment.

### Adding a simulator

1. Create `src/features/playground/simulators/<id>/engine.ts` with pure logic only, and `engine.test.ts`.
2. Create `View.tsx` using the shared controls in `src/features/playground/components/SimControls.tsx`.
3. Build the view from the shared lab parts in `src/components/lab/`:
   - `Presets` for scenarios
   - `Stage` with `FlowDiagram` for the animated architecture
   - `Outcome` for "what happened and why"
   - `CodeBlock` for code panels
4. Register it in `src/features/playground/registry.ts` with a `question` and a `level`. It then appears in the playground, on the home page, in search and in the sitemap.

Interview questions whose `related` field is `/playground/<id>` are listed under the lab automatically.

---

## 4. Architecture

```
src/
  app/                router (lazy-loaded pages), async motion features
  components/
    layout/           Header, Footer, Logo, ThemeToggle, nav list (single source)
    ui/               Button, Badge, Tag, PageHeader, DetailHeader, FilterBar, ShareBar, ConceptArt…
    lab/              FlowDiagram, Stage, Presets, Outcome, CodeBlock, useStepRunner
    search/           Global search (Ctrl/⌘ + K), index loaded on first use
    markdown/         Lesson renderer: callouts, deep dives, figures, before/after, copy buttons
  content/
    site.ts           personal details
    articles/*.md     articles and LinkedIn posts
    system-design/*.md
    data/*.ts         profile, skills, experience, projects, interview, quizzes, roadmaps
  features/
    home/ about/ projects/ contact/ articles/ interview/ roadmaps/ quiz/ system-design/ not-found/
    playground/
      registry.ts     simulator metadata (open for extension)
      components/     shared simulator controls
      simulators/<id>/engine.ts + engine.test.ts + View.tsx
  hooks/              useTheme, useDocumentMeta (SEO), useFilters (URL-synced), useLocalStorage
  lib/                frontmatter parser, content loader, text helpers
scripts/postbuild.mjs per-page meta HTML, sitemap.xml, robots.txt
```

**Design decisions**
- **Engines are separated from views.** Each simulator's rules live in a framework-free TypeScript module covered by unit tests. The React view only renders the state, which keeps the technical claims verifiable.
- **Content is data.** One generic loader (`lib/content.ts`) serves both articles and case studies, and every list page uses the same `useFilters` hook. Filter state lives in the URL, so filtered views can be shared.
- **Performance.**
  - Every route is code-split.
  - Animation features load asynchronously through `LazyMotion`.
  - Fonts are self-hosted.
  - Markdown and highlighting load only on pages that need them.
- **SEO.**
  - `useDocumentMeta` sets the title, description, canonical URL, Open Graph tags and JSON-LD on each route.
  - `postbuild.mjs` writes a static HTML page per route with the correct meta tags, so non-JavaScript crawlers such as LinkedIn and X see real previews.
  - The build also writes `sitemap.xml` and `robots.txt`.
- **Accessibility.**
  - Semantic landmarks and a skip link.
  - Visible keyboard focus.
  - Radio groups and checkboxes with proper roles.
  - `aria-live` on simulator results.
  - `prefers-reduced-motion` is respected.
  - Colour contrast is tuned for both themes.

---

## 5. Push to GitHub

```bash
cd beyondthecode
git init
git add .
git commit -m "Initial commit: BeyondTheCode"
git branch -M main
```

Create an **empty** repository on GitHub named `beyondthecode`, without a README or .gitignore. Then run:

```bash
git remote add origin https://github.com/<your-username>/beyondthecode.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, `dist` and `.env` files. The repository contains no secrets.

---

## 6. Deploy on Vercel (free Hobby plan)

1. Sign in at **vercel.com** with your GitHub account.
2. **Add New… → Project**, then import the `beyondthecode` repository.
3. Vercel detects **Vite** automatically. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Optional but recommended: under **Environment Variables**, add `VITE_SITE_URL` = your final URL, e.g. `https://beyondthecode.vercel.app`. If you skip it, the build uses Vercel's production domain automatically.
5. Click **Deploy**. Every later `git push` to `main` redeploys, and pull requests get preview URLs.

`vercel.json` already handles:
- **SPA routing:** deep links such as `/playground/jwt` work on refresh. Pre-rendered pages are served first.
- **Long-term caching:** hashed assets are cached for a long time.

**Custom domain (optional):** go to Project → Settings → Domains, add the domain and follow the DNS instructions. Then update `VITE_SITE_URL` and redeploy.

**After deploying:**
- Check a link preview with LinkedIn's Post Inspector (linkedin.com/post-inspector).
- Submit `https://<your-domain>/sitemap.xml` in Google Search Console.

---

## 7. Quality checks

- **CI:** `.github/workflows/ci.yml` runs lint, tests and the build on every push and pull request to `main`.
- `npm run lint`: ESLint with TypeScript and React Hooks rules. TypeScript is pinned to 6.0 because typescript-eslint does not support 7.x yet.
- `npm test`: 53 Vitest tests. They cover every lab engine (including the 401/403 decisions), global search, the frontmatter parser and content integrity (quiz answers, unique ids, architecture edges). The JWT engine is checked against the well-known jwt.io reference token.
- `npm run build`: strict TypeScript, then a production build.
- Every route was checked in a headless browser at 390 px, 820 px and 1440 px in light and dark mode. The checks looked for horizontal overflow, console errors and a missing `<h1>`.
- 35 end-to-end browser checks exercised:
  - every lab scenario (for example: tampered token → 401, wrong role → 403, checked exception → ₹200 vanishes, unbounded queue → pool stays at core size)
  - global search
  - copy code
  - interview and roadmap progress
  - the Architecture Explorer flows
  - the mobile menu

---

## 8. Design language

- **Dark by default**, with a polished light theme. A visitor's choice in the theme toggle is remembered.
- **Type:** Geist for text and headings, Geist Mono for code and technical labels.
- **Colour roles** (tokens in `src/styles/index.css`):
  - violet: brand and interactive elements
  - amber: in-flight or attention
  - teal: success
  - rose: error
- **Illustrations:** original SVG scenes in `src/components/illustrations/`. `kinds.ts` maps labs, lessons and categories to a scene, so a concept looks the same everywhere. To add a scene, add a key to `ArtKind` and draw it in `Illustration.tsx`.
- **Lab titles** lead with a question (`hook` in the registry), with the concept name shown beside it.
