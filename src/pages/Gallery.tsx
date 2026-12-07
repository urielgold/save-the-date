import { lazy, Suspense, useRef } from 'react'
import { useReveal } from '../lib/reveal'
import { Link } from '../lib/router'
import { useStore } from '../lib/store'
import { categories, pages } from '../data/content'
import { byCat, thumb } from '../data/photos'
import PageHero from '../components/PageHero'

const Showcase = lazy(() => import('../components/Showcase'))

// Same structure as the original gallery page (a row per category + "View All…"),
// upgraded with the WebGL wall on top and expanding photo rows.
export default function Gallery() {
  const root = useRef<HTMLDivElement>(null)
  const open = useStore((s) => s.open)
  useReveal(root)
  return (
    <div ref={root}>
      <PageHero title={pages.gallery} img="gallery-header" />
      <div className="gallery-wall"><Suspense fallback={null}><Showcase /></Suspense></div>
      {categories.map((c) => {
        const list = byCat(c.key)
        const pick = [0, 1, 2, 3, 4].map((k) => list[Math.floor((k * list.length) / 5)])
        return (
          <section className="gcat wrap" key={c.key}>
            <h2 className="title title--center" data-reveal>{c.label}</h2>
            <div className="accordion" data-reveal>
              {pick.map((p) => (
                <button key={p.id} className="accordion__item" onClick={(e) => open(list, list.indexOf(p), e.currentTarget.getBoundingClientRect())} aria-label={`Open ${c.label} photo`}>
                  <img src={thumb(p.id)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            <div className="gcat__cta" data-reveal><Link to={c.to} className="btn">{c.viewAll}</Link></div>
          </section>
        )
      })}
    </div>
  )
}
