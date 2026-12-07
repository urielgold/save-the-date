import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { featured } from '../data/photos'
import { useStore } from '../lib/store'
import { scroll } from '../lib/scroll'

THREE.ColorManagement.enabled = false

// A curved gallery wall in WebGL: two rows of photos glide past in opposite directions
// on the inside of a cylinder. Nothing to operate — it moves by itself, speeds up with
// page scroll, pauses on hover, and any photo opens in the viewer. Dragging is optional.
// All photos come from one atlas texture → one draw call.

const mobile = typeof window !== 'undefined' && matchMedia('(max-width: 760px)').matches
const atlasUrl = `/atlas/${mobile ? 'atlas-lo' : 'atlas-hi'}.webp`

const vert = /* glsl */ `
  attribute vec4 aRect;
  attribute float aAspect;
  attribute float aHover;
  varying vec2 vUv;
  varying vec4 vRect;
  varying float vAspect;
  varying float vEdge;
  varying float vHover;
  void main(){
    vUv = uv; vRect = aRect; vAspect = aAspect; vHover = aHover;
    vec3 p = position;
    vec4 wp = instanceMatrix * vec4(p, 1.0);
    // bend each photo onto the cylinder wall (camera sits on the axis)
    float a = atan(wp.x, -wp.z);
    float r = length((instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz);
    wp.x = sin(a) * r; wp.z = -cos(a) * r;
    vec4 clip = projectionMatrix * viewMatrix * modelMatrix * wp;
    vEdge = abs(clip.x / clip.w);
    gl_Position = clip;
  }
`
const frag = /* glsl */ `
  uniform sampler2D uAtlas;
  varying vec2 vUv;
  varying vec4 vRect;
  varying float vAspect;
  varying float vEdge;
  varying float vHover;
  float rb(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
  void main(){
    vec2 uv = (vUv - 0.5) * (1.0 - vHover * 0.06) + 0.5;
    vec3 col = texture2D(uAtlas, vRect.xy + uv * vRect.zw).rgb;
    col *= 1.0 + vHover * 0.06;
    // fade into the white page toward the sides
    float fade = smoothstep(1.05, 0.62, vEdge);
    col = mix(vec3(1.0), col, fade);
    float a = 1.0 - smoothstep(-0.004, 0.004, rb((vUv - 0.5) * vec2(vAspect, 1.0), vec2(vAspect, 1.0) * 0.5, 0.02));
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }
`

function Wall({ tex }: { tex: THREE.Texture }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { camera, size } = useThree()
  const n = featured.length
  const H = mobile ? 1.9 : 2.3
  const GAP = 0.28
  const ROWS = 2
  const per = Math.ceil(n / ROWS)
  const st = useRef({ a: [0, 0], vel: 0, hovered: -1, dragging: false, lastX: 0, dragV: 0, moved: 0 })

  // place photos along each row, computing the radius so a row wraps exactly once
  const layout = useMemo(() => {
    const rows = Array.from({ length: ROWS }, (_, r) => featured.slice(r * per, (r + 1) * per))
    return rows.map((row, r) => {
      const widths = row.map((p) => (H * p.w) / p.h)
      const total = widths.reduce((s, w) => s + w + GAP, 0)
      const R = total / (Math.PI * 2)
      let acc = 0
      const items = row.map((_, k) => {
        const w = widths[k]
        const ang = (acc + w / 2) / R
        acc += w + GAP
        return { idx: r * per + k, w, ang, R }
      })
      return { items, R, y: (r - (ROWS - 1) / 2) * (H + 0.32) }
    })
  }, [per, H])

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 16, 1)
    const rect = new Float32Array(n * 4)
    const asp = new Float32Array(n)
    featured.forEach((p, i) => { rect.set(p.rect!, i * 4); asp[i] = p.w / p.h })
    g.setAttribute('aRect', new THREE.InstancedBufferAttribute(rect, 4))
    g.setAttribute('aAspect', new THREE.InstancedBufferAttribute(asp, 1))
    const hv = new THREE.InstancedBufferAttribute(new Float32Array(n), 1)
    hv.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aHover', hv)
    return g
  }, [n])
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide, uniforms: { uAtlas: { value: tex } } }), [tex])
  const hover = useMemo(() => new Float32Array(n), [n])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    camera.position.set(0, 0, 0)
    camera.lookAt(0, 0, -1)
    ;(camera as THREE.PerspectiveCamera).fov = size.width < 760 ? 30 : 34
    camera.updateProjectionMatrix()
  }, [camera, size.width])

  useFrame((_, dt) => {
    const s = st.current
    const v = scroll.velocity
    s.vel = THREE.MathUtils.damp(s.vel, Math.min(Math.abs(v) * 0.004, 0.5), 3, dt)
    const base = (s.hovered >= 0 ? 0.004 : 0.035) + s.vel
    layout.forEach((row, r) => {
      const dir = r % 2 ? -1 : 1
      if (!s.dragging) s.a[r] += dir * base * dt * (10 / row.R) + s.dragV * dt * (r % 2 ? 0.8 : 1)
      row.items.forEach((it) => {
        const a = it.ang + s.a[r]
        hover[it.idx] = THREE.MathUtils.damp(hover[it.idx], s.hovered === it.idx ? 1 : 0, 10, dt)
        const lift = hover[it.idx] * 0.35
        const R = row.R - lift
        dummy.position.set(Math.sin(a) * R, row.y, -Math.cos(a) * R)
        dummy.rotation.set(0, -a, 0)
        dummy.scale.set(it.w, H, 1)
        dummy.updateMatrix()
        mesh.current!.setMatrixAt(it.idx, dummy.matrix)
      })
    })
    s.dragV = THREE.MathUtils.damp(s.dragV, 0, 3, dt)
    mesh.current!.instanceMatrix.needsUpdate = true
    const hv = geo.getAttribute('aHover') as THREE.InstancedBufferAttribute
    ;(hv.array as Float32Array).set(hover)
    hv.needsUpdate = true
    mesh.current!.computeBoundingSphere()
  })

  // optional drag
  const onDown = (e: ThreeEvent<PointerEvent>) => { st.current.dragging = true; st.current.lastX = e.clientX; st.current.moved = 0 }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const s = st.current
      if (!s.dragging) return
      const dx = e.clientX - s.lastX
      s.lastX = e.clientX
      s.moved += Math.abs(dx)
      s.a[0] += dx * 0.0016; s.a[1] -= dx * 0.0012
      s.dragV = dx * 0.06
    }
    const up = () => { st.current.dragging = false }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  }, [])

  const open = useStore((s) => s.open)
  return (
    <instancedMesh
      ref={mesh}
      args={[geo, mat, n]}
      frustumCulled={false}
      onPointerDown={onDown}
      onPointerMove={(e) => { e.stopPropagation(); if (e.instanceId != null) { st.current.hovered = e.instanceId; document.body.style.cursor = 'pointer' } }}
      onPointerOut={() => { st.current.hovered = -1; document.body.style.cursor = '' }}
      onClick={(e) => {
        if (e.instanceId == null || st.current.moved > 8) return
        open(featured, e.instanceId)
      }}
    />
  )
}

export default function Showcase() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [tex, setTex] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px' })
    io.observe(ref.current!)
    new THREE.TextureLoader().load(atlasUrl, (t) => {
      t.colorSpace = THREE.NoColorSpace
      t.anisotropy = 4
      setTex(t)
    })
    return () => io.disconnect()
  }, [])

  return (
    <div className={`showcase ${tex ? 'is-ready' : ''}`} ref={ref}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={mobile ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: 48, near: 0.1, far: 60, position: [0, 0, 0] }}
        gl={{ antialias: true, alpha: true }}
        linear
        flat
      >
        {tex && <Wall tex={tex} />}
      </Canvas>
    </div>
  )
}
