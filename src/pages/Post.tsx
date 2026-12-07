import { useRef, type ReactNode } from 'react'
import { useReveal } from '../lib/reveal'
import { Link } from '../lib/router'
import { pages } from '../data/content'
import { posts, site, type Post as P } from '../data/photos'

export default function Post({ post }: { post: P }) {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root, [post.slug])
  const k = posts.indexOf(post)
  const prev = posts[(k - 1 + posts.length) % posts.length]
  const next = posts[(k + 1) % posts.length]

  // group consecutive list items into <ul>
  const out: ReactNode[] = []
  let ul: string[] = []
  const flush = () => { if (ul.length) { out.push(<ul key={`u${out.length}`} data-reveal>{ul.map((x) => <li key={x}>{x}</li>)}</ul>); ul = [] } }
  post.blocks.forEach((b, i) => {
    if (b.t === 'li') { ul.push(b.x); return }
    flush()
    out.push(b.t === 'h' ? <h3 key={i} data-reveal>{b.x}</h3> : <p key={i} data-reveal>{b.x}</p>)
  })
  flush()

  return (
    <div ref={root}>
      <section className="post-hero">
        <img src={site(post.cover)} alt="" data-parallax="0.12" />
        <h1><span>{post.title}</span></h1>
      </section>
      <article className="article wrap">{out}</article>
      <nav className="post-nav wrap">
        <Link to={`/${prev.slug}`}><small>{pages.previous}</small>{prev.title}</Link>
        <Link to={`/${next.slug}`}><small>{pages.next}</small>{next.title}</Link>
      </nav>
    </div>
  )
}
