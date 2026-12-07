import { useRef } from 'react'
import { useReveal } from '../lib/reveal'
import { Link } from '../lib/router'
import { pages } from '../data/content'
import { posts, site } from '../data/photos'
import PageHero from '../components/PageHero'

export default function Blog() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  return (
    <div ref={root}>
      <PageHero title={pages.blog} img="blog-header" />
      <section className="posts wrap section">
        {posts.map((p, k) => {
          const excerpt = p.blocks.filter((b) => b.t === 'p').slice(0, 2).map((b) => b.x).join(' ')
          return (
            <article className={`post-row ${k % 2 ? 'post-row--rev' : ''}`} key={p.slug}>
              <Link to={`/${p.slug}`} className="post-row__img" data-reveal="img" aria-label={p.title}><img src={site(p.cover)} alt="" loading="lazy" /></Link>
              <div className="post-row__body">
                <h2 className="title" data-reveal>{p.title}</h2>
                <p data-reveal>{excerpt}</p>
                <Link to={`/${p.slug}`} className="btn" data-reveal>{pages.readMore}</Link>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
