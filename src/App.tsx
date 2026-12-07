import { useEffect } from 'react'
import { Router, useRoute } from './lib/router'
import { scroll } from './lib/scroll'
import { contact } from './data/content'
import { posts } from './data/photos'
import Header from './components/Header'
import Footer from './components/Footer'
import Curtain from './components/Curtain'
import Lightbox from './components/Lightbox'
import { WhatsApp } from './components/Icons'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import Gallery from './pages/Gallery'
import Category from './pages/Category'
import Blog from './pages/Blog'
import Post from './pages/Post'
import Contact from './pages/Contact'

const titles: Record<string, string> = {
  '/': 'Savethedate by Davina event planning in Israel',
  '/about': 'About Us | Save The Date',
  '/services': 'Our Services | Save The Date',
  '/gallery': 'Gallery | Save The Date',
  '/weddings': 'Weddings | Save The Date',
  '/bar-bat-mitsva': 'bar-bat-mitsva | Save The Date',
  '/concept-event': 'Concept Event | Save The Date',
  '/blog': 'Blog | Save The Date',
  '/contact': 'Contact Us | Save The Date',
}

function Page() {
  const { loc } = useRoute()
  const post = posts.find((p) => `/${p.slug.toLowerCase()}` === loc.path)
  useEffect(() => {
    document.title = post ? `${post.title} | Save The Date` : titles[loc.path] ?? titles['/']
  }, [loc.path, post])

  switch (loc.path) {
    case '/': return <Home />
    case '/about': return <About />
    case '/services': return <Services />
    case '/gallery': return <Gallery />
    case '/weddings': return <Category cat="wedding" key="w" />
    case '/bar-bat-mitsva': return <Category cat="mitzvah" key="m" />
    case '/concept-event': return <Category cat="concept" key="c" />
    case '/blog': return <Blog />
    case '/contact': return <Contact />
    default: return post ? <Post post={post} key={post.slug} /> : <Home />
  }
}

export default function App() {
  useEffect(() => scroll.init(), [])
  return (
    <Router>
      <Header />
      <main><PageKeyed /></main>
      <Footer />
      <a className="wa" href={contact.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsApp /></a>
      <Lightbox />
      <Curtain />
    </Router>
  )
}

// remount the page on route change so reveal animations start fresh
function PageKeyed() {
  const { loc } = useRoute()
  return <Page key={loc.path} />
}
