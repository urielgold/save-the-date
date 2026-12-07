// Builds the gallery from ./photos-src (files named <category>-<nnn>.jpg|png|webp,
// category = wedding | mitzvah | concept):
//   public/photos/<id>.webp      1600px – lightbox
//   public/photos/<id>-sm.webp   640px  – grids
//   public/atlas/atlas-{hi,lo}.webp  featured photos packed in one texture for the WebGL strip
//   src/data/photos.json          id, category, size, dominant colour, atlas rect (featured only)
// Also optimises the site images in ./site-src → public/site/*.webp
//
// usage: npm run photos
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'

const SRC = 'photos-src'
const FEATURED_PER_CAT = 16
const CELL = 512
const PAD = 6

fs.mkdirSync('public/photos', { recursive: true })
fs.mkdirSync('public/atlas', { recursive: true })
fs.mkdirSync('src/data', { recursive: true })

const files = fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
const cats = ['wedding', 'mitzvah', 'concept']

// pick featured photos evenly across each category
const featured = new Set()
for (const c of cats) {
  const list = files.filter((f) => f.startsWith(c + '-'))
  const step = list.length / FEATURED_PER_CAT
  for (let k = 0; k < Math.min(FEATURED_PER_CAT, list.length); k++) featured.add(list[Math.floor(k * step)])
}

const fcount = featured.size
const cols = Math.ceil(Math.sqrt(fcount))
const rows = Math.ceil(fcount / cols)
const W = cols * CELL
const H = rows * CELL

const photos = []
const composites = []
let fi = 0
for (const f of files) {
  const id = f.replace(/\.[^.]+$/, '')
  const cat = id.split('-')[0]
  const img = sharp(path.join(SRC, f)).rotate()
  const meta = await img.metadata()
  const [w, h] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height]

  await img.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toFile(`public/photos/${id}.webp`)
  await img.clone().resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true }).webp({ quality: 70 }).toFile(`public/photos/${id}-sm.webp`)
  const { dominant } = await img.clone().resize(32, 32, { fit: 'cover' }).stats()
  const color = '#' + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, '0')).join('')

  const entry = { id, cat, w, h, color }
  if (featured.has(f)) {
    const s = (CELL - PAD * 2) / Math.max(w, h)
    const cw = Math.round(w * s), ch = Math.round(h * s)
    const cx = (fi % cols) * CELL + Math.round((CELL - cw) / 2)
    const cy = Math.floor(fi / cols) * CELL + Math.round((CELL - ch) / 2)
    composites.push({ input: await img.clone().resize(cw, ch).toBuffer(), left: cx, top: cy })
    entry.rect = [cx / W, 1 - (cy + ch) / H, cw / W, ch / H].map((v) => +v.toFixed(5))
    fi++
  }
  photos.push(entry)
}

const buf = await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite(composites).png().toBuffer()
await sharp(buf).webp({ quality: 80 }).toFile('public/atlas/atlas-hi.webp')
await sharp(buf).resize(W / 2, H / 2).webp({ quality: 78 }).toFile('public/atlas/atlas-lo.webp')
fs.writeFileSync('src/data/photos.json', JSON.stringify(photos))

// site images (hero, header bands, portraits…)
if (fs.existsSync('site-src')) {
  fs.mkdirSync('public/site', { recursive: true })
  for (const f of fs.readdirSync('site-src')) {
    const id = f.replace(/\.[^.]+$/, '')
    const max = id.startsWith('logo') ? 900 : 2000
    await sharp(path.join('site-src', f)).rotate().resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: id.startsWith('logo') ? 90 : 78, alphaQuality: 100 }).toFile(`public/site/${id}.webp`)
  }
}
console.log(`✓ ${photos.length} photos (${fcount} featured) · atlas ${W}×${H}`)
