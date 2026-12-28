import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { apiTracks, creatorPlatforms, faces, packs, playbooks, studio } from '../data/content'
import { createFaceTexture, createStudioRenderer } from '../lib/studio3d'
import type { FaceId, Lang } from '../types'
import './cube.css'

type Angles = [number, number]
const pose: Record<FaceId, Angles> = {
  packs: [0, 0],
  kits: [0, -Math.PI / 2],
  apis: [0, Math.PI],
  digest: [0, Math.PI / 2],
  playbooks: [Math.PI / 2, 0],
  studio: [-Math.PI / 2, 0]
}
const home: Angles = [0.46, -0.64]
const clamp = (x: number, max: number) => Math.min(max, Math.max(-max, x))
const nearestAngle = (cur: number, target: number) =>
  target + Math.PI * 2 * Math.round((cur - target) / (Math.PI * 2))

const faceTransforms: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
  { pos: [0, 0, 1.158], rot: [0, 0, 0] }, // packs (front)
  { pos: [1.158, 0, 0], rot: [0, Math.PI / 2, 0] }, // kits (right)
  { pos: [0, 0, -1.158], rot: [0, Math.PI, 0] }, // apis (back)
  { pos: [-1.158, 0, 0], rot: [0, -Math.PI / 2, 0] }, // digest (left)
  { pos: [0, 1.158, 0], rot: [-Math.PI / 2, 0, 0] }, // playbooks (top)
  { pos: [0, -1.158, 0], rot: [Math.PI / 2, 0, 0] } // studio (bottom)
]

function getMeasures(lang: Lang) {
  const totalApis =
    apiTracks[lang].text.length + apiTracks[lang].image.length + apiTracks[lang].video.length
  return lang === 'zh'
    ? [
        `${packs.items.length} 可用 · ${packs.roadmap.length} 规划`,
        '2 原创盒',
        `3 轨 ${totalApis} 家`,
        '每日 1 期',
        `${creatorPlatforms.length} 平台自检`,
        `${studio.samples.length} 件样板`
      ]
    : [
        `${packs.items.length} LIVE`,
        '2 KITS',
        `3 TRACKS · ${totalApis}`,
        'DAILY',
        `${playbooks.length} GUIDES`,
        `${studio.samples.length} SAMPLES`
      ]
}

function getFacingFace(rx: number, ry: number): FaceId {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'XYZ'))
  const dirs: Array<[FaceId, THREE.Vector3]> = [
    ['packs', new THREE.Vector3(0, 0, 1)],
    ['kits', new THREE.Vector3(1, 0, 0)],
    ['apis', new THREE.Vector3(0, 0, -1)],
    ['digest', new THREE.Vector3(-1, 0, 0)],
    ['playbooks', new THREE.Vector3(0, 1, 0)],
    ['studio', new THREE.Vector3(0, -1, 0)]
  ]
  let best: FaceId = 'packs'
  let maxZ = -Infinity
  for (const [id, v] of dirs) {
    v.applyQuaternion(q)
    if (v.z > maxZ) {
      maxZ = v.z
      best = id
    }
  }
  return best
}

type Props = {
  lang: Lang
  target: FaceId | null
  reset: number
  reduced: boolean
  onSelect: (id: FaceId) => void
  onFace: (id: FaceId) => void
  interact: () => void
}

export default function CubeScene({
  lang,
  target,
  reset,
  reduced,
  onSelect,
  onFace,
  interact
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const onSelectRef = useRef(onSelect)
  const onFaceRef = useRef(onFace)
  const interactRef = useRef(interact)
  onSelectRef.current = onSelect
  onFaceRef.current = onFace
  interactRef.current = interact

  const stateRef = useRef({
    rx: home[0],
    ry: home[1],
    vx: 0,
    vy: 0,
    targetRx: null as number | null,
    targetRy: null as number | null,
    pendingSelect: null as FaceId | null,
    hoveredId: null as FaceId | null,
    dragging: false,
    moved: false,
    pointerX: 0,
    pointerY: 0,
    lastInteract: performance.now(),
    reduced
  })
  stateRef.current.reduced = reduced

  const faceMeshesRef = useRef<THREE.Mesh[]>([])
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null)
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null)
  const coreEdgesMatRef = useRef<THREE.LineBasicMaterial | null>(null)
  const shadowMatRef = useRef<THREE.MeshBasicMaterial | null>(null)
  const lastResetRef = useRef(reset)

  useEffect(() => {
    const container = hostRef.current
    if (!container) return

    const studio = createStudioRenderer(container, 1.15)
    const scene = new THREE.Scene()
    scene.environment = studio.envTarget.texture

    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 360) / (container.clientHeight || 360),
      0.1,
      40
    )
    camera.position.set(0, 0.25, 6.2)
    camera.lookAt(0, 0, 0)

    // Studio lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.5))
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyLight.position.set(5, 6, 7)
    scene.add(keyLight)

    const rimLeft = new THREE.PointLight(0x38bdf8, 4.5, 16)
    rimLeft.position.set(-4.2, 2.4, 3.2)
    scene.add(rimLeft)

    const rimRight = new THREE.PointLight(0x818cf8, 3.8, 16)
    rimRight.position.set(4.2, -1.8, 3.0)
    scene.add(rimRight)

    // Main cube group
    const group = new THREE.Group()
    group.rotation.set(stateRef.current.rx, stateRef.current.ry, 0)
    scene.add(group)

    // Outer beveled optical glass shell
    const shellGeo = new RoundedBoxGeometry(2.26, 2.26, 2.26, 6, 0.16)
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: lang === 'zh' ? 0xf7faf7 : 0x16243a,
      metalness: 0.06,
      roughness: 0.08,
      transmission: lang === 'zh' ? 0.62 : 0.78,
      thickness: 1.25,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: lang === 'zh' ? 0.88 : 0.92
    })
    glassMatRef.current = shellMat
    const shell = new THREE.Mesh(shellGeo, shellMat)
    group.add(shell)

    // Inner suspended optical core for real refraction parallax
    const coreGeo = new RoundedBoxGeometry(0.92, 0.92, 0.92, 4, 0.1)
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: lang === 'zh' ? 0x1a6b58 : 0x38bdf8,
      emissive: lang === 'zh' ? 0x1a6b58 : 0x38bdf8,
      emissiveIntensity: lang === 'zh' ? 0.35 : 0.55,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.45
    })
    coreMatRef.current = coreMat
    const core = new THREE.Mesh(coreGeo, coreMat)
    group.add(core)

    const coreEdgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.96, 0.96, 0.96))
    const coreEdgesMat = new THREE.LineBasicMaterial({
      color: lang === 'zh' ? 0x1a6b58 : 0x38bdf8,
      transparent: true,
      opacity: 0.8
    })
    coreEdgesMatRef.current = coreEdgesMat
    const coreWire = new THREE.LineSegments(coreEdgesGeo, coreEdgesMat)
    group.add(coreWire)

    // 6 etched glass face overlays
    const planeGeo = new THREE.PlaneGeometry(2.04, 2.04)
    const faceMeshes: THREE.Mesh[] = []
    faces.forEach((face, i) => {
      const mat = new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false
      })
      const mesh = new THREE.Mesh(planeGeo, mat)
      const tf = faceTransforms[i]
      mesh.position.set(...tf.pos)
      mesh.rotation.set(...tf.rot)
      mesh.userData.faceId = face.id
      mesh.userData.basePos = new THREE.Vector3(...tf.pos)
      group.add(mesh)
      faceMeshes.push(mesh)
    })
    faceMeshesRef.current = faceMeshes

    // Soft contact shadow disc
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = 256
    shadowCanvas.height = 256
    const sctx = shadowCanvas.getContext('2d')!
    const sg = sctx.createRadialGradient(128, 128, 8, 128, 128, 120)
    sg.addColorStop(0, 'rgba(0,0,0,0.65)')
    sg.addColorStop(0.55, 'rgba(0,0,0,0.22)')
    sg.addColorStop(1, 'rgba(0,0,0,0)')
    sctx.fillStyle = sg
    sctx.fillRect(0, 0, 256, 256)
    const shadowTex = new THREE.CanvasTexture(shadowCanvas)
    const shadowGeo = new THREE.PlaneGeometry(3.4, 1.3)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: lang === 'zh' ? 0.24 : 0.72,
      depthWrite: false
    })
    shadowMatRef.current = shadowMat
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat)
    shadowDisc.rotation.x = -Math.PI / 2
    shadowDisc.position.set(0, -1.96, 0)
    scene.add(shadowDisc)

    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()

    function pickFace(clientX: number, clientY: number): FaceId | null {
      const rect = studio.renderer.domElement.getBoundingClientRect()
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects(faceMeshes, false)
      return (hits[0]?.object.userData.faceId as FaceId | undefined) ?? null
    }

    const dom = studio.renderer.domElement
    dom.style.cursor = 'grab'

    const onDown = (e: globalThis.PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return
      const st = stateRef.current
      st.dragging = true
      st.moved = false
      st.pointerX = e.clientX
      st.pointerY = e.clientY
      st.vx = 0
      st.vy = 0
      st.targetRx = null
      st.targetRy = null
      st.pendingSelect = null
      st.lastInteract = performance.now()
      dom.setPointerCapture(e.pointerId)
      dom.style.cursor = 'grabbing'
    }

    const onMove = (e: globalThis.PointerEvent) => {
      const st = stateRef.current
      if (!st.dragging) {
        st.hoveredId = pickFace(e.clientX, e.clientY)
        dom.style.cursor = st.hoveredId ? 'pointer' : 'grab'
        return
      }
      const dx = e.clientX - st.pointerX
      const dy = e.clientY - st.pointerY
      if (!st.moved && Math.hypot(dx, dy) > 5) {
        st.moved = true
        interactRef.current()
      }
      st.pointerX = e.clientX
      st.pointerY = e.clientY
      const sens = 0.0082
      st.ry += dx * sens
      st.rx = clamp(st.rx + dy * sens, Math.PI / 2)
      st.vy = dx * sens
      st.vx = dy * sens
      st.lastInteract = performance.now()
    }

    const onUp = (e: globalThis.PointerEvent) => {
      const st = stateRef.current
      if (!st.dragging) return
      st.dragging = false
      dom.style.cursor = 'grab'
      if (!st.moved) {
        const hit = pickFace(e.clientX, e.clientY)
        if (hit) {
          const [tx, ty] = pose[hit]
          st.targetRx = tx
          st.targetRy = nearestAngle(st.ry, ty)
          st.pendingSelect = hit
        }
      }
      st.lastInteract = performance.now()
    }

    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault()
      const st = stateRef.current
      st.targetRx = null
      st.targetRy = null
      st.pendingSelect = null
      st.ry += (e.deltaX || e.deltaY * 0.6) * 0.0035
      st.rx = clamp(st.rx + e.deltaY * 0.0018, Math.PI / 2)
      st.lastInteract = performance.now()
      interactRef.current()
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointercancel', onUp)
    dom.addEventListener('wheel', onWheel, { passive: false })

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 360
      const h = container.clientHeight || 360
      camera.aspect = w / h
      camera.position.z = w < 420 ? 7.4 : 6.2
      camera.updateProjectionMatrix()
      studio.renderer.setSize(w, h)
    })
    ro.observe(container)

    let raf = 0
    let lastFace: FaceId = 'packs'
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const st = stateRef.current

      if (st.targetRx !== null && st.targetRy !== null) {
        const k = st.reduced ? 1 : 0.14
        st.rx += (st.targetRx - st.rx) * k
        st.ry += (st.targetRy - st.ry) * k
        if (Math.hypot(st.targetRx - st.rx, st.targetRy - st.ry) < 0.008) {
          st.rx = st.targetRx
          st.ry = st.targetRy
          st.targetRx = null
          st.targetRy = null
          if (st.pendingSelect) {
            const id = st.pendingSelect
            st.pendingSelect = null
            onSelectRef.current(id)
          }
        }
      } else if (!st.dragging) {
        if (!st.reduced && (Math.abs(st.vx) > 0.0005 || Math.abs(st.vy) > 0.0005)) {
          st.ry += st.vy
          st.rx = clamp(st.rx + st.vx, Math.PI / 2)
          st.vx *= 0.92
          st.vy *= 0.92
        } else if (!st.reduced && now - st.lastInteract > 1800) {
          st.ry += 0.0018
        }
      }

      // Hover face gentle outward extrusion
      faceMeshes.forEach(mesh => {
        const base = mesh.userData.basePos as THREE.Vector3
        const mult = mesh.userData.faceId === st.hoveredId && !st.dragging ? 1.055 : 1.0
        const tx = base.x * mult
        const ty = base.y * mult
        const tz = base.z * mult
        mesh.position.x += (tx - mesh.position.x) * 0.18
        mesh.position.y += (ty - mesh.position.y) * 0.18
        mesh.position.z += (tz - mesh.position.z) * 0.18
      })

      // Idle breathing float + inner core counter-rotation
      const floatY = st.reduced ? 0 : Math.sin(now * 0.0016) * 0.08
      group.position.y = floatY
      group.rotation.set(st.rx, st.ry, 0)
      core.rotation.set(now * 0.0005, now * 0.0008, 0)
      coreWire.rotation.copy(core.rotation)

      // Contact shadow reacts to float & angle
      shadowDisc.scale.setScalar(1 - floatY * 0.6)
      shadowDisc.position.x = Math.sin(st.ry) * 0.12

      const currentFace = getFacingFace(st.rx, st.ry)
      if (currentFace !== lastFace) {
        lastFace = currentFace
        onFaceRef.current(currentFace)
      }

      studio.renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('pointermove', onMove)
      dom.removeEventListener('pointerup', onUp)
      dom.removeEventListener('pointercancel', onUp)
      dom.removeEventListener('wheel', onWheel)
      faceMeshes.forEach(m => {
        const mat = m.material as THREE.MeshBasicMaterial
        mat.map?.dispose()
        mat.dispose()
      })
      planeGeo.dispose()
      shellGeo.dispose()
      shellMat.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      coreEdgesGeo.dispose()
      coreEdgesMat.dispose()
      shadowTex.dispose()
      shadowGeo.dispose()
      shadowMat.dispose()
      studio.dispose()
    }
  }, [])

  // Sync skin colors and etched CanvasTextures dynamically on lang change
  useEffect(() => {
    const dark = lang === 'en'
    const measures = getMeasures(lang)
    const zhAccents = ['#1A6B58', '#3A5A78', '#1A6B58', '#3A5A78', '#C67B28', '#1A6B58']

    if (glassMatRef.current) {
      glassMatRef.current.color.setHex(dark ? 0x16243a : 0xf7faf7)
      glassMatRef.current.transmission = dark ? 0.78 : 0.62
      glassMatRef.current.opacity = dark ? 0.92 : 0.88
      glassMatRef.current.needsUpdate = true
    }
    if (coreMatRef.current) {
      coreMatRef.current.color.setHex(dark ? 0x38bdf8 : 0x1a6b58)
      coreMatRef.current.emissive.setHex(dark ? 0x38bdf8 : 0x1a6b58)
      coreMatRef.current.emissiveIntensity = dark ? 0.55 : 0.35
    }
    if (coreEdgesMatRef.current) {
      coreEdgesMatRef.current.color.setHex(dark ? 0x38bdf8 : 0x1a6b58)
    }
    if (shadowMatRef.current) {
      shadowMatRef.current.opacity = dark ? 0.72 : 0.24
    }

    faceMeshesRef.current.forEach((mesh, i) => {
      const face = faces[i]
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.map?.dispose()
      mat.map = createFaceTexture({
        index: i,
        id: face.id,
        label: face.label[lang],
        badge: measures[i],
        accent: dark ? face.accent : zhAccents[i],
        dark
      })
      mat.needsUpdate = true
    })
  }, [lang])

  // Sync external arrow/reset target requests
  useEffect(() => {
    const isReset = lastResetRef.current !== reset
    lastResetRef.current = reset
    const st = stateRef.current
    if (isReset) {
      st.targetRx = home[0]
      st.targetRy = nearestAngle(st.ry, home[1])
      st.pendingSelect = null
    } else if (target) {
      const [tx, ty] = pose[target]
      st.targetRx = tx
      st.targetRy = nearestAngle(st.ry, ty)
      st.pendingSelect = null
    }
  }, [target, reset])

  return (
    <div className="stage" aria-hidden="true">
      <div className="viewport viewport-webgl" ref={hostRef} />
    </div>
  )
}
