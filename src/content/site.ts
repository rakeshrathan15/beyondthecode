/**
 * Single source of truth for personal details.
 * Replace every value marked PLACEHOLDER with your own before publishing.
 */
export const site = {
  name: 'BeyondTheCode',
  author: 'Rakesh Mekala',
  title: 'Java Full Stack Developer',
  tagline: 'Great engineering goes beyond writing code.',
  location: 'Hyderabad, India', // optional — hidden when empty
  url: import.meta.env.VITE_SITE_URL ?? 'https://your-project.vercel.app',
  resumePath: '/resume/Rakesh-Mekala-Resume.pdf',
  links: {
    email: 'mekalarakesh15@gmail.com',
    linkedin: 'https://www.linkedin.com/in/rakeshrathan',
    github: 'https://github.com/rakeshrathan15',
  },
} as const
