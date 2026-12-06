// Builds everything the photo world needs from ./photos-src:
//   public/photos/<id>.webp        full size for the lightbox (max 1800px)
//   public/atlas/atlas-hi.webp     all photos packed in one texture (cell 512px)  → desktop
//   public/atlas/atlas-lo.webp     same layout at half size (cell 256px)          → mobile
//   src/data/photos.json           id, tags, size, atlas rect, dominant colour
// One atlas = one texture = the whole 3D world renders in a single draw call.
//
// usage: npm run photos            (reads photos-src/*.jpg|png|webp + photos-src/tags.json)
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'

const SRC = process.argv[2] || 'photos-src'
const CELL = 512
const PAD = 6
const tags = JSON.parse(fs.readFileSync(path.join(SRC, 'tags.json'), 'utf8'))
const files = fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()

fs.mkdirSync('public/photos', { recursive: true })
fs.mkdirSync('public/atlas', { recursive: true })

const cols = Math.ceil(Math.sqrt(files.length))
const rows = Math.ceil(files.length / cols)
const W = cols * CELL
const H = rows * CELL

const toHsl = ({ r, g, b }) => {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}
const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')

const photos = []
const composites = []
for (const [i, f] of files.entries()) {
  const id = f.replace(/\.[^.]+$/, '')
  const t = tags[id]
  if (!t) console.warn(`! no tags for ${id} – add it to tags.json`)
  const img = sharp(path.join(SRC, f)).rotate()
  const meta = await img.metadata()
  const [w, h] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height]

  await img.clone().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/photos/${id}.webp`)

  // fit inside the cell
  const s = (CELL - PAD * 2) / Math.max(w, h)
  const cw = Math.round(w * s), ch = Math.round(h * s)
  const cx = (i % cols) * CELL + Math.round((CELL - cw) / 2)
  const cy = Math.floor(i / cols) * CELL + Math.round((CELL - ch) / 2)
  composites.push({ input: await img.clone().resize(cw, ch).toBuffer(), left: cx, top: cy })

  // perceived colour: hue = circular mean weighted by chroma, so grey/white areas don't dominate
  const { data } = await img.clone().resize(40, 40, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let hx = 0, hy = 0, wsum = 0, lsum = 0, ssum = 0, n = 0, rs = 0, gs = 0, bs = 0
  for (let k = 0; k < data.length; k += 3) {
    const px = { r: data[k], g: data[k + 1], b: data[k + 2] }
    const [ph, ps, pl] = toHsl(px)
    const wgt = ps * (1 - Math.abs(2 * pl - 1))
    hx += Math.cos(ph * 2 * Math.PI) * wgt; hy += Math.sin(ph * 2 * Math.PI) * wgt
    wsum += wgt; lsum += pl; ssum += ps * (1 - Math.abs(2 * pl - 1)); n++
    rs += px.r * wgt; gs += px.g * wgt; bs += px.b * wgt
  }
  const hue = ((Math.atan2(hy, hx) / (2 * Math.PI)) + 1) % 1
  const sat = ssum / n, light = lsum / n
  const dominant = wsum > 0
    ? { r: Math.round(rs / wsum), g: Math.round(gs / wsum), b: Math.round(bs / wsum) }
    : { r: Math.round(light * 255), g: Math.round(light * 255), b: Math.round(light * 255) }

  photos.push({
    id,
    type: t?.type ?? id.split('-')[0],
    event: t?.event ?? 'more',
    topics: t?.topics ?? [],
    w, h,
    // uv rect (x, y, w, h); y measured from the bottom because textures are flipped
    rect: [cx / W, 1 - (cy + ch) / H, cw / W, ch / H].map((v) => +v.toFixed(5)),
    color: hex(dominant),
    hue: +hue.toFixed(3), sat: +sat.toFixed(3), light: +light.toFixed(3),
  })
}

const atlas = sharp({ create: { width: W, height: H, channels: 3, background: '#15110e' } }).composite(composites)
const buf = await atlas.png().toBuffer()
await sharp(buf).webp({ quality: 82 }).toFile('public/atlas/atlas-hi.webp')
await sharp(buf).resize(W / 2, H / 2).webp({ quality: 80 }).toFile('public/atlas/atlas-lo.webp')

fs.writeFileSync('src/data/photos.json', JSON.stringify(photos, null, 1))
console.log(`✓ ${photos.length} photos · atlas ${W}×${H}`)
