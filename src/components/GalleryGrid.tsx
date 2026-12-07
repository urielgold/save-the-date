import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap, Flip, ScrollTrigger } from '../lib/gsap'
import { useStore } from '../lib/store'
import { thumb, type Photo } from '../data/photos'
import { pages } from '../data/content'

const PAGE = 24

// Justified rows (like a printed album): every row fills the width exactly and the
// photos keep their proportions. Photos unveil as they scroll in; "View more" loads the next set.
export default function GalleryGrid({ list }: { list: Photo[] }) {
  const open = useStore((s) => s.open)
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [count, setCount] = useState(PAGE)
  const flip = useRef<Flip.FlipState | null>(null)
  const shown = list.slice(0, count)

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(wrap.current!)
    return () => ro.disconnect()
  }, [])

  // when the list changes (category switch), animate from the previous layout
  const prevList = useRef(list)
  if (prevList.current !== list && wrap.current) {
    flip.current = Flip.getState(wrap.current.querySelectorAll('.jg__item'))
    prevList.current = list
  }
  useEffect(() => setCount(PAGE), [list])

  const gap = width < 640 ? 6 : 12
  const rows = useMemo(() => justify(shown, width, width < 640 ? 150 : width < 1000 ? 220 : 290, gap), [shown, width, gap])

  useLayoutEffect(() => {
    const items = wrap.current!.querySelectorAll<HTMLElement>('.jg__item:not(.is-in)')
    if (flip.current) {
      Flip.from(flip.current, {
        duration: 0.8, ease: 'expo.inOut', absolute: true, stagger: 0.01, targets: wrap.current!.querySelectorAll('.jg__item'),
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.7, delay: 0.25 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
      })
      flip.current = null
      items.forEach((el) => el.classList.add('is-in'))
      return
    }
    const triggers = ScrollTrigger.batch(items, {
      start: 'top 95%',
      once: true,
      onEnter: (els) => els.forEach((el, k) => setTimeout(() => el.classList.add('is-in'), k * 70)),
    })
    return () => triggers.forEach((t) => t.kill())
  }, [rows])

  return (
    <div className="jg" ref={wrap}>
      {rows.map((row, r) => (
        <div className="jg__row" key={r} style={{ height: row.h, gap, marginBottom: gap }}>
          {row.items.map(({ p, w }) => {
            const idx = list.indexOf(p)
            return (
              <button
                key={p.id}
                data-flip-id={p.id}
                className="jg__item"
                style={{ width: w, backgroundColor: p.color }}
                onClick={(e) => open(list, idx, (e.currentTarget.querySelector('img') as HTMLElement).getBoundingClientRect())}
                aria-label={`Open photo ${idx + 1}`}
              >
                <img src={thumb(p.id)} alt="" loading="lazy" decoding="async" />
              </button>
            )
          })}
        </div>
      ))}
      {count < list.length && (
        <div className="jg__more">
          <button className="btn" onClick={() => setCount((c) => c + PAGE)}>{pages.viewMore}</button>
        </div>
      )}
    </div>
  )
}

function justify(list: Photo[], width: number, target: number, gap: number) {
  if (!width) return []
  const rows: { h: number; items: { p: Photo; w: number }[] }[] = []
  let cur: Photo[] = []
  let ratio = 0
  for (const p of list) {
    cur.push(p)
    ratio += p.w / p.h
    const h = (width - gap * (cur.length - 1)) / ratio
    if (h <= target) {
      rows.push({ h, items: cur.map((q) => ({ p: q, w: (q.w / q.h) * h })) })
      cur = []; ratio = 0
    }
  }
  if (cur.length) rows.push({ h: target, items: cur.map((q) => ({ p: q, w: (q.w / q.h) * target })) })
  return rows
}
