import { useRef } from 'react'
import { useReveal } from '../lib/reveal'
import { service } from '../data/content'
import { site } from '../data/photos'
import PageHero from '../components/PageHero'
import ServicesTrio from '../components/ServicesTrio'

export default function Services() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  return (
    <div ref={root}>
      <PageHero title={service.title} img="services-header" />
      <section className="section wrap">
        <ServicesTrio items={service.trio} />
      </section>
      <div className="ribbon"><img src={site('services-band')} alt="" loading="lazy" data-parallax="0.18" /></div>

      {service.sections.map((s, k) => (
        <section className={`svc wrap ${k % 2 ? 'svc--rev' : ''}`} id={s.id} key={s.id}>
          <div className="svc__media">
            <div className="svc__sticky" data-reveal="img"><img src={site(s.img)} alt="" loading="lazy" /></div>
          </div>
          <div className="svc__body">
            <h2 className="title" data-reveal>{s.title}</h2>
            {s.intro.map((p) => <p key={p} data-reveal>{p}</p>)}
            <p className="svc__lead" data-reveal>{s.lead}</p>
            <ul className="svc__list">
              {s.items.map((it) => <li key={it} data-reveal>{it}</li>)}
            </ul>
            {s.outro && (
              <p className="svc__outro" data-reveal><strong>{s.outro.strong}</strong> {s.outro.rest}<br />{s.outro.line}</p>
            )}
          </div>
        </section>
      ))}
    </div>
  )
}
