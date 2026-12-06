import * as THREE from 'three'
import { useStore } from '../store'

// Download the photo atlas with real byte progress (drives the preloader),
// then turn it into a texture. Starts as soon as this module is imported.
export const isMobile = typeof window !== 'undefined' && (window.matchMedia('(max-width: 760px)').matches || window.matchMedia('(hover: none)').matches)

const url = `${import.meta.env.BASE_URL}atlas/${isMobile ? 'atlas-lo' : 'atlas-hi'}.webp`

async function load(): Promise<THREE.Texture> {
  const res = await fetch(url)
  const total = Number(res.headers.get('content-length')) || (isMobile ? 470_000 : 1_500_000)
  const reader = res.body?.getReader()
  let blob: Blob
  if (reader) {
    const chunks: BlobPart[] = []
    let got = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value as BlobPart)
      got += value.length
      useStore.getState().setLoaded(Math.min(got / total, 0.99))
    }
    blob = new Blob(chunks, { type: 'image/webp' })
  } else {
    blob = await res.blob()
  }
  const img = new Image()
  img.src = URL.createObjectURL(blob)
  await img.decode()
  const tex = new THREE.Texture(img)
  tex.colorSpace = THREE.NoColorSpace
  tex.anisotropy = 4
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.needsUpdate = true
  useStore.getState().setLoaded(1)
  return tex
}

export const atlasPromise = load()
