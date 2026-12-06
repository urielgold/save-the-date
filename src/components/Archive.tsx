import { useEffect, useMemo, useRef } from 'react'
import { gsap, useGSAP, ScrollTrigger } from '../lib/gsap'
import { live, useStore } from '../store'
import { dict, type SortMode } from '../data/content'
import { groupPhotos, photos } from '../data/photos'

const MODES: SortMode[] = ['event', 'topic', 'type', 'color']

// The archive: the visitor chooses how the world is arranged. Vertical scroll
// travels along the clusters; dragging (or a swipe) wanders freely.
export default function Archive() {
  const lang = useStore((s) => s.lang)
  const sort = useStore((s) => s.sort)
  const setSort = useStore((s) => s.setSort)
  const t = dict[lang].archive
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef(0)
  const prog = useRef(0)
  const groups = useMemo(() => groupPhotos(sort, lang), [sort, lang])
  useEffect(() => {
    live.labelEls.length = sort === 'color' ? 0 : groups.length
  }, [groups, sort])

  const apply = () => {
    live.pan = gsap.utils.clamp(0, live.panMax, prog.current * live.panMax + drag.current)
  }

  // scroll → pan
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => { prog.current = self.progress; apply() },
    })
    return () => st.kill()
  }, [])

  // reset the free-drag offset whenever the arrangement changes
  useEffect(() => {
    drag.current = 0
    requestAnimationFrame(apply)
  }, [sort, lang])

  // drag / swipe → pan
  useEffect(() => {
    const el = stage.current!
    let down = false, sx = 0, start = 0, moved = 0
    const unit = () => (window.innerWidth < 760 ? 0.022 : 0.016)
    const rtl = () => document.documentElement.dir === 'rtl'
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return
      down = true; sx = e.clientX; start = drag.current; moved = 0
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - sx
      moved = Math.max(moved, Math.abs(dx))
      // dragging content toward the reading start moves forward
      drag.current = start + (rtl() ? dx : -dx) * unit()
      apply()
      if (moved > 6) live.dragged = true
    }
    const onUp = () => {
      down = false
      setTimeout(() => (live.dragged = false), 0)
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      drag.current += (rtl() ? -e.deltaX : e.deltaX) * unit() * 0.6
      apply()
    }
    el.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      el.removeEventListener('wheel', onWheel)
    }
  }, [])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q('.archive__head > *'), { opacity: 0, y: 24, stagger: 0.08, duration: 1.2, scrollTrigger: { trigger: root.current, start: 'top 55%' } })
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  )

  // jump to a cluster: move the free offset so the target lands in view
  const jump = (k: number) => {
    const n = groups.length
    if (n < 2) return
    const target = (k / (n - 1)) * live.panMax
    drag.current = target - prog.current * live.panMax
    apply() // the camera glides there on its own damping
  }

  return (
    <section className="archive" id="archive" data-scene="archive" ref={root}>
      {sort !== 'color' && (
        <div className="archive__labels" aria-hidden>
          {groups.map((g, k) => (
            <div key={`${sort}-${lang}-${g.key}`} className="glabel" ref={(el) => { live.labelEls[k] = el }} style={{ opacity: 0 }}>
              <span className="glabel__n">{String(g.items.length).padStart(2, '0')}</span>
              <span className="glabel__t">{g.label}</span>
              {g.note && <span className="glabel__d">{g.note}</span>}
            </div>
          ))}
        </div>
      )}
      <div className="archive__stage" ref={stage}>
        <div className="archive__head">
          <p className="kicker">{t.kicker}</p>
          <h2 className="archive__title">{t.title}</h2>
          <div className="sort" role="tablist" aria-label={t.sortBy}>
            <span className="sort__label">{t.sortBy}</span>
            {MODES.map((m) => (
              <button key={m} role="tab" aria-selected={sort === m} className={sort === m ? 'is-on' : ''} onClick={() => setSort(m)}>
                {t.modes[m]}
              </button>
            ))}
          </div>
        </div>
        <div className="archive__foot">
          {sort === 'color' ? (
            <p className="archive__hint">{t.hintColor} · {photos.length} {t.photos}</p>
          ) : (
            <>
              <div className="archive__chips" data-lenis-prevent>
                {groups.map((g, k) => (
                  <button key={g.key} onClick={() => jump(k)}>{g.label} <sup>{g.items.length}</sup></button>
                ))}
              </div>
              <p className="archive__hint">{t.hint}</p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
