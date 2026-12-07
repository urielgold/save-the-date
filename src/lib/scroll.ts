import Lenis from 'lenis'
import { gsap, ScrollTrigger, reducedMotion } from './gsap'

// Gentle smooth scrolling (normal page length — no scroll-jacking), synced with ScrollTrigger.
let lenis: Lenis | null = null

export const scroll = {
  init() {
    if (lenis || reducedMotion()) return
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis?.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  },
  to(target: number | HTMLElement, opts: { offset?: number; immediate?: boolean; duration?: number } = {}) {
    if (lenis) lenis.scrollTo(target, opts)
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: opts.immediate ? 'auto' : 'smooth' })
    else window.scrollTo({ top: target.getBoundingClientRect().top + scrollY + (opts.offset ?? 0), behavior: opts.immediate ? 'auto' : 'smooth' })
  },
  stop: () => lenis?.stop(),
  start: () => lenis?.start(),
  get velocity() {
    return lenis?.velocity ?? 0
  },
}
