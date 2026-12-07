import { useState, type FormEvent } from 'react'
import { contact, form } from '../data/content'
import { site } from '../data/photos'
import { Facebook, Instagram, Mail, Phone } from './Icons'

// "Davina / Event Manager" card + the "AT YOUR SERVICE" form, as on the original site.
export default function ContactBlock() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = e.currentTarget
    setStatus('sending')
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) })
      if (!r.ok) throw new Error()
      setStatus('ok'); f.reset()
    } catch { setStatus('err') }
  }

  return (
    <>
      <section className="card-davina" data-reveal>
        <h3>{contact.name}</h3>
        <h4>{contact.role}</h4>
        <p>Tel: <a href={contact.telHref}>{contact.tel}</a><br />Email: <a href={`mailto:${contact.email}`}>{contact.email}</a></p>
        <div className="card-davina__icons">
          <a href={contact.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>
          <a href={contact.telHref} aria-label="Phone"><Phone /></a>
          <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>
          <a href={`mailto:${contact.email}`} aria-label="Email"><Mail /></a>
        </div>
      </section>

      <section className="service-form" id="at-your-service">
        <img className="service-form__bg" src={site('form-bg')} alt="" loading="lazy" data-parallax="0.12" />
        <div className="service-form__inner">
          <h2 className="title title--center" data-reveal>{form.title}</h2>
          <p className="service-form__lead" data-reveal>{form.lead.map((l) => <span key={l}>{l}<br /></span>)}</p>
          <p className="service-form__contact" data-reveal>Tel: {contact.tel} | Email: {contact.email}</p>
          <form className="sform" onSubmit={submit} data-reveal>
            <label className="sform__f sform__f--full"><span>{form.name}</span><input name="name" required /></label>
            <label className="sform__f"><span>{form.email}</span><input name="email" type="email" required /></label>
            <label className="sform__f"><span>{form.phone}</span><input name="phone" type="tel" /></label>
            <label className="sform__f"><span>{form.date}</span><input name="date" type="date" /></label>
            <label className="sform__f">
              <span>{form.service}</span>
              <select name="service" defaultValue=""><option value="" disabled hidden /> {form.services.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label className="sform__f sform__f--full"><span>{form.message}</span><textarea name="message" rows={2} /></label>
            <div className="sform__foot">
              <button className="btn" type="submit" disabled={status === 'sending'}>{form.send}</button>
              {status === 'ok' && <p className="sform__msg">{form.ok[0]}<br />{form.ok[1]}</p>}
              {status === 'err' && <p className="sform__msg sform__msg--err">{form.err[0]}<br />{form.err[1]}</p>}
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
