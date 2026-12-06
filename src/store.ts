import { create } from 'zustand'
import type { Lang, SortMode } from './data/content'

export type Scene = 'intro' | 'about' | 'services' | 'archive' | 'contact'

type State = {
  lang: Lang
  setLang: (l: Lang) => void
  ready: boolean
  setReady: () => void
  loaded: number // 0..1 atlas download progress
  setLoaded: (v: number) => void
  scene: Scene
  setScene: (s: Scene) => void
  sort: SortMode
  setSort: (m: SortMode) => void
  focus: { index: number; group: number[]; from?: DOMRect } | null
  setFocus: (f: State['focus']) => void
}

const savedLang = (() => {
  try {
    return (localStorage.getItem('lang') as Lang) || 'he'
  } catch {
    return 'he'
  }
})()

export const useStore = create<State>((set) => ({
  lang: savedLang,
  setLang: (lang) => {
    try { localStorage.setItem('lang', lang) } catch { /* ignore */ }
    set({ lang })
  },
  ready: false,
  setReady: () => set({ ready: true }),
  loaded: 0,
  setLoaded: (loaded) => set({ loaded }),
  scene: 'intro',
  setScene: (scene) => set({ scene }),
  sort: 'event',
  setSort: (sort) => set({ sort }),
  focus: null,
  setFocus: (focus) => set({ focus }),
}))

// Fast-changing values read every frame by the WebGL world, kept out of React.
export const live = {
  progress: { intro: 0, about: 0, services: 0, archive: 0, contact: 0 } as Record<Scene, number>,
  pan: 0, // archive horizontal pan target (world units)
  panMax: 0,
  panCurrent: 0,
  archiveStart: 0, // x of the first cluster
  anchors: [] as { x: number; y: number }[], // archive label anchors (world)
  labelEls: [] as (HTMLElement | null)[], // DOM labels positioned every frame
  pointer: { x: 0, y: 0 },
  hovered: -1,
  velocity: 0, // page scroll velocity
  dragged: false, // true right after an archive drag (suppresses click)
}
