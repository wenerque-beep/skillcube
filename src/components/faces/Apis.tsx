import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ArrowUpRight, Check, ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react'
import { apiTrackLabels, apiTracks, pricing } from '../../data/content'
import { drawBrandIconOnCanvas, getBrandIcon } from '../../lib/brandIcons'
import { createStudioRenderer } from '../../lib/studio3d'
import type { ApiProviderEntry, ApiTrackId, FaceProps } from '../../types'
import { CopyText } from './Shared'
import './drum.css'

const TRACK_IDS: ApiTrackId[] = ['text', 'image', 'video']

function resolveUrl(entry: ApiProviderEntry, lang: 'en' | 'zh') {
  return entry.referralUrl[lang] ?? entry.official[lang]
}

function OfficialSvgLogo({ id, color, size = 40 }: { id: string; color: string; size?: number }) {
  const icon = getBrandIcon(id)
  return (
    <span
      className="official-logo-wrap"
      style={{ '--brand': color, width: size, height: size } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="currentColor">
        <path d={icon.path} />
      </svg>
    </span>
  )
}

function createProviderPlateTexture(
  item: ApiProviderEntry,
  lang: 'en' | 'zh',
  dark: boolean
): THREE.CanvasTexture {
  const w = 768
  const h = 236
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, w, h)

  // Card surface
  const r = 26
  ctx.beginPath()
  ctx.moveTo(r, 8)
  ctx.lineTo(w - r, 8)
  ctx.quadraticCurveTo(w - 8, 8, w - 8, r)
  ctx.lineTo(w - 8, h - r)
  ctx.quadraticCurveTo(w - 8, h - 8, w - r, h - 8)
  ctx.lineTo(r, h - 8)
  ctx.quadraticCurveTo(8, h - 8, 8, h - r)
  ctx.lineTo(8, r)
  ctx.quadraticCurveTo(8, 8, r, 8)
  ctx.closePath()
  ctx.fillStyle = dark ? 'rgba(15, 23, 36, 0.92)' : 'rgba(255, 255, 255, 0.96)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.18)' : 'rgba(22,27,25,0.14)'
  ctx.stroke()

  // Left brand stripe
  ctx.fillStyle = item.color
  ctx.fillRect(10, 26, 12, h - 52)

  // Official icon badge
  const iconBoxX = 46
  const iconBoxY = (h - 92) / 2
  ctx.fillStyle = item.color + '20'
  ctx.beginPath()
  ctx.roundRect(iconBoxX, iconBoxY, 92, 92, 20)
  ctx.fill()
  ctx.strokeStyle = item.color + '66'
  ctx.lineWidth = 2.5
  ctx.stroke()
  drawBrandIconOnCanvas(ctx, item.id, iconBoxX + 18, iconBoxY + 18, 56, item.color)

  // Official Brand Name
  ctx.font = '700 44px system-ui, "Microsoft YaHei", sans-serif'
  ctx.fillStyle = dark ? '#f8fafc' : '#161b19'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(item.name[lang], 162, 62)

  // Concise positioning subtitle
  ctx.font = '500 24px system-ui, "Microsoft YaHei", sans-serif'
  ctx.fillStyle = dark ? '#94a3b8' : '#52605b'
  const sub = item.positioning[lang]
  ctx.fillText(sub.length > 26 ? sub.slice(0, 25) + '…' : sub, 162, 124)

  // Badge pill on top-right
  const badge = item.badge?.[lang]
  if (badge) {
    ctx.font = '600 20px ui-monospace, "Microsoft YaHei", sans-serif'
    const bw = ctx.measureText(badge).width + 32
    const bx = w - 34 - bw
    const by = 40
    ctx.fillStyle = item.color + '1f'
    ctx.beginPath()
    ctx.roundRect(bx, by, bw, 44, 22)
    ctx.fill()
    ctx.strokeStyle = item.color + '88'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = dark ? '#f1f5f9' : '#161b19'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(badge, bx + bw / 2, by + 23)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function buildSnippet(entry: ApiProviderEntry, mode: 'env' | 'curl') {
  if (mode === 'env') {
    return `${entry.envKey}=your_api_key_here\nAPI_BASE_URL=${entry.baseUrl}\nMODEL_ID=${entry.modelId}`
  }
  return `curl -X POST "${entry.baseUrl.replace(/\/$/, '')}/chat/completions" \\\n  -H "Authorization: Bearer $${entry.envKey}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${entry.modelId}","messages":[{"role":"user","content":"Hello"}]}'`
}

function Drum3DScene({
  items,
  lang,
  onSelectCenter,
  onIndexChange,
  dimmed
}: {
  items: ApiProviderEntry[]
  lang: 'en' | 'zh'
  onSelectCenter: (index: number) => void
  onIndexChange: (index: number) => void
  dimmed: boolean
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(0)
  const targetStepRef = useRef(0)
  const onSelectRef = useRef(onSelectCenter)
  const onIndexRef = useRef(onIndexChange)
  const dimmedRef = useRef(dimmed)
  onSelectRef.current = onSelectCenter
  onIndexRef.current = onIndexChange
  dimmedRef.current = dimmed

  const stepFnRef = useRef<(d: number) => void>(() => {})

  useEffect(() => {
    const container = hostRef.current
    if (!container) return

    const studio = createStudioRenderer(container, 1.15)
    const scene = new THREE.Scene()
    scene.environment = studio.envTarget.texture
    const dark = lang === 'en'
    const count = items.length
    const stepAngle = (Math.PI * 2) / count
    targetStepRef.current = 0
    indexRef.current = 0

    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 720) / (container.clientHeight || 460),
      0.1,
      40
    )
    camera.position.set(0.35, 0.25, 6.2)
    camera.lookAt(0.18, 0, 0)

    scene.add(new THREE.AmbientLight(0xffffff, 0.6))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(4, 6, 7)
    scene.add(key)
    const rim = new THREE.PointLight(dark ? 0x38bdf8 : 0x1a6b58, 3.8, 16)
    rim.position.set(-4, 2, 4)
    scene.add(rim)

    const assembly = new THREE.Group()
    assembly.position.set(-0.08, 0, 0)
    scene.add(assembly)

    // Metal material for endcaps, screws, and crank handle
    const metalMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x94a3b8 : 0xd0d6d1,
      metalness: 0.86,
      roughness: 0.22
    })
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x1e293b : 0x475569,
      metalness: 0.72,
      roughness: 0.34
    })
    const accentMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x38bdf8 : 0x1a6b58,
      metalness: 0.35,
      roughness: 0.28
    })

    // Left & Right anodized endcaps
    const capGeo = new THREE.CylinderGeometry(1.52, 1.52, 0.14, 64)
    capGeo.rotateZ(Math.PI / 2)
    const leftCap = new THREE.Mesh(capGeo, metalMat)
    leftCap.position.x = -1.78
    const rightCap = new THREE.Mesh(capGeo, metalMat)
    rightCap.position.x = 1.78
    assembly.add(leftCap, rightCap)

    // Rivet screws around both endcaps
    const screwGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12)
    screwGeo.rotateZ(Math.PI / 2)
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2
      const sy = Math.sin(a) * 1.32
      const sz = Math.cos(a) * 1.32
      const ls = new THREE.Mesh(screwGeo, darkMetalMat)
      ls.position.set(-1.86, sy, sz)
      const rs = new THREE.Mesh(screwGeo, darkMetalMat)
      rs.position.set(1.86, sy, sz)
      assembly.add(ls, rs)
    }

    // Center focus viewfinder ring markers on outer cylinder edges
    const lensRingGeo = new THREE.TorusGeometry(1.51, 0.022, 10, 64)
    lensRingGeo.rotateY(Math.PI / 2)
    const lensLeft = new THREE.Mesh(lensRingGeo, accentMat)
    lensLeft.position.x = -1.68
    const lensRight = new THREE.Mesh(lensRingGeo, accentMat)
    lensRight.position.x = 1.68
    assembly.add(lensLeft, lensRight)

    // Inner rotating provider drum + RIGHT-SIDE 3D CRANK HANDLE locked 1:1
    const rotor = new THREE.Group()
    assembly.add(rotor)

    // Central axle shaft
    const axleGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.1, 24)
    axleGeo.rotateZ(Math.PI / 2)
    const axle = new THREE.Mesh(axleGeo, darkMetalMat)
    axle.position.x = 0.25
    rotor.add(axle)

    // Right-side 3D Mechanical Crank Handle (rotates in EXACT lockstep with drum!)
    const crankHub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.16, 28), metalMat)
    crankHub.rotation.z = Math.PI / 2
    crankHub.position.x = 1.94
    crankHub.userData.hit = 'crank'
    const crankArm = new THREE.Mesh(new RoundedBoxGeometry(0.12, 1.05, 0.16, 3, 0.04), metalMat)
    crankArm.position.set(2.04, 0.45, 0)
    crankArm.userData.hit = 'crank'
    const crankGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 24), accentMat)
    crankGrip.rotation.z = Math.PI / 2
    crankGrip.position.set(2.34, 0.88, 0)
    crankGrip.userData.hit = 'crank'
    rotor.add(crankHub, crankArm, crankGrip)

    // Provider faceplates arranged around X-axis cylinder
    const radius = count <= 4 ? 1.0 : 1.08
    const plateW = 3.05
    const plateH = Math.min(0.92, (2 * Math.PI * radius) / count - 0.1)
    const plateGeo = new THREE.PlaneGeometry(plateW, plateH)
    const plateMeshes: THREE.Mesh[] = []
    const textures: THREE.CanvasTexture[] = []

    items.forEach((item, i) => {
      const a = i * stepAngle
      const tex = createProviderPlateTexture(item, lang, dark)
      textures.push(tex)
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true })
      const mesh = new THREE.Mesh(plateGeo, mat)
      mesh.position.set(0, Math.sin(a) * radius, Math.cos(a) * radius)
      mesh.rotation.x = -a
      mesh.userData.hit = 'plate'
      mesh.userData.idx = i
      rotor.add(mesh)
      plateMeshes.push(mesh)
    })

    // Outer transparent optical glass cylinder shell
    const glassGeo = new THREE.CylinderGeometry(1.44, 1.44, 3.44, 64, 1, true)
    glassGeo.rotateZ(Math.PI / 2)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: dark ? 0xdbeafe : 0xffffff,
      roughness: 0.05,
      metalness: 0.02,
      transmission: 0.88,
      thickness: 0.25,
      ior: 1.48,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      depthWrite: false
    })
    const glassShell = new THREE.Mesh(glassGeo, glassMat)
    assembly.add(glassShell)

    // Interactions: wheel + drag drum + drag/click crank + click centered plate
    const dom = studio.renderer.domElement
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let dragging = false
    let moved = false
    let dragStartY = 0
    let dragStartAngle = 0
    let currentAngle = 0
    let wheelLock = 0

    const setStep = (delta: number) => {
      targetStepRef.current += delta
      const idx = ((targetStepRef.current % count) + count) % count
      if (idx !== indexRef.current) {
        indexRef.current = idx
        onIndexRef.current(idx)
      }
    }
    stepFnRef.current = setStep

    const onDown = (e: globalThis.PointerEvent) => {
      if (dimmedRef.current || e.button !== 0) return
      dragging = true
      moved = false
      dragStartY = e.clientY
      dragStartAngle = currentAngle
      dom.setPointerCapture(e.pointerId)
    }

    const onMove = (e: globalThis.PointerEvent) => {
      if (!dragging || dimmedRef.current) return
      const dy = e.clientY - dragStartY
      if (Math.abs(dy) > 8) moved = true
      currentAngle = dragStartAngle + dy * 0.0085
    }

    const onUp = (e: globalThis.PointerEvent) => {
      if (!dragging) return
      dragging = false
      if (dimmedRef.current) return

      const rect = dom.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects([crankHub, crankArm, crankGrip, ...plateMeshes], false)
      const hit = hits[0]

      if (!moved) {
        if (hit?.object.userData.hit === 'crank') {
          setStep(1)
        } else if (hit?.object.userData.hit === 'plate') {
          const hitIdx = hit.object.userData.idx as number
          if (hitIdx === indexRef.current) {
            onSelectRef.current(hitIdx)
          } else {
            let diff = hitIdx - indexRef.current
            if (diff > count / 2) diff -= count
            if (diff < -count / 2) diff += count
            setStep(diff)
          }
        }
        return
      }

      // Snap to nearest integer detent after drag
      const snapped = Math.round(currentAngle / stepAngle)
      targetStepRef.current = snapped
      const idx = ((snapped % count) + count) % count
      if (idx !== indexRef.current) {
        indexRef.current = idx
        onIndexRef.current(idx)
      }
    }

    const onWheel = (e: globalThis.WheelEvent) => {
      if (dimmedRef.current) return
      e.preventDefault()
      e.stopPropagation()
      const now = Date.now()
      if (now - wheelLock < 140 || Math.abs(e.deltaY) < 6) return
      wheelLock = now
      setStep(e.deltaY > 0 ? 1 : -1)
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointercancel', onUp)
    dom.addEventListener('wheel', onWheel, { passive: false })

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 720
      const h = container.clientHeight || 460
      camera.aspect = w / h
      camera.position.z = w < 560 ? 8.2 : w < 780 ? 7.0 : 6.0
      camera.updateProjectionMatrix()
      studio.renderer.setSize(w, h)
    })
    ro.observe(container)

    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!dragging) {
        const targetAngle = targetStepRef.current * stepAngle
        currentAngle += (targetAngle - currentAngle) * 0.14
      }
      rotor.rotation.x = currentAngle
      // Slight gentle camera angle polish
      assembly.rotation.y = -0.14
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
      textures.forEach(t => t.dispose())
      plateGeo.dispose()
      glassGeo.dispose()
      glassMat.dispose()
      capGeo.dispose()
      screwGeo.dispose()
      lensRingGeo.dispose()
      axleGeo.dispose()
      metalMat.dispose()
      darkMetalMat.dispose()
      accentMat.dispose()
      studio.dispose()
    }
  }, [items, lang])

  return (
    <div className={`drum3d-shell ${dimmed ? 'is-dimmed' : ''}`}>
      <div className="drum3d-canvas" ref={hostRef} />
      <div className="drum3d-side-controls">
        <button aria-label={lang === 'zh' ? '上一家' : 'Previous'} onClick={() => stepFnRef.current(-1)}>
          <ChevronUp size={18} />
        </button>
        <button aria-label={lang === 'zh' ? '下一家' : 'Next'} onClick={() => stepFnRef.current(1)}>
          <ChevronDown size={18} />
        </button>
      </div>
    </div>
  )
}

function DrumExperience({ items, lang }: FaceProps & { items: ApiProviderEntry[] }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [stage, setStage] = useState<'drum' | 'popout' | 'detail'>('drum')
  const [snippetTab, setSnippetTab] = useState<'env' | 'curl'>('env')
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const active = items[activeIdx] ?? items[0]
  const activeUrl = resolveUrl(active, lang)
  const isReferral = Boolean(active.referralUrl[lang])
  const snippet = buildSnippet(active, snippetTab)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stage !== 'drum') {
        e.stopPropagation()
        setStage(s => (s === 'detail' ? 'popout' : 'drum'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stage])

  function handleTilt(e: PointerEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({
      rx: -((e.clientY - r.top) / r.height - 0.5) * 16,
      ry: ((e.clientX - r.left) / r.width - 0.5) * 18
    })
  }

  return (
    <div className="drum-stage-wrap">
      <Drum3DScene
        items={items}
        lang={lang}
        dimmed={stage !== 'drum'}
        onIndexChange={setActiveIdx}
        onSelectCenter={idx => {
          setActiveIdx(idx)
          setStage('popout')
        }}
      />

      {/* Minimal status line only — NO text wall around the drum */}
      <div className="drum-hud">
        <span className="drum-counter">
          {String(activeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} · {active.name[lang]}
        </span>
        <button className="chip" onClick={() => setStage('popout')}>
          <Sparkles size={13} />
          {lang === 'zh' ? '弹出详情' : 'Inspect'}
        </button>
      </div>

      {/* Click 1: Naked-eye 3D Official Brand Logo Pop-Out */}
      {stage === 'popout' && (
        <div className="drum-overlay" role="dialog" aria-label={active.name[lang]} onClick={() => setStage('drum')}>
          <button
            type="button"
            className="popout-hero"
            style={
              {
                '--brand': active.color,
                transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(70px)`
              } as CSSProperties
            }
            onPointerMove={handleTilt}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            onClick={e => {
              e.stopPropagation()
              setStage('detail')
            }}
          >
            <span className="popout-sheen" aria-hidden="true" />
            <OfficialSvgLogo id={active.id} color={active.color} size={84} />
            <strong>{active.name[lang]}</strong>
            <span className="popout-sub">{active.positioning[lang]}</span>
            <span className="popout-hint">
              {lang === 'zh' ? '再点一次 → 优缺点与高性价比订阅攻略' : 'Click again → Pros, Cons & Best-Value Guide'}
            </span>
          </button>
          <button className="overlay-close" aria-label="Close" onClick={() => setStage('drum')}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Click 2: Pros / Cons + Best-Value Subscription + Bottom One-Click Import */}
      {stage === 'detail' && (
        <div className="drum-overlay" role="dialog" aria-label={active.name[lang]} onClick={() => setStage('drum')}>
          <div className="detail-sheet" onClick={e => e.stopPropagation()}>
            <div className="detail-head">
              <div className="flex items-center gap-3">
                <OfficialSvgLogo id={active.id} color={active.color} size={46} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3>{active.name[lang]}</h3>
                    {active.badge?.[lang] && <span className="badge">{active.badge[lang]}</span>}
                  </div>
                  <small>{active.positioning[lang]}</small>
                </div>
              </div>
              <button className="overlay-close-inline" aria-label="Close" onClick={() => setStage('drum')}>
                <X size={18} />
              </button>
            </div>

            <div className="pros-cons-grid">
              <div className="pc-box is-pro">
                <h4>{lang === 'zh' ? '优点' : 'Pros'}</h4>
                <ul>
                  {active.pros[lang].map(p => (
                    <li key={p}>
                      <Check size={14} />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pc-box is-con">
                <h4>{lang === 'zh' ? '缺点' : 'Cons'}</h4>
                <ul>
                  {active.cons[lang].map(c => (
                    <li key={c}>
                      <X size={14} />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="best-value-box">
              <small className="eyebrow">{lang === 'zh' ? '怎么订阅性价比最高' : 'Best-Value Subscription'}</small>
              <p>{active.bestValue[lang]}</p>
              {active.pitfall && <small className="pitfall-inline">{active.pitfall[lang]}</small>}
            </div>

            {/* Bottom One-Click Import Bar */}
            <div className="oneclick-bar">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2" role="tablist">
                  <button
                    role="tab"
                    className="chip"
                    aria-selected={snippetTab === 'env'}
                    onClick={() => setSnippetTab('env')}
                  >
                    .env
                  </button>
                  <button
                    role="tab"
                    className="chip"
                    aria-selected={snippetTab === 'curl'}
                    onClick={() => setSnippetTab('curl')}
                  >
                    curl
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <CopyText lang={lang} text={snippet} />
                  <a className="action" href={activeUrl} target="_blank" rel="noopener noreferrer">
                    {isReferral ? pricing.referral[lang] : pricing.visit[lang]}
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
              <pre className="oneclick-code">{snippet}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Apis({ lang }: FaceProps) {
  const [track, setTrack] = useState(0)
  const labels = apiTrackLabels[lang]
  const currentItems = apiTracks[lang][TRACK_IDS[track]]

  return (
    <section className="api-tracks">
      <div className="api-switch" role="tablist" aria-label="APIs">
        <span
          className="api-switch-thumb"
          style={{ transform: `translateX(${track * 100}%)` }}
          aria-hidden="true"
        />
        {labels.map((label, i) => (
          <button
            key={label}
            role="tab"
            id={'track-' + i}
            aria-controls="provider-panel"
            aria-selected={track === i}
            onClick={() => setTrack(i)}
            onKeyDown={e => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
              const next = (i + (e.key === 'ArrowLeft' ? 2 : 1)) % 3
              setTrack(next)
              document.getElementById('track-' + next)?.focus()
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="provider-panel" aria-labelledby={'track-' + track}>
        <DrumExperience key={track + lang} items={currentItems} lang={lang} />
      </div>

      <small className="text-center">{pricing.intro[lang]}</small>
    </section>
  )
}
