import type { Photo, Group } from '../data/photos'

// Every formation is a pure function: photo index → where it should be.
// The world damps each photo toward its target every frame, so switching
// formation (scene or sort mode) morphs the whole world organically.

export type Target = {
  x: number; y: number; z: number
  rx: number; ry: number; rz: number
  h: number // photo height in world units (width = h * aspect)
  dim: number // 0..1 fade toward background
  border: number // 0..1 printed-photo paper border
}

export type Ctx = {
  t: number // time (s)
  p: number // scene progress 0..1
  mobile: boolean
  side: 1 | -1 // 1 = text on the left (LTR) → visuals right; -1 for RTL
}

export const Z0 = -84 // all post-intro formations live around this depth
export const TUNNEL = 84 // intro camera travel distance

// deterministic pseudo-random per index
export const rand = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return s - Math.floor(s)
}

const T = (o: Partial<Target>): Target => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, h: 1.6, dim: 0, border: 0, ...o })

/** Intro: a tunnel of floating photos the camera flies through. */
export function cloud(i: number, n: number, c: Ctx): Target {
  const a = rand(i, 1) * Math.PI * 2
  const r = (c.mobile ? 1.5 : 2.6) + rand(i, 2) * (c.mobile ? 2.6 : 5.2)
  const z = 2 - (i / n) * (TUNNEL + 6) - rand(i, 3) * 3
  return T({
    x: Math.cos(a) * r * (c.mobile ? 0.9 : 1.35),
    y: Math.sin(a) * r * 0.78 + Math.sin(c.t * 0.5 + i) * 0.12,
    z,
    rz: (rand(i, 4) - 0.5) * 0.22,
    ry: -Math.cos(a) * 0.18,
    h: (c.mobile ? 1.1 : 1.5) + rand(i, 5) * 1.1,
  })
}

/** About: a slowly turning globe of memories beside the text. */
export function globe(i: number, n: number, c: Ctx): Target {
  const R = c.mobile ? 4.2 : 6.2
  const k = i + 0.5
  const phi = Math.acos(1 - (2 * k) / n)
  const theta = Math.PI * (1 + Math.sqrt(5)) * k + c.t * 0.06 + c.p * 1.6
  const dx = Math.cos(theta) * Math.sin(phi)
  const dy = Math.cos(phi)
  const dz = Math.sin(theta) * Math.sin(phi)
  const cx = c.mobile ? 0 : c.side * 4.6
  const cy = c.mobile ? 2.4 : 0
  const front = (dz + 1) / 2 // 1 = facing the camera
  return T({
    x: cx + dx * R, y: cy + dy * R, z: Z0 + dz * R,
    ry: Math.atan2(dx, dz), rx: -Math.asin(dy),
    h: c.mobile ? 0.95 : 1.25,
    dim: c.mobile ? 0.55 : 0.55 - front * 0.5,
  })
}

/** Services: a panorama ring around the camera, turned by scroll. */
export function ring(i: number, n: number, c: Ctx): Target {
  const R = c.mobile ? 8 : 11
  const a = (i / n) * Math.PI * 2 + c.p * Math.PI * 0.9 + c.t * 0.015
  return T({
    x: Math.sin(a) * R,
    y: Math.sin(i * 2.3) * (c.mobile ? 2.2 : 1.7),
    z: Z0 - Math.cos(a) * R,
    ry: -a,
    h: c.mobile ? 2 : 2.6,
    dim: 0.55,
  })
}

/** Archive: one cluster per group, laid out along the reading direction. */
export function archiveLayout(groups: Group[], photos: Photo[], c: Ctx) {
  const targets: Target[] = new Array(photos.length)
  const anchors: { x: number; y: number }[] = []

  if (groups.length === 1 && groups[0].key === 'color') {
    // colour wheel: hue → angle, three interleaved rings
    const items = groups[0].items
    const n = items.length
    items.forEach((idx, k) => {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2
      const r = (c.mobile ? 1.35 : 2.1) + (k % 3) * (c.mobile ? 0.8 : 1.2)
      const ox = c.mobile ? 0 : c.side * 2.6
      targets[idx] = T({
        x: ox + Math.cos(a) * r * -c.side, y: Math.sin(a) * r - (c.mobile ? 0.6 : 0.5), z: Z0 + (k % 3) * 0.15,
        rz: a + Math.PI / 2, h: c.mobile ? 0.68 : 0.98,
      })
    })
    anchors.push({ x: 0, y: 0 }) // camera stays centred; the wheel sits beside the text
    return { targets, anchors, width: 0 }
  }

  const cw = c.mobile ? 1.55 : 2.3
  const ch = c.mobile ? 1.35 : 1.9
  const gap = c.mobile ? 1.6 : 2.6
  let cursor = 0
  groups.forEach((g) => {
    const m = g.items.length
    const rows = Math.min(c.mobile ? 5 : 4, Math.max(1, Math.ceil(Math.sqrt(m))))
    const cols = Math.ceil(m / rows)
    const realRows = Math.ceil(m / cols)
    const grow = m <= 2 ? 1.3 : m <= 4 ? 1.12 : 1
    const top = (realRows * ch * grow) / 2 - (c.mobile ? 0.9 : 1.0)
    g.items.forEach((idx, k) => {
      const col = k % cols
      const row = Math.floor(k / cols)
      const x = cursor + (col * cw + cw / 2) * grow
      targets[idx] = T({
        x: x * c.side,
        y: top - (row * ch + ch / 2) * grow,
        z: Z0 + (rand(idx, 7) - 0.5) * 0.4,
        rz: (rand(idx, 8) - 0.5) * 0.08,
        h: (c.mobile ? 1.1 : 1.55) * grow * (0.92 + rand(idx, 9) * 0.12),
      })
    })
    const width = cols * cw * grow
    anchors.push({ x: (cursor + width / 2) * c.side, y: top + (c.mobile ? 0.5 : 0.7) })
    cursor += width + gap
  })
  return { targets, anchors, width: cursor - gap }
}

/** Contact: printed photos dropped in a loose pile on a table. */
export function pile(i: number, n: number, c: Ctx): Target {
  const ang = rand(i, 11) * Math.PI * 2
  const rad = Math.sqrt(rand(i, 12)) * (c.mobile ? 2.2 : 2.8)
  const cx = c.mobile ? 0 : c.side * 4.2
  return T({
    x: cx + Math.cos(ang) * rad * 1.3,
    y: -2 + (i / n) * 0.35,
    z: Z0 + Math.sin(ang) * rad,
    rx: -Math.PI / 2,
    rz: (rand(i, 13) - 0.5) * 1.6,
    h: c.mobile ? 1.15 : 1.5,
    border: 1,
    dim: c.mobile ? 0.45 : 0,
  })
}
