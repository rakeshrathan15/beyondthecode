export interface Experience {
  role: string
  company: string
  period: string
  location?: string
  summary: string
  highlights: string[]
  stack: string[]
}

/**
 * Your work history, newest first.
 * Only add facts you can stand behind in an interview. Never include confidential client or system names.
 */
export const experience: Experience[] = [
  {
    role: 'Java Full Stack Developer (Software Engineer)',
    company: 'Neoteric Technologies Pvt Ltd',
    period: 'Apr 2025 – Present',
    location: 'Hyderabad',
    summary: 'I build Spring Boot REST APIs and Angular front ends for business web applications, working in an Agile team.',
    highlights: [
      'Design REST APIs with a Controller–Service–Repository layered architecture, DTOs, request validation and centralized exception handling.',
      'Secure APIs with Spring Security and JWT, and write unit tests with JUnit and Mockito.',
      'Added Redis caching for frequently accessed data and fixed JPA/Hibernate N+1 query issues with fetch strategies.',
      'Build Angular modules, reusable components and services, role-based UI access with custom directives, and ngx-echarts dashboards.',
      'Tune JVM garbage collection (G1, Parallel GC) and investigate issues with Kibana and SLF4J/Logback logs.',
    ],
    stack: ['Java 21', 'Spring Boot', 'Angular', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker'],
  },
]
