import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { site } from '../data/photos'

// Page transition: an ivory panel with the gold logo sweeps up, the page changes, it sweeps away.
let el: HTMLDivElement | null = null

export const curtain = {
  cover: () =>
    new Promise<void>((resolve) => {
      if (!el) return resolve()
      gsap.set(el, { display: 'grid' })
      gsap.timeline({ onComplete: resolve })
        .fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.55, ease: 'power3.inOut' })
        .fromTo(el.querySelector('img'), { opacity: 0, scale: 0.85, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.45 }, 0.2)
    }),
  reveal: () => {
    if (!el) return
    gsap.timeline({ onComplete: () => { gsap.set(el, { display: 'none' }) } })
      .to(el.querySelector('img'), { opacity: 0, scale: 1.08, duration: 0.3, ease: 'power2.in' }, 0.1)
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'power3.inOut' }, 0.15)
  },
}

export default function Curtain() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    el = ref.current
    return () => { el = null }
  }, [])
  return (
    <div className="curtain" ref={ref} aria-hidden>
      <img src={site('logo-ring')} alt="" width={160} height={150} />
    </div>
  )
}
