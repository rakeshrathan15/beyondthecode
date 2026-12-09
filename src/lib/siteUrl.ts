import { site } from '@/content/site'

/** Absolute URL for a route, used for sharing and canonical links. */
export const absoluteUrl = (path: string) => `${site.url.replace(/\/$/, '')}${path}`
