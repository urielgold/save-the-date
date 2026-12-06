import { useRef, useState, type FormEvent } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { useStore } from '../store'
import { contact, dict } from '../data/content'

// The form is an ivory "save the date" card lying beside a pile of printed photos.
export default function Contact() {
  const lang = useStore((s) => s.lang)
  const t = dict[lang].contact
  const root = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')

  useGSAP(
    () => {
      gsap.fromTo('.card', { y: 120, rotate: lang === 'he' ? 4 : -4, opacity: 0 }, {
        y: 0, rotate: lang === 'he' ? -1.5 : 1.5, opacity: 1, duration: 1.8,
        scrollTrigger: { trigger: root.current, start: 'top 55%' },
      })
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  )

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    try {
      const res = await fetch('api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang }),
      })
      if (!res.ok) throw new Error()
      setStatus('ok')
      form.reset()
    } catch {
      setStatus('err')
    }
  }

  return (
    <section className="chapter contact" id="contact" data-scene="contact" ref={root}>
      <div className="card" data-no-world>
        <p className="card__kicker">{t.kicker}</p>
        <h2 className="card__title">{t.title}</h2>
        <form className="card__form" onSubmit={submit}>
          <Field name="name" label={t.name} required />
          <Field name="email" label={t.email} type="email" required />
          <Field name="phone" label={t.phone} type="tel" />
          <Field name="date" label={t.date} />
          <label className="field field--full">
            <span>{t.type}</span>
            <select name="type" defaultValue={t.types[0]}>{t.types.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label className="field field--full">
            <span>{t.message}</span>
            <textarea name="message" rows={3} />
          </label>
          <div className="card__foot">
            <button type="submit" className="btn" disabled={status === 'sending'}>{status === 'sending' ? t.sending : t.send}</button>
            <span className="card__msg" role="status">{status === 'ok' ? t.ok : status === 'err' ? t.err : ''}</span>
          </div>
        </form>
        <div className="card__direct">
          <span>{t.direct}</span>
          <a href={`tel:${contact.phone}`} dir="ltr">{contact.phoneLabel}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </div>
    </section>
  )
}

function Field({ name, label, type = 'text', required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} type={type} required={required} />
    </label>
  )
}
