import { useEffect, useRef } from 'react'
import { gsap, isTouch } from '../lib/gsap'
import { live, useStore } from '../store'

// Soft ring that follows the pointer; over a photo it grows into a lens.
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const lang = useStore((s) => s.lang)

  useEffect(() => {
    if (isTouch() || !ring.current) return
    const el = ring.current
    const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e: PointerEvent) => { x(e.clientX); y(e.clientY) }
    const tick = () => {
      el.classList.toggle('is-photo', live.hovered >= 0)
      el.classList.toggle('is-drag', live.hovered < 0 && useStore.getState().scene === 'archive')
    }
    window.addEventListener('pointermove', move)
    gsap.ticker.add(tick)
    document.body.classList.add('has-cursor')
    return () => {
      window.removeEventListener('pointermove', move)
      gsap.ticker.remove(tick)
    }
  }, [])

  if (typeof window !== 'undefined' && isTouch()) return null
  return (
    <div className="cursor" ref={ring} aria-hidden>
      <span className="cursor__photo">{lang === 'he' ? 'פתיחה' : 'Open'}</span>
      <span className="cursor__drag">{lang === 'he' ? 'גררו' : 'Drag'}</span>
    </div>
  )
}
