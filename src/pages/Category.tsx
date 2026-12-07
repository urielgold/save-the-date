import { useMemo, useRef } from 'react'
import { useReveal } from '../lib/reveal'
import { Link } from '../lib/router'
import { categories } from '../data/content'
import { byCat } from '../data/photos'
import PageHero from '../components/PageHero'
import GalleryGrid from '../components/GalleryGrid'

// /weddings, /bar-bat-mitsva, /concept-event — the full album of a category.
export default function Category({ cat }: { cat: 'wedding' | 'mitzvah' | 'concept' }) {
  const root = useRef<HTMLDivElement>(null)
  const c = categories.find((x) => x.key === cat)!
  const list = useMemo(() => byCat(cat), [cat])
  useReveal(root, [cat])
  return (
    <div ref={root}>
      <PageHero title={c.label} img={c.cover} />
      <nav className="tabs wrap" aria-label="Gallery categories">
        {categories.map((x) => (
          <Link key={x.key} to={x.to} className={x.key === cat ? 'is-on' : ''}>
            {x.label} <sup>{byCat(x.key).length}</sup>
          </Link>
        ))}
      </nav>
      <section className="wrap wrap--wide album">
        <GalleryGrid list={list} />
      </section>
    </div>
  )
}
