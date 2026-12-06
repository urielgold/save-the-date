import { useLenis } from 'lenis/react'
import { useStore } from '../store'
import { contact, dict } from '../data/content'

export default function Footer() {
  const lang = useStore((s) => s.lang)
  const t = dict[lang].footer
  const lenis = useLenis()
  return (
    <footer className="footer">
      <p className="footer__logo" dir="ltr">Save the Date</p>
      <div className="footer__row">
        <span>© {new Date().getFullYear()} Save the Date by Davina · {t.rights}</span>
        <span className="footer__links">
          <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram</a>
          <a href={contact.facebook} target="_blank" rel="noreferrer">Facebook</a>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
        </span>
        <button onClick={() => lenis?.scrollTo(0, { duration: 4 })}>↑ {t.top}</button>
      </div>
    </footer>
  )
}
