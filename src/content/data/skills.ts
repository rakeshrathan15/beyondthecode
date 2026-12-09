export interface SkillGroup { name: string; skills: string[] }

/** Grouped by how a recruiter scans a stack. Only skills used in real work; no proficiency bars by design. */
export const skillGroups: SkillGroup[] = [
  { name: 'Languages', skills: ['Java 21', 'SQL', 'TypeScript', 'JavaScript'] },
  { name: 'Backend', skills: ['Spring Boot', 'Spring Security', 'JWT', 'Spring Data JPA', 'Hibernate', 'REST API design'] },
  { name: 'Frontend', skills: ['Angular', 'RxJS', 'HTML5', 'CSS3'] },
  { name: 'Data and caching', skills: ['PostgreSQL', 'Redis'] },
  { name: 'Testing', skills: ['JUnit', 'Mockito'] },
  { name: 'Build and delivery', skills: ['Maven', 'Docker', 'Jenkins', 'Git and GitHub'] },
  { name: 'Performance and monitoring', skills: ['JVM tuning (G1, Parallel GC)', 'Kibana', 'SLF4J and Logback'] },
]
