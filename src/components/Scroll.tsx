import { useEffect, useRef, type ReactNode } from 'react'
import { ReactLenis, type LenisRef } from 'lenis/react'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/gsap'
import { live, useStore, type Scene } from '../store'

const SCENES: Scene[] = ['intro', 'about', 'services', 'archive', 'contact']

// Lenis smooth scroll driven by GSAP's ticker, plus the scene director:
// each <section data-scene> tells the 3D world which formation to show
// and how far through that chapter the reader is.
export default function Scroll({ children }: { children: ReactNode }) {
  const ref = useRef<LenisRef>(null)
  const ready = useStore((s) => s.ready)
  const focus = useStore((s) => s.focus)
  const lang = useStore((s) => s.lang)

  useEffect(() => {
    const tick = (time: number) => ref.current?.lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const lenis = ref.current?.lenis
    const onScroll = () => {
      ScrollTrigger.update()
      live.velocity = lenis?.velocity ?? 0
    }
    lenis?.on('scroll', onScroll)
    const onPointer = (e: PointerEvent) => {
      live.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      live.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer)
    // velocity decays when scrolling stops
    const decay = () => { live.velocity *= 0.9 }
    gsap.ticker.add(decay)
    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.remove(decay)
      lenis?.off('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  useEffect(() => {
    const lenis = ref.current?.lenis
    if (!lenis) return
    if (!ready || focus) lenis.stop()
    else lenis.start()
  }, [ready, focus])

  // scene director
  useEffect(() => {
    const triggers = SCENES.flatMap((name) => {
      const el = document.querySelector<HTMLElement>(`[data-scene="${name}"]`)
      if (!el) return []
      return [
        ScrollTrigger.create({
          trigger: el,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => self.isActive && useStore.getState().setScene(name),
        }),
        ScrollTrigger.create({
          trigger: el,
          start: name === 'intro' ? 'top top' : 'top bottom',
          end: name === 'intro' ? 'bottom bottom' : 'bottom top',
          onUpdate: (self) => (live.progress[name] = self.progress),
        }),
      ]
    })
    return () => triggers.forEach((t) => t.kill())
  }, [lang])

  return (
    <ReactLenis root ref={ref} options={{ autoRaf: false, lerp: reducedMotion() ? 1 : 0.085, smoothWheel: true, anchors: true }}>
      {children}
    </ReactLenis>
  )
}
