import { useState } from 'react'
import { useLenis } from 'lenis/react'
import { useStore, type Scene } from '../store'
import { dict } from '../data/content'

const LINKS: [Scene, 'story' | 'services' | 'archive' | 'contact'][] = [
  ['about', 'story'],
  ['services', 'services'],
  ['archive', 'archive'],
  ['contact', 'contact'],
]

export default function Nav() {
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const scene = useStore((s) => s.scene)
  const t = dict[lang]
  const [p, setP] = useState(0)
  const lenis = useLenis((l) => setP(l.progress || 0))

  const go = (id: string) => lenis?.scrollTo(`#${id}`, { duration: 2.4, offset: id === 'archive' ? 0 : -40 })

  return (
    <header className="nav">
      <button className="nav__logo" onClick={() => lenis?.scrollTo(0, { duration: 3 })} dir="ltr" aria-label="Save the Date">
        Save the Date
      </button>
      <nav className="nav__links">
        {LINKS.map(([s, k]) => (
          <button key={s} className={scene === s ? 'is-on' : ''} onClick={() => go(s)}>
            {t.nav[k]}
          </button>
        ))}
      </nav>
      <div className="nav__lang">
        <button className={lang === 'he' ? 'is-on' : ''} onClick={() => setLang('he')}>עב</button>
        <span>/</span>
        <button className={lang === 'en' ? 'is-on' : ''} onClick={() => setLang('en')}>EN</button>
      </div>
      <div className="nav__progress" aria-hidden><i style={{ transform: `scaleX(${p})` }} /></div>
    </header>
  )
}
