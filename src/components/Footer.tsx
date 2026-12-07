import { useState, type FormEvent } from 'react'
import { Link } from '../lib/router'
import { scroll } from '../lib/scroll'
import { contact, footer, nav } from '../data/content'
import { site } from '../data/photos'
import { Chevron, Facebook, Instagram, Mail } from './Icons'

export default function Footer() {
  const [sent, setSent] = useState<'idle' | 'ok' | 'err'>('idle')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Footer question', email: d.email, message: d.question }) })
      if (!r.ok) throw new Error()
      setSent('ok'); form.reset()
    } catch { setSent('err') }
  }

  return (
    <footer className="ftr">
      <div className="ftr__grid">
        <div className="ftr__brand">
          <img src={site('logo')} alt="Save the Date by Davina" width={120} height={112} loading="lazy" />
          <p>Tel: {contact.tel}<br />Email: {contact.email}</p>
          <div className="ftr__social">
            <a href={contact.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>
            <a href={`mailto:${contact.email}`} aria-label="Email"><Mail /></a>
            <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>
          </div>
        </div>
        <nav className="ftr__nav" aria-label="Footer">
          {nav.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}
        </nav>
        <form className="ftr__form" onSubmit={submit}>
          <input name="email" type="email" placeholder={footer.email} aria-label={footer.email} required />
          <input name="question" placeholder={footer.question} aria-label={footer.question} />
          <button type="submit" className="btn btn--gold">{footer.submit}</button>
          {sent !== 'idle' && <p className="ftr__msg">{sent === 'ok' ? 'Thank you for contacting us.' : 'Please try again later'}</p>}
        </form>
      </div>
      <button className="ftr__top" onClick={() => scroll.to(0, { duration: 1.6 })} aria-label="Back to top"><Chevron dir="up" /></button>
    </footer>
  )
}
