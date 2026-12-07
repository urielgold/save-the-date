import { useEffect, useState } from 'react'
import { Link, useRoute } from '../lib/router'
import { contact, nav } from '../data/content'
import { site } from '../data/photos'
import { Chevron, Facebook, Instagram, Mail, Phone } from './Icons'

// Same menu as the original site. Transparent over the hero, turns white once you scroll.
export default function Header() {
  const { loc } = useRoute()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setSolid(scrollY > 60)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [loc.path])

  const active = (to: string, children?: { to: string }[]) =>
    loc.path === to || !!children?.some((c) => c.to.split('#')[0] === loc.path)

  return (
    <header className={`hdr ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}>
      <Link to="/" className="hdr__logo" aria-label="Save the Date by Davina">
        <img src={site('logo')} alt="Save the Date by Davina" width={70} height={65} />
      </Link>

      <nav className="hdr__nav" aria-label="Main">
        {nav.map((item) => (
          <div className="hdr__item" key={item.label}>
            <Link to={item.to} className={active(item.to, item.children) ? 'is-active' : ''}>
              {item.label} {item.children && <Chevron />}
            </Link>
            {item.children && (
              <div className="hdr__drop">
                {item.children.map((c) => (
                  <Link key={c.to} to={c.to}>{c.label}</Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="hdr__social">
        <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>
        <a href={contact.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>
        <a href={contact.telHref} aria-label="Phone"><Phone /></a>
        <a href={`mailto:${contact.email}`} aria-label="Email"><Mail /></a>
      </div>

      <button className="hdr__burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span /><span /><span />
      </button>

      <div className="mnav" aria-hidden={!open}>
        {nav.map((item, i) => (
          <div key={item.label} className="mnav__group" style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : '0s' }}>
            <Link to={item.to}>{item.label}</Link>
            {item.children?.map((c) => <Link key={c.to} to={c.to} className="mnav__sub">{c.label}</Link>)}
          </div>
        ))}
      </div>
    </header>
  )
}
