import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { live, useStore } from '../store'
import { isMobile } from './atlas'
import { TUNNEL, Z0 } from './layouts'
import Photos from './Photos'

// Colours are authored in sRGB and shown as-is.
THREE.ColorManagement.enabled = false

/** Moves the camera between scene viewpoints, with pointer parallax. */
function CameraRig() {
  const { camera, size } = useThree()
  const scene = useStore((s) => s.scene)
  const lang = useStore((s) => s.lang)
  const look = useRef(new THREE.Vector3(0, 0, -10))
  const pos = useRef(new THREE.Vector3(0, 0, 6))
  const mob = isMobile || size.width < 760
  const side = lang === 'he' ? -1 : 1

  useFrame((_, dt) => {
    const p = live.progress
    const tp = new THREE.Vector3()
    const tl = new THREE.Vector3()
    if (scene === 'intro') {
      const z = 6 - p.intro * TUNNEL
      tp.set(0, 0, z)
      tl.set(0, 0, z - 10)
    } else if (scene === 'about') {
      tp.set(0, 0, Z0 + (mob ? 15 : 13))
      tl.set(0, mob ? 1 : 0, Z0)
    } else if (scene === 'services') {
      tp.set(0, 0, Z0)
      tl.set(0, 0, Z0 - 10)
    } else if (scene === 'archive') {
      // pan along the clusters; start centred on the first one
      const first = live.archiveStart
      const x = first + side * live.panCurrent
      tp.set(x, 0, Z0 + (mob ? 17 : 13.5))
      tl.set(x, 0, Z0)
    } else {
      tp.set(0, mob ? 7.5 : 6.2, Z0 + (mob ? 9 : 8))
      tl.set(mob ? 0 : side * 1.2, -2, Z0)
    }
    // pointer parallax
    tp.x += live.pointer.x * (scene === 'archive' ? 0.25 : 0.6)
    tp.y += live.pointer.y * (scene === 'archive' ? 0.15 : 0.35)

    const lam = scene === 'intro' ? 6 : 2.4
    pos.current.x = THREE.MathUtils.damp(pos.current.x, tp.x, lam, dt)
    pos.current.y = THREE.MathUtils.damp(pos.current.y, tp.y, lam, dt)
    pos.current.z = THREE.MathUtils.damp(pos.current.z, tp.z, lam, dt)
    look.current.x = THREE.MathUtils.damp(look.current.x, tl.x, lam, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, tl.y, lam, dt)
    look.current.z = THREE.MathUtils.damp(look.current.z, tl.z, lam, dt)
    camera.position.copy(pos.current)
    camera.lookAt(look.current)

    live.panCurrent = THREE.MathUtils.damp(live.panCurrent, live.pan, 5, dt)
  })
  return null
}

/** Drifting gold dust along the whole journey (GPU animated points). */
function Dust({ count }: { count: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 34
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20
      pos[i * 3 + 2] = 12 - Math.random() * 120
      seed[i] = Math.random()
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [count])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 1.5) } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime; uniform float uPx;
          varying float vA;
          void main(){
            vec3 p = position;
            p.x += sin(uTime * 0.15 + aSeed * 40.0) * 0.6;
            p.y += cos(uTime * 0.12 + aSeed * 30.0) * 0.5 + sin(uTime*0.05)*0.3;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (6.0 + aSeed * 10.0) * uPx / -mv.z;
            vA = (0.35 + 0.65 * sin(uTime * (0.6 + aSeed) + aSeed * 20.0) * 0.5 + 0.5) * smoothstep(60.0, 8.0, -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying float vA;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(vec3(0.85, 0.7, 0.45) * a, a * vA * 0.7);
          }`,
      }),
    [],
  )
  useFrame((s) => (mat.uniforms.uTime.value = s.clock.elapsedTime))
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

export default function World() {
  const focus = useStore((s) => s.focus)
  return (
    <div className="world" aria-hidden>
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.6]}
        frameloop={focus ? 'demand' : 'always'}
        camera={{ fov: 45, near: 0.1, far: 140, position: [0, 0, 6] }}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' }}
        linear
        flat
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
        onCreated={({ gl }) => gl.setClearColor('#15110e')}
      >
        <CameraRig />
        <Dust count={isMobile ? 260 : 700} />
        <Photos />
      </Canvas>
    </div>
  )
}
