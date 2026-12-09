import { useEffect, useRef } from 'react'

/** Thin bar under the header showing how far through the lesson the reader is. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = document.getElementById(targetId)
      if (!el || !bar.current) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const progress = total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total))
      bar.current.style.transform = `scaleX(${progress})`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame) }
  }, [targetId])
  return (
    <div className="sticky top-16 z-30 h-0.5 bg-transparent" aria-hidden>
      <div ref={bar} className="h-full origin-left bg-signal" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}
