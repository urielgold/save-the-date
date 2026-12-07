import { create } from 'zustand'
import type { Photo } from '../data/photos'

type State = {
  lightbox: { list: Photo[]; index: number; from?: DOMRect } | null
  open: (list: Photo[], index: number, from?: DOMRect) => void
  close: () => void
}

export const useStore = create<State>((set) => ({
  lightbox: null,
  open: (list, index, from) => set({ lightbox: { list, index, from } }),
  close: () => set({ lightbox: null }),
}))
