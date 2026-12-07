import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { useReveal } from '../lib/reveal'
import { Link } from '../lib/router'
import { categories, home } from '../data/content'
import { posts, site } from '../data/photos'
import GoldDust from '../components/GoldDust'
import ServicesTrio from '../components/ServicesTrio'
import ContactBlock from '../components/ContactBlock'

const Showcase = lazy(() => import('../components/Showcase'))

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)

  useGSAP(
    () => {
      gsap.timeline({ delay: 0.15 })
        .fromTo('.hero__img', { scale: 1.2 }, { scale: 1.06, duration: 3.2, ease: 'expo.out' }, 0)
        .fromTo('.hero__logo', { opacity: 0, scale: 0.7, filter: 'blur(14px)', rotate: -12 }, { opacity: 1, scale: 1, filter: 'blur(0px)', rotate: 0, duration: 1.8, ease: 'expo.out' }, 0.3)
        .fromTo('.hero__cta', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 1.1)
        .fromTo('.hero__hint', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.6)
      gsap.to('.hero__img', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.hero__center', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <section className="hero">
        <img className="hero__img" src={site('hero')} alt="Wedding chuppah in an autumn orchard" fetchPriority="high" />
        <div className="hero__shade" />
        <GoldDust />
        <div className="hero__center">
          <img className="hero__logo" src={site('logo-ring')} alt="Save the Date by Davina" width={300} height={280} />
          <Link to="/contact" className="btn btn--light hero__cta">{home.heroCta}</Link>
        </div>
        <div className="hero__hint" aria-hidden><i /></div>
      </section>

      <section className="meet wrap">
        <div className="meet__media" data-reveal="img">
          <img src={site('planner')} alt="Davina Konig" loading="lazy" />
        </div>
        <div className="meet__text">
          <h2 className="title" data-reveal>{home.meetTitle}</h2>
          {home.meet.map((p) => <p key={p} data-reveal>{p}</p>)}
          <p className="meet__more" data-reveal>{home.meetMore}</p>
          <Link to="/about" className="btn" data-reveal>{home.meetBtn}</Link>
        </div>
      </section>

      <section className="section wrap">
        <h2 className="title title--center" data-reveal>{home.servicesTitle}</h2>
        <ServicesTrio items={home.services} />
      </section>

      <HomeGallery />

      <section className="blogcards wrap">
        {posts.map((p) => (
          <Link to={`/${p.slug}`} className="blogcard" key={p.slug} data-reveal>
            <img src={site(p.cover)} alt="" loading="lazy" />
            <span className="blogcard__title">{p.title.replace(' | Hidden fees', '')}</span>
            <span className="btn btn--gold blogcard__btn">{home.readMore}</span>
          </Link>
        ))}
      </section>

      <ContactBlock />
    </div>
  )
}

function HomeGallery() {
  const ref = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <section className="home-gallery" ref={ref}>
      <h2 className="title title--center" data-reveal>{home.galleryTitle}</h2>
      <div className="home-gallery__stage">{near && <Suspense fallback={null}><Showcase /></Suspense>}</div>
      <div className="home-gallery__links">
        {categories.map((c) => <Link key={c.key} to={c.to} className="btn" data-reveal>{c.viewAll}</Link>)}
      </div>
    </section>
  )
}
