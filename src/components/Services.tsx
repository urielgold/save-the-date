import { useRef } from 'react'
import { gsap, useGSAP, SplitText } from '../lib/gsap'
import { useStore } from '../store'
import { dict } from '../data/content'

// Three services float over the panorama ring of photos, which turns as you scroll.
export default function Services() {
  const lang = useStore((s) => s.lang)
  const t = dict[lang].services
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const title = SplitText.create(q('.services__title'), { type: 'lines', mask: 'lines' })
      gsap.from(title.lines, { yPercent: 110, stagger: 0.1, duration: 1.4, scrollTrigger: { trigger: root.current, start: 'top 60%' } })
      q('.svc').forEach((card, i) => {
        gsap.fromTo(card, { opacity: 0, y: 90, rotateX: -18 }, {
          opacity: 1, y: 0, rotateX: 0, duration: 1.6, delay: i * 0.12,
          scrollTrigger: { trigger: q('.services__grid')[0], start: 'top 80%' },
        })
      })
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  )

  return (
    <section className="chapter services" id="services" data-scene="services" ref={root}>
      <p className="kicker">{t.kicker}</p>
      <h2 className="services__title">{t.title}</h2>
      <div className="services__grid">
        {t.items.map((s) => (
          <article className="svc" key={s.n}>
            <span className="svc__n">{s.n}</span>
            <h3 className="svc__name">{s.name}</h3>
            <p className="svc__text">{s.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
