import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { site } from '../data/photos'

// The header band used on inner pages ("About Us", "Our Services"…), with a slow parallax.
export default function PageHero({ title, img }: { title: string; img: string }) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.fromTo('.phero__img', { scale: 1.18 }, { scale: 1.05, duration: 2.4, ease: 'expo.out' })
      gsap.fromTo('.phero__title span', { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', delay: 0.25 })
      gsap.to('.phero__img', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
    },
    { scope: ref, dependencies: [title] },
  )
  return (
    <section className="phero" ref={ref}>
      <img className="phero__img" src={site(img)} alt="" />
      <h1 className="phero__title"><span>{title}</span></h1>
    </section>
  )
}
