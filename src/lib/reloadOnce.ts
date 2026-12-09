const KEY = 'btc:stale-build-reload'
const WINDOW_MS = 10_000

/** True when an error means a page chunk from an older deploy could not be loaded. */
export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /dynamically imported module|Importing a module script failed|is not a valid JavaScript MIME type|Failed to fetch|error loading dynamically/i.test(message)
}

/**
 * Reloads the page to pick up the newest deploy, at most once every 10 seconds,
 * so a chunk that is genuinely broken cannot cause a reload loop.
 * Returns true when a reload was started.
 */
export function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < WINDOW_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    /* storage unavailable: still reload once */
  }
  window.location.reload()
  return true
}
