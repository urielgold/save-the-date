import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { useStore } from '../store'
import { dict } from '../data/content'

// Real progress: the counter follows the atlas download (bytes received).
export default function Preloader() {
  const loaded = useStore((s) => s.loaded)
  const lang = useStore((s) => s.lang)
  const setReady = useStore((s) => s.setReady)
  const [gone, setGone] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const shown = useRef({ v: 0 })

  useEffect(() => {
    gsap.to(shown.current, {
      v: loaded * 100,
      duration: 0.8,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(shown.current.v)) },
      onComplete: () => {
        if (loaded < 1 || !root.current) return
        gsap.timeline({ onComplete: () => setGone(true) })
          .to('.loader__inner', { opacity: 0, y: -20, duration: 0.6, ease: 'power2.in' })
          .add(() => setReady(), '-=0.1')
          .to(root.current, { opacity: 0, duration: 1.4, ease: 'power2.inOut' })
      },
    })
  }, [loaded, setReady])

  if (gone) return null
  return (
    <div className="loader" ref={root}>
      <div className="loader__inner">
        <div className="loader__logo" dir="ltr">Save the Date</div>
        <div className="loader__row">
          <span className="loader__bar"><i style={{ transform: `scaleX(${loaded})` }} /></span>
          <span className="loader__n" dir="ltr"><span ref={num}>0</span>%</span>
        </div>
        <div className="loader__label">{dict[lang].loader}</div>
      </div>
    </div>
  )
}
