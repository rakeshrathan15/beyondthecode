/** Resolves the public site URL: explicit VITE_SITE_URL, else Vercel's production domain, else a placeholder. */
export function resolveSiteUrl(env = process.env) {
  const url = env.VITE_SITE_URL
    || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || 'https://your-project.vercel.app'
  return url.replace(/\/$/, '')
}
