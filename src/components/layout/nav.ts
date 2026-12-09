export interface NavItem { to: string; label: string; /** shown in the desktop bar; all items appear in the mobile sheet and footer */ primary: boolean }

/** One list drives the header, mobile sheet, footer and search, so they never drift apart. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/articles', label: 'Articles', primary: true },
  { to: '/playground', label: 'Playground', primary: true },
  { to: '/system-design', label: 'System design', primary: true },
  { to: '/interview', label: 'Interview', primary: true },
  { to: '/roadmaps', label: 'Roadmaps', primary: true },
  { to: '/projects', label: 'Projects', primary: true },
  { to: '/about', label: 'About', primary: true },
  { to: '/contact', label: 'Contact', primary: false },
]
