import { type RefObject } from 'react'
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from './gsap'

// Scroll reveals for a page. Mark elements in the markup:
//   data-reveal         fade + rise
//   data-reveal="img"   image unveils (clip) with a slow settle
//   .title              gold rule under the heading draws in
//   data-parallax="0.15" gentle parallax on images
export function useReveal(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      if (reducedMotion()) return
      const root = scope.current!
      const q = gsap.utils.selector(root)

      gsap.set(q('[data-reveal]:not([data-reveal="img"])'), { opacity: 0, y: 36 })
      ScrollTrigger.batch(q('[data-reveal]:not([data-reveal="img"])'), {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, overwrite: true }),
      })

      q('[data-reveal="img"]').forEach((el) => {
        const img = el.querySelector('img')
        gsap.fromTo(el, { clipPath: 'inset(12% 12% 12% 12%)', opacity: 0 }, {
          clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.4, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
        if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
      })

      q('.title').forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => el.classList.add('is-in') })
      })

      q('[data-parallax]').forEach((el) => {
        const k = Number((el as HTMLElement).dataset.parallax) || 0.12
        gsap.fromTo(el, { yPercent: -k * 100 }, {
          yPercent: k * 100, ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  )
}
