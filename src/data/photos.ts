import raw from './photos.json'
import { events, topics, types, type Lang, type SortMode } from './content'

export type Photo = {
  id: string
  type: string
  event: string
  topics: string[]
  w: number
  h: number
  rect: [number, number, number, number]
  color: string
  hue: number
  sat: number
  light: number
}

export const photos = raw as Photo[]
const base = import.meta.env.BASE_URL
export const photoSrc = (id: string) => `${base}photos/${id}.webp`

export type Group = { key: string; label: string; note?: string; items: number[] }

// Group photo indices by the chosen sort mode. A photo with several topics
// appears under its first topic so every photo exists exactly once in the world.
export function groupPhotos(mode: SortMode, lang: Lang): Group[] {
  if (mode === 'color') {
    const items = photos.map((_, i) => i).sort((a, b) => photos[a].hue - photos[b].hue)
    return [{ key: 'color', label: '', items }]
  }
  const dictFor = mode === 'event' ? events : mode === 'topic' ? topics : types
  const keyOf = (p: Photo) => (mode === 'event' ? p.event : mode === 'topic' ? p.topics[0] ?? 'details' : p.type)
  const order = Object.keys(dictFor)
  const map = new Map<string, number[]>()
  photos.forEach((p, i) => {
    const k = keyOf(p)
    if (!map.has(k)) map.set(k, [])
    map.get(k)!.push(i)
  })
  return order
    .filter((k) => map.has(k))
    .map((k) => {
      const d = dictFor[k] as { he: string; en: string; note?: { he: string; en: string } }
      return { key: k, label: d[lang], note: d.note?.[lang], items: map.get(k)! }
    })
}
