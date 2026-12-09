import { useEffect } from 'react'
import { site } from '@/content/site'

interface Meta {
  title?: string
  description?: string
  image?: string
  type?: 'website' | 'article'
  jsonLd?: Record<string, unknown>
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Keeps title, description, canonical, Open Graph and JSON-LD in sync with the current route. */
export function useDocumentMeta({ title, description, image, type = 'website', jsonLd }: Meta) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.author}`
    const desc = description ?? site.tagline
    const url = site.url.replace(/\/$/, '') + window.location.pathname

    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', url)
    if (image) setMeta('property', 'og:image', new URL(image, site.url).toString())

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url

    const ldId = 'btc-jsonld'
    document.getElementById(ldId)?.remove()
    if (jsonLd) {
      const script = document.createElement('script')
      script.id = ldId
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(jsonLd)
      document.head.appendChild(script)
    }
  }, [title, description, image, type, jsonLd])
}
