import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react'
import { ScrollTrigger } from './gsap'
import { scroll } from './scroll'
import { curtain } from '../components/Curtain'

// A tiny history router that keeps the original site's URLs (/about, /weddings, /things-to-know…)
// and plays a page transition between routes.

type Loc = { path: string; hash: string }
const parse = (): Loc => ({ path: normalize(location.pathname), hash: location.hash.slice(1) })
export const normalize = (p: string) => (p.toLowerCase().replace(/\/+$/, '') || '/')

const Ctx = createContext<{ loc: Loc; navigate: (to: string) => void }>({ loc: { path: '/', hash: '' }, navigate: () => {} })

function scrollToHash(hash: string, immediate = false) {
  if (!hash) return
  const el = document.getElementById(hash)
  if (el) scroll.to(el, { offset: -90, immediate, duration: 1.4 })
}

export function Router({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState<Loc>(parse)

  useEffect(() => {
    const onPop = () => setLoc(parse())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // after a route renders: jump to its anchor (if any) and recalc scroll triggers
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (loc.hash) setTimeout(() => scrollToHash(loc.hash), 300)
    })
    return () => cancelAnimationFrame(id)
  }, [loc])

  const navigate = useCallback(async (to: string) => {
    const url = new URL(to, location.href)
    const next = { path: normalize(url.pathname), hash: url.hash.slice(1) }
    const cur = parse()
    if (next.path === cur.path) {
      history.pushState(null, '', url.pathname + url.search + url.hash)
      if (next.hash) scrollToHash(next.hash)
      else scroll.to(0, { duration: 1.2 })
      return
    }
    await curtain.cover()
    history.pushState(null, '', url.pathname + url.search + url.hash)
    scroll.to(0, { immediate: true })
    setLoc(next)
    requestAnimationFrame(() => curtain.reveal())
  }, [])

  return <Ctx.Provider value={{ loc, navigate }}>{children}</Ctx.Provider>
}

export const useRoute = () => useContext(Ctx)

export function Link({ to, children, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRoute()
  const external = /^(https?:|mailto:|tel:)/.test(to)
  return (
    <a
      href={to}
      {...(external ? { target: to.startsWith('http') ? '_blank' : undefined, rel: 'noreferrer' } : {})}
      {...rest}
      onClick={(e) => {
        rest.onClick?.(e)
        if (external || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}
