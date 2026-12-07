import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/gsap'

// Gold glitter drifting around the hero logo — an echo of the logo's own gold dust.
// Plain 2D canvas, ~140 particles, paused when off-screen.
export default function GoldDust() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    let w = 0, h = 0, raf = 0, visible = true
    const dpr = Math.min(devicePixelRatio, 2)
    const N = innerWidth < 760 ? 70 : 140
    const parts = Array.from({ length: N }, () => spawn(true))
    const mouse = { x: -9999, y: -9999 }

    function spawn(initial = false) {
      // particles live on a ring around the logo, with a trail to the lower right like the logo's dust swirl
      const a = Math.random() * Math.PI * 2
      const r = 0.16 + Math.random() * 0.14
      const swirl = Math.random() < 0.35
      return {
        x: 0.5 + Math.cos(a) * r * (swirl ? 1.6 : 1) + (swirl ? 0.08 : 0),
        y: 0.45 + Math.sin(a) * r * 0.9 + (swirl ? 0.06 : 0),
        vx: (Math.random() - 0.5) * 0.00012,
        vy: -0.00004 - Math.random() * 0.00012,
        s: 0.6 + Math.random() * 1.8,
        life: initial ? Math.random() : 0,
        tw: Math.random() * Math.PI * 2,
      }
    }
    const resize = () => {
      w = c.clientWidth; h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    addEventListener('resize', resize)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop() })
    io.observe(c)
    const onMove = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    addEventListener('pointermove', onMove)

    let last = performance.now()
    function loop() {
      cancelAnimationFrame(raf)
      if (!visible) return
      raf = requestAnimationFrame(loop)
      const now = performance.now()
      const dt = Math.min(now - last, 50)
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]
        p.life += dt * 0.00009
        if (p.life >= 1) { parts[i] = spawn(); continue }
        p.x += p.vx * dt; p.y += p.vy * dt
        let px = p.x * w, py = p.y * h
        const dx = px - mouse.x, dy = py - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 12000) { p.x += (dx / w) * 0.02; p.y += (dy / h) * 0.02; px = p.x * w; py = p.y * h }
        const fade = Math.sin(p.life * Math.PI)
        const tw = 0.55 + 0.45 * Math.sin(now * 0.004 + p.tw)
        const a = fade * tw
        const g = ctx.createRadialGradient(px, py, 0, px, py, p.s * 3)
        g.addColorStop(0, `rgba(255, 226, 150, ${a})`)
        g.addColorStop(0.4, `rgba(222, 170, 70, ${a * 0.6})`)
        g.addColorStop(1, 'rgba(200, 140, 40, 0)')
        ctx.fillStyle = g
        ctx.fillRect(px - p.s * 3, py - p.s * 3, p.s * 6, p.s * 6)
      }
    }
    if (!reducedMotion()) loop()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas className="dust" ref={ref} aria-hidden />
}
