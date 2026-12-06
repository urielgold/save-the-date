import { lazy, Suspense, useEffect } from 'react'
import { useStore } from './store'
import { dict } from './data/content'
import Scroll from './components/Scroll'
import Preloader from './components/Preloader'
import Nav from './components/Nav'
import Cursor from './components/Cursor'
import Intro from './components/Intro'
import About from './components/About'
import Services from './components/Services'
import Archive from './components/Archive'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Lightbox from './components/Lightbox'

const World = lazy(() => import('./world/World'))

export default function App() {
  const lang = useStore((s) => s.lang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dict[lang].dir
  }, [lang])

  return (
    <Scroll>
      <Suspense fallback={null}>
        <World />
      </Suspense>
      <Preloader />
      <Cursor />
      <Nav />
      <main className="chapters">
        <Intro />
        <About />
        <Services />
        <Archive />
        <Contact />
      </main>
      <Footer />
      <Lightbox />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />
    </Scroll>
  )
}
