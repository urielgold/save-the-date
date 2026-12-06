import { useRef } from 'react'
import { gsap, useGSAP, SplitText } from '../lib/gsap'
import { useStore } from '../store'
import { dict } from '../data/content'

export default function About() {
  const lang = useStore((s) => s.lang)
  const t = dict[lang].about
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const st = { trigger: root.current, start: 'top 60%' }
      const name = SplitText.create(q('.about__name'), { type: 'chars' })
      gsap.from(name.chars, { opacity: 0, yPercent: 60, filter: 'blur(8px)', stagger: 0.04, duration: 1.4, scrollTrigger: st })
      const quote = SplitText.create(q('.about__quote'), { type: 'words' })
      gsap.fromTo(quote.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: q('.about__quote')[0], start: 'top 75%', end: 'bottom 40%', scrub: true } })
      gsap.from(q('.about__body p, .stat, .about__kicker, .about__role'), { opacity: 0, y: 30, stagger: 0.08, duration: 1.2, scrollTrigger: st })
      q('.stat__n').forEach((el) => {
        const n = Number(el.dataset.n)
        const o = { v: n > 1000 ? n - 30 : 0 }
        gsap.to(o, { v: n, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => (el.textContent = String(Math.round(o.v)) + (el.dataset.s ?? '')) })
      })
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  )

  return (
    <section className="chapter about" id="about" data-scene="about" ref={root}>
      <div className="about__card">
        <p className="kicker about__kicker">{t.kicker}</p>
        <h2 className="about__name">{t.name}</h2>
        <p className="about__role">{t.role}</p>
        <blockquote className="about__quote">{t.quote}</blockquote>
        <div className="about__body">{t.body.map((p) => <p key={p}>{p}</p>)}</div>
        <div className="stats">
          {t.stats.map((s) => (
            <div className="stat" key={s.l}>
              <span className="stat__n" data-n={s.n} data-s={'s' in s ? s.s : ''}>{s.n}{'s' in s ? s.s : ''}</span>
              <span className="stat__l">{s.l}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
