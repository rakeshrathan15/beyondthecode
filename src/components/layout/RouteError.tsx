import { useEffect, useState } from 'react'
import { Link, useRouteError } from 'react-router-dom'
import { isStaleChunkError, reloadOnce } from '@/lib/reloadOnce'

/** Shown when a page fails to render or load. A page from an older deploy reloads itself once. */
export function RouteError() {
  const error = useRouteError()
  const stale = isStaleChunkError(error)
  const [reloading, setReloading] = useState(false)

  useEffect(() => {
    if (stale) setReloading(reloadOnce())
  }, [stale])

  return (
    <div className="mx-auto max-w-xl px-5 pt-28 text-center sm:px-8" role="alert">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        {stale ? 'A new version of this site is available' : 'Something went wrong'}
      </h1>
      <p className="mt-4 text-muted">
        {reloading
          ? 'Loading the latest version…'
          : stale
            ? 'Refresh the page to load the latest version.'
            : 'This page could not be shown. Try again, or go back to the home page.'}
      </p>
      {!reloading && (
        <div className="mt-8 flex justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-line px-4 py-2 font-medium hover:bg-ink/5">
            Refresh
          </button>
          <Link to="/" className="rounded-lg border border-line px-4 py-2 font-medium hover:bg-ink/5">
            Home
          </Link>
        </div>
      )}
    </div>
  )
}
