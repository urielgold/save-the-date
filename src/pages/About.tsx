import { useRef } from 'react'
import { useReveal } from '../lib/reveal'
import { about } from '../data/content'
import { site } from '../data/photos'
import PageHero from '../components/PageHero'
import { Check } from '../components/Icons'

export default function About() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  return (
    <div ref={root}>
      <PageHero title={about.title} img="about-header" />

      <section className="about-intro wrap">
        <img className="about-intro__script" src={site('citation')} alt="Dreaming after all, is a form of planning" data-reveal />
        <p className="about-intro__quote" data-reveal>{about.quote}</p>
      </section>

      <section className="band">
        <div className="split wrap">
          <div>
            <h2 className="title" data-reveal>{about.meTitle}</h2>
            {about.me.map((p) => <p key={p} data-reveal>{p}</p>)}
          </div>
          <div className="split__media" data-reveal="img"><img src={site('davina-1')} alt="Davina Konig" loading="lazy" /></div>
        </div>
      </section>

      <section className="split split--rev wrap section">
        <div>
          <h2 className="title" data-reveal>{about.serviceTitle}</h2>
          {about.service.map((p) => <p key={p} data-reveal>{p}</p>)}
        </div>
        <div className="split__media split__media--portrait" data-reveal="img"><img src={site('davina-2')} alt="Davina Konig" loading="lazy" /></div>
      </section>

      <section className="section wrap why">
        <h2 className="title title--center" data-reveal>{about.whyTitle}</h2>
        <ul className="why__list">
          {about.why.map((w) => <li key={w} data-reveal><Check /><span>{w}</span></li>)}
        </ul>
        <p className="why__closing" data-reveal>{about.closing}</p>
      </section>
    </div>
  )
}
