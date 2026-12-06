import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { photos, groupPhotos } from '../data/photos'
import { live, useStore } from '../store'
import { atlasPromise, isMobile } from './atlas'
import { archiveLayout, cloud, globe, pile, ring, Z0, type Ctx, type Target } from './layouts'

// The whole photo world: one InstancedMesh, one atlas texture → one draw call.

const vert = /* glsl */ `
  attribute vec4 aRect;
  attribute vec4 aFx;      // x hover, y dim, z border, w seed
  attribute float aAspect;
  uniform float uBend;
  uniform float uTime;
  varying vec2 vUv;
  varying vec4 vRect;
  varying vec4 vFx;
  varying float vAspect;
  varying float vDepth;
  void main(){
    vUv = uv; vRect = aRect; vFx = aFx; vAspect = aAspect;
    vec3 p = position;
    // paper-like flex: velocity bends the photo, hover lifts it
    p.z += sin(uv.x * 3.14159) * uBend * (0.6 + aFx.w * 0.6);
    p.z += sin(uv.y * 3.14159 + uTime * 2.0 + aFx.w * 6.0) * 0.015;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`

const frag = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uBg;
  uniform vec2 uFog;
  varying vec2 vUv;
  varying vec4 vRect;
  varying vec4 vFx;
  varying float vAspect;
  varying float vDepth;

  float roundBox(vec2 p, vec2 b, float r){
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main(){
    // printed-photo paper border (equal thickness on all sides)
    float bw = vFx.z * 0.055;
    vec2 b = vec2(bw / vAspect, bw);
    vec2 inner = (vUv - b) / (1.0 - 2.0 * b);
    vec3 col = texture2D(uAtlas, vRect.xy + clamp(inner, 0.002, 0.998) * vRect.zw).rgb;
    bool onPaper = any(lessThan(inner, vec2(0.0))) || any(greaterThan(inner, vec2(1.0)));
    if (onPaper) col = vec3(0.957, 0.937, 0.902);

    col *= 1.0 + vFx.x * 0.14;
    vec2 c = vUv - 0.5;
    col *= 1.0 - dot(c, c) * 0.28;

    col = mix(col, uBg, vFx.y);
    float fog = smoothstep(uFog.x, uFog.y, vDepth);
    col = mix(col, uBg, fog);

    float sd = roundBox((vUv - 0.5) * vec2(vAspect, 1.0), vec2(vAspect, 1.0) * 0.5, 0.035 * (1.0 - vFx.z * 0.7));
    float a = 1.0 - smoothstep(-0.006, 0.006, sd);
    a *= smoothstep(0.35, 2.2, vDepth); // fade out as the camera flies through
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }
`

type Cur = { pos: THREE.Vector3; rot: THREE.Euler; h: number; dim: number; border: number; hover: number }

export default function Photos() {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { camera, size } = useThree()
  const lang = useStore((s) => s.lang)
  const sort = useStore((s) => s.sort)
  const scene = useStore((s) => s.scene)
  const n = photos.length

  useEffect(() => {
    atlasPromise.then(setTex)
  }, [])

  const groups = useMemo(() => groupPhotos(sort, lang), [sort, lang])

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 10, 10)
    const rect = new Float32Array(n * 4)
    const asp = new Float32Array(n)
    const fx = new Float32Array(n * 4)
    photos.forEach((p, i) => {
      rect.set(p.rect, i * 4)
      asp[i] = p.w / p.h
      fx[i * 4 + 3] = Math.random()
    })
    g.setAttribute('aRect', new THREE.InstancedBufferAttribute(rect, 4))
    g.setAttribute('aAspect', new THREE.InstancedBufferAttribute(asp, 1))
    const fxAttr = new THREE.InstancedBufferAttribute(fx, 4)
    fxAttr.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aFx', fxAttr)
    return g
  }, [n])

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uAtlas: { value: null },
          uBend: { value: 0 },
          uTime: { value: 0 },
          uBg: { value: new THREE.Color('#15110e') },
          uFog: { value: new THREE.Vector2(14, 34) },
        },
      }),
    [],
  )
  useEffect(() => {
    if (tex) mat.uniforms.uAtlas.value = tex
  }, [tex, mat])

  // current (damped) state per photo; start scattered deep in the tunnel
  const cur = useMemo<Cur[]>(
    () =>
      photos.map((_, i) => ({
        pos: new THREE.Vector3((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 20, -40 - i),
        rot: new THREE.Euler(0, 0, 0, 'YXZ'),
        h: 0.01, dim: 1, border: 0, hover: 0,
      })),
    [],
  )
  const dummy = useMemo(() => {
    const o = new THREE.Object3D()
    o.rotation.order = 'YXZ'
    return o
  }, [])

  // archive layout depends on groups/viewport; anchors also feed the labels
  const mobile = isMobile || size.width < 760
  const side: 1 | -1 = lang === 'he' ? -1 : 1
  const archive = useMemo(() => archiveLayout(groups, photos, { t: 0, p: 0, mobile, side }), [groups, mobile, side])

  useEffect(() => {
    live.panMax = archive.anchors.length > 1 ? Math.abs(archive.anchors[archive.anchors.length - 1].x - archive.anchors[0].x) : 0
    live.pan = Math.min(live.pan, live.panMax)
    live.archiveStart = archive.anchors[0]?.x ?? 0
    live.anchors = archive.anchors
  }, [archive])

  const fxAttr = geo.getAttribute('aFx') as THREE.InstancedBufferAttribute
  const tgt = useRef<Target[]>([])

  useFrame((state, dt) => {
    if (!mesh.current) return
    const t = state.clock.elapsedTime
    const ctx: Ctx = { t, p: live.progress[scene], mobile, side }
    const u = mat.uniforms
    u.uTime.value = t
    u.uBend.value = THREE.MathUtils.damp(u.uBend.value, THREE.MathUtils.clamp(live.velocity * 0.00045, -0.6, 0.6), 4, dt)

    // fog per scene: long in the tunnel, gentle elsewhere
    const fogNear = scene === 'intro' ? 10 : 18
    const fogFar = scene === 'intro' ? 30 : 46
    u.uFog.value.x = THREE.MathUtils.damp(u.uFog.value.x, fogNear, 2, dt)
    u.uFog.value.y = THREE.MathUtils.damp(u.uFog.value.y, fogFar, 2, dt)

    for (let i = 0; i < n; i++) {
      let target: Target
      if (scene === 'intro') target = cloud(i, n, ctx)
      else if (scene === 'about') target = globe(i, n, ctx)
      else if (scene === 'services') target = ring(i, n, ctx)
      else if (scene === 'archive') target = archive.targets[i]
      else target = pile(i, n, ctx)
      tgt.current[i] = target

      const c = cur[i]
      const seed = fxAttr.array[i * 4 + 3] as number
      const lam = 2.2 + seed * 2.2 // per-photo speed → organic, staggered morphs
      const hovered = live.hovered === i
      c.hover = THREE.MathUtils.damp(c.hover, hovered ? 1 : 0, 10, dt)
      c.pos.x = THREE.MathUtils.damp(c.pos.x, target.x, lam, dt)
      c.pos.y = THREE.MathUtils.damp(c.pos.y, target.y, lam, dt)
      c.pos.z = THREE.MathUtils.damp(c.pos.z, target.z + c.hover * 0.5, lam, dt)
      c.rot.x = THREE.MathUtils.damp(c.rot.x, target.rx, lam, dt)
      c.rot.y = dampAngle(c.rot.y, target.ry, lam, dt)
      c.rot.z = dampAngle(c.rot.z, target.rz * (1 - c.hover), lam, dt)
      c.h = THREE.MathUtils.damp(c.h, target.h * (1 + c.hover * 0.08), lam, dt)
      c.dim = THREE.MathUtils.damp(c.dim, hovered ? 0 : target.dim, 3, dt)
      c.border = THREE.MathUtils.damp(c.border, target.border, 3, dt)

      const asp = photos[i].w / photos[i].h
      dummy.position.copy(c.pos)
      dummy.rotation.copy(c.rot)
      dummy.scale.set(c.h * asp, c.h, 1)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      fxAttr.array[i * 4] = c.hover
      fxAttr.array[i * 4 + 1] = c.dim
      fxAttr.array[i * 4 + 2] = c.border
    }
    // archive labels: project anchors to screen and move the DOM labels
    const els = live.labelEls
    for (let k = 0; k < els.length; k++) {
      const el = els[k]
      const a = live.anchors[k]
      if (!el) continue
      if (scene !== 'archive' || !a) { el.style.opacity = '0'; continue }
      proj.set(a.x, a.y, Z0).project(camera)
      const sx = (proj.x * 0.5 + 0.5) * size.width
      const sy = (-proj.y * 0.5 + 0.5) * size.height
      const vis = proj.z < 1 && sx > -200 && sx < size.width + 200
      el.style.opacity = vis ? '1' : '0'
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`
    }
    mesh.current.instanceMatrix.needsUpdate = true
    fxAttr.needsUpdate = true
    mesh.current.computeBoundingSphere() // keep raycasting accurate as photos move
  })

  const interactive = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    const el = e.nativeEvent.target as HTMLElement | null
    return !el?.closest('a, button, input, textarea, select, label, [data-no-world]') && !useStore.getState().focus
  }

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.instanceId == null || !interactive(e)) return
    e.stopPropagation()
    live.hovered = e.instanceId
  }
  const onOut = () => (live.hovered = -1)
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.instanceId == null || !interactive(e) || live.dragged) return
    e.stopPropagation()
    const i = e.instanceId
    // open within the group the photo belongs to (archive) or the whole world
    const group = scene === 'archive' ? groups.find((g) => g.items.includes(i))?.items ?? [i] : photos.map((_, k) => k)
    useStore.getState().setFocus({ index: i, group, from: screenRect(i, mesh.current!, camera, size) })
    live.hovered = -1
  }

  return (
    <>
      <instancedMesh
        ref={mesh}
        args={[geo, mat, n]}
        frustumCulled={false}
        visible={!!tex}
        onPointerMove={onMove}
        onPointerOut={onOut}
        onClick={onClick}
      />
    </>
  )
}

const proj = new THREE.Vector3()

function dampAngle(a: number, b: number, lam: number, dt: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * (1 - Math.exp(-lam * dt))
}

// Project a photo's four corners to get its on-screen rectangle (for the lightbox FLIP).
const v = new THREE.Vector3()
const m = new THREE.Matrix4()
function screenRect(i: number, mesh: THREE.InstancedMesh, camera: THREE.Camera, size: { width: number; height: number }) {
  mesh.getMatrixAt(i, m)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [cx, cy] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
    v.set(cx, cy, 0).applyMatrix4(m).project(camera)
    const sx = (v.x * 0.5 + 0.5) * size.width
    const sy = (-v.y * 0.5 + 0.5) * size.height
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy)
  }
  return new DOMRect(x0, y0, x1 - x0, y1 - y0)
}
