import raw from './photos.json'
import postsRaw from './posts.json'

export type Photo = { id: string; cat: 'wedding' | 'mitzvah' | 'concept'; w: number; h: number; color: string; rect?: [number, number, number, number] }
export type Post = { slug: string; title: string; cover: string; blocks: { t: 'p' | 'h' | 'li'; x: string }[] }

export const photos = raw as Photo[]
export const posts = postsRaw as Post[]
export const featured = photos.filter((p) => p.rect)
export const byCat = (cat: Photo['cat']) => photos.filter((p) => p.cat === cat)

export const full = (id: string) => `/photos/${id}.webp`
export const thumb = (id: string) => `/photos/${id}-sm.webp`
export const site = (name: string) => `/site/${name}.webp`
