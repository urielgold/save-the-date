import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { useStore } from '../store'
import { dict, events, topics, types } from '../data/content'
import { photos, photoSrc } from '../data/photos'

// Opens from the photo's exact on-screen spot in the 3D world (FLIP),
// then lets you move through the photo's group.
export default function Lightbox() {
  const focus = useStore((s) => s.focus)
  const setFocus = useStore((s) => s.setFocus)
  const lang = useStore((s) => s.lang)
  const t = dict[lang].lightbox
  const [idx, setIdx] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const touch = useRef<number | null>(null)

  useEffect(() => {
    if (focus) setIdx(focus.group.indexOf(focus.index))
  }, [focus])

  useLayoutEffect(() => {
    if (!focus || !root.current || !img.current) return
    const el = img.current
    const play = () => {
      const to = el.getBoundingClientRect()
      const from = focus.from
      gsap.fromTo(root.current!.querySelector('.lb__bg'), { opacity: 0 }, { opacity: 1, duration: 0.8 })
      if (from && to.width) {
        gsap.fromTo(el,
          { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: from.width / to.width },
          { x: 0, y: 0, scale: 1, duration: 1.1, ease: 'expo.inOut' })
      }
      gsap.fromTo(root.current!.querySelectorAll('.lb__info > *, .lb__ui > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.05, delay: 0.6, duration: 0.9 })
    }
    if (el.complete) play()
    else el.onload = () => { el.onload = null; play() }
  }, [focus])

  const close = useCallback(() => {
    gsap.to(root.current, { opacity: 0, duration: 0.5, onComplete: () => { gsap.set(root.current, { opacity: 1 }); setFocus(null) } })
  }, [setFocus])

  const go = useCallback((d: number) => {
    if (!focus) return
    const n = focus.group.length
    const shift = (lang === 'he' ? -1 : 1) * d
    gsap.to(img.current, {
      opacity: 0, x: -40 * shift, duration: 0.3, ease: 'power2.in',
      onComplete: () => {
        setIdx((i) => (i + d + n) % n)
        gsap.fromTo(img.current, { opacity: 0, x: 40 * shift }, { opacity: 1, x: 0, duration: 0.8, delay: 0.05 })
      },
    })
  }, [focus, lang])

  useEffect(() => {
    if (!focus) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') go(lang === 'he' ? 1 : -1)
      if (e.key === 'ArrowRight') go(lang === 'he' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, go, close, lang])

  if (!focus) return null
  const p = photos[focus.group[idx] ?? focus.index]
  const ev = events[p.event]

  return (
    <div
      className="lb" ref={root} role="dialog" aria-modal="true" data-lenis-prevent data-no-world
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 50) go((dx < 0 ? 1 : -1) * (lang === 'he' ? -1 : 1))
        touch.current = null
      }}
    >
      <div className="lb__bg" onClick={close} />
      <figure className="lb__fig">
        <img ref={img} src={photoSrc(p.id)} alt={ev?.[lang] ?? ''} />
      </figure>
      <aside className="lb__info">
        <span className="lb__count" dir="ltr">{String(idx + 1).padStart(2, '0')} / {String(focus.group.length).padStart(2, '0')}</span>
        <h3>{ev?.[lang]}</h3>
        {ev?.note && <p>{ev.note[lang]}</p>}
        <div className="lb__tags">
          <span>{types[p.type]?.[lang]}</span>
          {p.topics.map((k) => <span key={k}>{topics[k]?.[lang]}</span>)}
          <span className="lb__swatch" style={{ background: p.color }} />
        </div>
      </aside>
      <div className="lb__ui">
        <button className="lb__close" onClick={close} aria-label={t.close}>×</button>
        {focus.group.length > 1 && (
          <>
            <button className="lb__nav lb__nav--prev" onClick={() => go(-1)} aria-label={t.prev}>‹</button>
            <button className="lb__nav lb__nav--next" onClick={() => go(1)} aria-label={t.next}>›</button>
          </>
        )}
      </div>
    </div>
  )
}
