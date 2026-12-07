import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { scroll } from '../lib/scroll'
import { useStore } from '../lib/store'
import { full, thumb } from '../data/photos'
import { Chevron } from './Icons'

// Full-screen viewer: opens from the clicked photo (FLIP), swipe / drag / arrows / keyboard,
// click to zoom, slideshow, thumbnail strip, neighbours preloaded.
export default function Lightbox() {
  const lb = useStore((s) => s.lightbox)
  const close = useStore((s) => s.close)
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const drag = useRef({ down: false, x: 0, dx: 0, t: 0 })

  const n = lb?.list.length ?? 0

  useEffect(() => {
    if (!lb) return
    setI(lb.index); setZoom(false); setPlaying(false)
    scroll.stop()
    return () => scroll.start()
  }, [lb])

  // open: grow from the thumbnail's rectangle
  useLayoutEffect(() => {
    if (!lb || !root.current) return
    gsap.fromTo(root.current.querySelector('.lb__bg'), { opacity: 0 }, { opacity: 1, duration: 0.5 })
    gsap.fromTo(root.current.querySelectorAll('.lb__chrome'), { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.35 })
    const el = img.current!
    const play = () => {
      const to = el.getBoundingClientRect()
      const f = lb.from
      if (f && to.width) {
        gsap.fromTo(el,
          { x: f.left + f.width / 2 - (to.left + to.width / 2), y: f.top + f.height / 2 - (to.top + to.height / 2), scale: f.width / to.width },
          { x: 0, y: 0, scale: 1, duration: 0.85, ease: 'expo.out' })
      } else gsap.fromTo(el, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6 })
    }
    if (el.complete) play()
    else el.addEventListener('load', play, { once: true })
  }, [lb])

  const go = useCallback((d: number) => {
    if (!n) return
    setZoom(false)
    const el = img.current
    gsap.to(el, {
      x: -80 * d, opacity: 0, duration: 0.22, ease: 'power2.in',
      onComplete: () => {
        setI((v) => (v + d + n) % n)
        gsap.fromTo(el, { x: 80 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out', delay: 0.04 })
      },
    })
  }, [n])

  const shut = useCallback(() => {
    gsap.to(root.current, { opacity: 0, duration: 0.35, onComplete: () => { gsap.set(root.current, { opacity: 1 }); close() } })
  }, [close])

  useEffect(() => {
    if (!lb) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') shut()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p) }
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [lb, go, shut])

  // slideshow
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => go(1), 3800)
    return () => clearInterval(id)
  }, [playing, go])

  // keep the active thumbnail in view + preload neighbours
  useEffect(() => {
    if (!lb) return
    const t = strip.current?.children[i] as HTMLElement | undefined
    t?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    for (const d of [1, -1, 2]) { const p = lb.list[(i + d + n) % n]; if (p) new Image().src = full(p.id) }
  }, [i, lb, n])

  if (!lb) return null
  const p = lb.list[i] ?? lb.list[0]

  const onDown = (e: React.PointerEvent) => {
    if (zoom) return
    drag.current = { down: true, x: e.clientX, dx: 0, t: performance.now() }
  }
  const onMove = (e: React.PointerEvent) => {
    if (zoom && img.current) {
      const r = img.current.parentElement!.getBoundingClientRect()
      const ox = ((e.clientX - r.left) / r.width - 0.5) * -100
      const oy = ((e.clientY - r.top) / r.height - 0.5) * -100
      gsap.to(img.current, { xPercent: ox, yPercent: oy, duration: 0.6, ease: 'power3.out' })
      return
    }
    if (!drag.current.down) return
    drag.current.dx = e.clientX - drag.current.x
    gsap.set(img.current, { x: drag.current.dx, rotate: drag.current.dx * 0.01 })
  }
  const onUp = () => {
    if (!drag.current.down) return
    const { dx, t } = drag.current
    drag.current.down = false
    const fast = Math.abs(dx) / (performance.now() - t) > 0.5
    if (Math.abs(dx) > 90 || (fast && Math.abs(dx) > 30)) go(dx < 0 ? 1 : -1)
    else if (Math.abs(dx) < 5) toggleZoom()
    else gsap.to(img.current, { x: 0, rotate: 0, duration: 0.5, ease: 'expo.out' })
  }
  const toggleZoom = () => {
    const z = !zoom
    setZoom(z)
    gsap.to(img.current, { scale: z ? 2 : 1, xPercent: 0, yPercent: 0, x: 0, rotate: 0, duration: 0.6, ease: 'expo.out' })
  }

  return (
    <div className="lb" ref={root} role="dialog" aria-modal="true" aria-label="Gallery viewer">
      <div className="lb__bg" onClick={shut} />
      <div className={`lb__stage ${zoom ? 'is-zoom' : ''}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <img ref={img} src={full(p.id)} alt="" draggable={false} style={{ backgroundColor: p.color }} />
      </div>
      <div className="lb__chrome lb__top">
        <span className="lb__count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
        <div className="lb__actions">
          <button onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}>
            {playing ? <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="2" width="3.5" height="12" /><rect x="9.5" y="2" width="3.5" height="12" /></svg>
              : <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2l10 6-10 6z" /></svg>}
          </button>
          <button onClick={toggleZoom} aria-label="Zoom">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4M11 8v6M8 11h6" /></svg>
          </button>
          <button onClick={shut} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.5"><path d="M2 2l14 14M16 2 2 16" /></svg>
          </button>
        </div>
      </div>
      {playing && <div className="lb__progress lb__chrome" key={i} />}
      <button className="lb__chrome lb__nav lb__nav--prev" onClick={() => go(-1)} aria-label="Previous"><Chevron dir="left" /></button>
      <button className="lb__chrome lb__nav lb__nav--next" onClick={() => go(1)} aria-label="Next"><Chevron dir="right" /></button>
      <div className="lb__chrome lb__strip" ref={strip}>
        {lb.list.map((ph, k) => (
          <button key={ph.id} className={k === i ? 'is-on' : ''} onClick={() => { setZoom(false); setI(k) }} aria-label={`Photo ${k + 1}`}>
            <img src={thumb(ph.id)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  )
}
