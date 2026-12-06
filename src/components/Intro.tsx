import { useRef } from 'react'
import { gsap, useGSAP, SplitText } from '../lib/gsap'
import { useStore } from '../store'
import { dict } from '../data/content'

// Hero + fly-through. The section is tall; its sticky stage holds the type
// while the camera travels through the tunnel of photos behind it.
export default function Intro() {
  const lang = useStore((s) => s.lang)
  const ready = useStore((s) => s.ready)
  const t = dict[lang]
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const logo = SplitText.create(q('.hero__logo'), { type: 'chars' })
      gsap.timeline({ delay: 0.2 })
        .from(logo.chars, { opacity: 0, yPercent: 40, filter: 'blur(12px)', stagger: 0.06, duration: 1.8 })
        .from(q('.hero__kicker, .hero__line, .hero__scroll'), { opacity: 0, y: 20, stagger: 0.15, duration: 1.4 }, '-=1.2')

      // scroll-scrubbed: hero out, statements one after another
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      })
      tl.to(q('.hero'), { opacity: 0, scale: 1.15, filter: 'blur(8px)', duration: 1, ease: 'power1.in' }, 0)
      q('.flight__line').forEach((el, i) => {
        const at = 1 + i * 1.6
        tl.fromTo(el, { opacity: 0, scale: 0.86, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'power2.out' }, at)
        tl.to(el, { opacity: 0, scale: 1.12, filter: 'blur(10px)', duration: 0.6, ease: 'power2.in' }, at + 1)
      })
      tl.to({}, { duration: 0.6 })
    },
    { scope: root, dependencies: [ready, lang], revertOnUpdate: true },
  )

  return (
    <section className="intro" id="intro" data-scene="intro" ref={root}>
      <div className="intro__stage">
        <div className="hero">
          <p className="hero__kicker">{t.hero.kicker}</p>
          <h1 className="hero__logo" dir="ltr">Save the Date</h1>
          <p className="hero__line">{t.hero.line}</p>
          <div className="hero__scroll"><i />{t.hero.scroll}</div>
        </div>
        {t.flight.map((line, i) => (
          <p key={i} className="flight__line">{line}</p>
        ))}
      </div>
    </section>
  )
}
