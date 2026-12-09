/**
 * About-page copy. Written in first person; edit freely.
 * Anything in [brackets] is a placeholder for details you have not added yet.
 */
export const profile = {
  intro:
    'I build backend systems with Java and Spring Boot, and the apps that sit on top of them. I care about what happens after the code compiles: how a request moves through the stack, what the database actually runs, and how the system behaves under load.',
  paragraphs: [
    'This site is where I explain those things. Each article starts from a real engineering question, and the playground lets you poke at the answer instead of taking my word for it.',
    'At work I build Spring Boot REST APIs and Angular front ends for business web applications, from secure APIs and caching to dashboards and role-based screens.',
  ],
  principles: [
    { title: 'Readable over clever', text: 'Code is read far more often than it is written. Small classes, clear names, one responsibility each.' },
    { title: 'Measure before tuning', text: 'Query counts, latency percentiles and thread dumps beat intuition when something is slow.' },
    { title: 'Design for failure', text: 'Timeouts, retries, idempotency and clear error responses are part of the feature, not an afterthought.' },
    { title: 'Leave it easier to change', text: 'Layered architecture, DTOs at the edges and dependency injection so the next change is cheaper.' },
  ],
  /** Add your degrees or courses. Remove the placeholder entry if you prefer not to show education. */
  education: [
    { title: 'B.Tech, Electrical and Electronics Engineering', place: 'Anurag Group of Institutions, Hyderabad', period: '2017 – 2021' },
  ],
  openTo: 'Java Full Stack and Spring Boot developer roles in Hyderabad, Bengaluru, Pune or remote, and conversations about backend engineering.',
}
