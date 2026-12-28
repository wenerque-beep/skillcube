import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ArrowUpRight, Archive, Disc3, RotateCw, Sparkles, X } from 'lucide-react'
import { faces, gachaAssets } from '../data/content'
import { createStudioRenderer } from '../lib/studio3d'
import type { GachaAsset, GachaRarity } from '../types'
import { CopyText } from './faces/Shared'
import './capsule.css'

export interface CapsuleProps {
  lang: 'en' | 'zh'
}

interface CapsulePoolItem {
  id: string
  title: { en: string; zh: string }
  url: string
  tag?: Record<'en' | 'zh', string>
  use?: Record<'en' | 'zh', string>
}

interface DrawnRecord {
  poolId: string
  assetId: string
  date: string
}

interface CapsuleState {
  date: string
  remaining: number
  drawnIds: string[]
  streakDays: number
  lastStreakDate: string | null
  collection: DrawnRecord[]
}

type Phase = 'idle' | 'cranking' | 'dropping' | 'dropped' | 'opening' | 'revealed'

const STORAGE_KEY = 'skillcube_daily_draw_v1'
const POOL_URL = '/data/capsule-pool.json'
const DAILY_LIMIT = 3
const ROUTES = faces.map(face => '/' + face.id + '/')
const GITHUB_REPO_RE = /^https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/?$/i

const RARITY_HEX: Record<GachaRarity, number> = {
  celadon: 0x1a6b58,
  amber: 0xc67b28,
  slate: 0x3a5a78,
  gold: 0x1b1f1e
}

const RARITY_LABELS: Record<GachaRarity, { en: string; zh: string }> = {
  celadon: { en: 'Skill Prompt', zh: '青瓷 · 技能微指令' },
  amber: { en: 'CLI Trick', zh: '琥珀 · 冷门技巧' },
  slate: { en: 'Pro Prompt', zh: '石板蓝 · 高阶模板' },
  gold: { en: 'Black-Gold', zh: '黑金 · 连签隐藏签' }
}

function dateKey(offsetDays = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function freshState(): CapsuleState {
  return {
    date: dateKey(),
    remaining: DAILY_LIMIT,
    drawnIds: [],
    streakDays: 0,
    lastStreakDate: null,
    collection: []
  }
}

let memory = freshState()
let storageAvailable = true

function readState(): CapsuleState {
  const today = dateKey()
  const yesterday = dateKey(-1)
  if (storageAvailable) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const data = raw ? JSON.parse(raw) : null
      if (data && typeof data === 'object') {
        const lastStreakDate = typeof data.lastStreakDate === 'string' ? data.lastStreakDate : null
        const rawStreak = Number.isInteger(data.streakDays) ? Math.max(0, data.streakDays) : 0
        const streakDays = lastStreakDate === today || lastStreakDate === yesterday ? rawStreak : 0
        const collection: DrawnRecord[] = Array.isArray(data.collection)
          ? data.collection
              .filter(
                (r: unknown): r is DrawnRecord =>
                  Boolean(r && typeof r === 'object') &&
                  typeof (r as DrawnRecord).poolId === 'string' &&
                  typeof (r as DrawnRecord).assetId === 'string' &&
                  typeof (r as DrawnRecord).date === 'string'
              )
              .slice(-18)
          : []
        if (data.date === today && Array.isArray(data.drawnIds)) {
          const drawnIds = [
            ...new Set<string>(data.drawnIds.filter((id: unknown): id is string => typeof id === 'string'))
          ].slice(0, DAILY_LIMIT)
          memory = {
            date: today,
            drawnIds,
            remaining: DAILY_LIMIT - drawnIds.length,
            streakDays,
            lastStreakDate,
            collection
          }
        } else {
          memory = { ...freshState(), streakDays, lastStreakDate, collection }
        }
      } else {
        memory = freshState()
      }
    } catch (error) {
      if (error instanceof SyntaxError) memory = freshState()
      else storageAvailable = false
    }
  }
  return memory.date === today
    ? memory
    : { ...freshState(), streakDays: memory.streakDays, lastStreakDate: memory.lastStreakDate, collection: memory.collection }
}

function writeState(state: CapsuleState) {
  memory = state
  if (!storageAvailable) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    storageAvailable = false
  }
}

function isAllowedUrl(url: string) {
  return ROUTES.includes(url) || GITHUB_REPO_RE.test(url)
}

function localizedUrl(url: string, lang: 'en' | 'zh'): string {
  if (url.startsWith('/')) {
    const sep = url.includes('?') ? '&' : '?'
    return `${url}${sep}lang=${lang}`
  }
  return url
}

function isPoolItem(input: unknown): input is CapsulePoolItem {
  if (!input || typeof input !== 'object') return false
  const raw = input as Record<string, unknown>
  if (typeof raw.id !== 'string' || !raw.id) return false
  if (typeof raw.url !== 'string') return false
  const title = raw.title
  if (!title || typeof title !== 'object') return false
  const t = title as Record<string, unknown>
  return typeof t.en === 'string' && typeof t.zh === 'string'
}

const TEXT = {
  en: {
    trigger: 'Daily Gacha',
    heading: '3D Mechanical Gacha',
    close: 'Close',
    crankBtn: 'Turn 3D Crank',
    crackBtn: 'Crack Open Capsule',
    exhausted: 'Resets at midnight',
    drawer: 'Collection Drawer',
    streak: (n: number) => `STREAK DAY ${String(n).padStart(2, '0')}`,
    openLink: 'Related',
    emptyDrawer: 'Turn the 3D crank to collect reusable prompts & CLI tricks.',
    goldNote: '3-day streak unlocks Black-Gold hidden capsule'
  },
  zh: {
    trigger: '每日扭蛋',
    heading: '3D 精密机械扭蛋机',
    close: '关闭',
    crankBtn: '拧动 3D 旋钮出蛋',
    crackBtn: '咔嗒拧开 3D 胶囊',
    exhausted: '明日零点重置',
    drawer: '扭蛋收藏屉',
    streak: (n: number) => `STREAK DAY ${String(n).padStart(2, '0')}`,
    openLink: '关联探索',
    emptyDrawer: '拧动 3D 旋钮掉落可直接复制的 Prompt 与技巧。',
    goldNote: '连续签到满 3 天解锁黑金隐藏签'
  }
} as const

function GachaStage3D({
  phase,
  remaining,
  rarity,
  lang,
  onCrank,
  onCrack
}: {
  phase: Phase
  remaining: number
  rarity: GachaRarity
  lang: 'en' | 'zh'
  onCrank: () => void
  onCrack: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const phaseRef = useRef(phase)
  const remainingRef = useRef(remaining)
  const rarityRef = useRef(rarity)
  const onCrankRef = useRef(onCrank)
  const onCrackRef = useRef(onCrack)
  phaseRef.current = phase
  remainingRef.current = remaining
  rarityRef.current = rarity
  onCrankRef.current = onCrank
  onCrackRef.current = onCrack

  useEffect(() => {
    const container = hostRef.current
    if (!container) return

    const studio = createStudioRenderer(container, 1.15)
    const scene = new THREE.Scene()
    scene.environment = studio.envTarget.texture
    const dark = lang === 'en'

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 380) / (container.clientHeight || 310),
      0.1,
      30
    )
    camera.position.set(0, 0.35, 6.4)
    camera.lookAt(0, -0.05, 0)

    scene.add(new THREE.AmbientLight(0xffffff, 0.55))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(4, 6, 6)
    scene.add(key)
    const accentLight = new THREE.PointLight(dark ? 0x38bdf8 : 0x1a6b58, 3.8, 12)
    accentLight.position.set(-3, 2, 3.5)
    scene.add(accentLight)

    const machine = new THREE.Group()
    machine.position.y = -0.1
    scene.add(machine)

    // 1. Matte Chassis
    const chassisGeo = new RoundedBoxGeometry(2.15, 1.75, 1.65, 5, 0.16)
    const chassisMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x131b29 : 0xebeee9,
      metalness: dark ? 0.35 : 0.12,
      roughness: dark ? 0.42 : 0.48
    })
    const chassis = new THREE.Mesh(chassisGeo, chassisMat)
    chassis.position.set(0, -0.95, 0)
    machine.add(chassis)

    // Brushed metallic collar ring
    const collarGeo = new THREE.CylinderGeometry(1.16, 1.18, 0.18, 48)
    const metalMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x94a3b8 : 0xcbd2cc,
      metalness: 0.85,
      roughness: 0.24
    })
    const collar = new THREE.Mesh(collarGeo, metalMat)
    collar.position.set(0, -0.04, 0)
    machine.add(collar)

    // 2. Spherical Glass Dome
    const domeGeo = new THREE.SphereGeometry(1.15, 48, 36)
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: dark ? 0xdbeafe : 0xffffff,
      roughness: 0.05,
      metalness: 0.02,
      transmission: 0.9,
      thickness: 0.55,
      ior: 1.48,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.96
    })
    const dome = new THREE.Mesh(domeGeo, domeMat)
    dome.position.set(0, 0.96, 0)
    machine.add(dome)

    // 3. 10 Real 3D Two-Tone Capsules inside Dome
    const orbColors: GachaRarity[] = [
      'celadon', 'amber', 'slate', 'gold', 'celadon',
      'slate', 'amber', 'celadon', 'slate', 'amber'
    ]
    const orbs: Array<{ group: THREE.Group; base: THREE.Vector3; phaseOffset: number; speed: number }> = []
    const hemiGeo = new THREE.SphereGeometry(0.24, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2)
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f8,
      roughness: 0.22,
      clearcoat: 0.7
    })
    const goldBandMat = new THREE.MeshStandardMaterial({
      color: 0xd4a648,
      metalness: 0.9,
      roughness: 0.2
    })
    orbColors.forEach((r, idx) => {
      const g = new THREE.Group()
      const topMat = new THREE.MeshPhysicalMaterial({
        color: RARITY_HEX[r],
        roughness: 0.25,
        clearcoat: 0.75
      })
      const top = new THREE.Mesh(hemiGeo, topMat)
      const bot = new THREE.Mesh(hemiGeo, r === 'gold' ? topMat : whiteMat)
      bot.rotation.x = Math.PI
      g.add(top, bot)
      if (r === 'gold') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.018, 8, 24), goldBandMat)
        ring.rotation.x = Math.PI / 2
        g.add(ring)
      }
      const angle = (idx / orbColors.length) * Math.PI * 2
      const ringR = idx < 6 ? 0.56 : 0.24
      const y = idx < 6 ? 0.48 + (idx % 2) * 0.24 : 0.96 + (idx % 2) * 0.22
      const base = new THREE.Vector3(Math.cos(angle) * ringR, y, Math.sin(angle) * ringR * 0.9)
      g.position.copy(base)
      g.rotation.set(idx * 0.7, idx * 1.1, idx * 0.4)
      machine.add(g)
      orbs.push({ group: g, base, phaseOffset: idx * 0.9, speed: 5.5 + (idx % 3) * 1.4 })
    })

    // 4. Front 3D Rotary Crank Handle
    const crankGroup = new THREE.Group()
    crankGroup.position.set(0, -0.72, 0.86)
    crankGroup.userData.hit = 'crank'
    const dialPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.08, 32), metalMat)
    dialPlate.rotation.x = Math.PI / 2
    dialPlate.userData.hit = 'crank'
    const barMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x38bdf8 : 0x1a6b58,
      metalness: 0.45,
      roughness: 0.28
    })
    const crankBar = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.16, 0.12, 3, 0.04), barMat)
    crankBar.position.z = 0.08
    crankBar.userData.hit = 'crank'
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), whiteMat)
    knob.position.set(0.22, 0, 0.16)
    knob.userData.hit = 'crank'
    crankGroup.add(dialPlate, crankBar, knob)
    machine.add(crankGroup)

    // 5. Three 3D LEDs
    const leds: THREE.Mesh[] = []
    for (let i = 0; i < 3; i++) {
      const m = new THREE.MeshStandardMaterial({
        color: dark ? 0x38bdf8 : 0x1a6b58,
        emissive: dark ? 0x38bdf8 : 0x1a6b58,
        emissiveIntensity: 1.5,
        roughness: 0.2
      })
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), m)
      led.position.set(0.64 + i * 0.15, -0.32, 0.84)
      machine.add(led)
      leds.push(led)
    }

    // 6. Chute Recess + Translucent Flap Door
    const chuteBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.48, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x05080d, roughness: 0.9 })
    )
    chuteBack.position.set(0, -1.45, 0.74)
    machine.add(chuteBack)

    const flapPivot = new THREE.Group()
    flapPivot.position.set(0, -1.21, 0.85)
    const flapMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.42, 0.04),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.85,
        roughness: 0.1,
        transparent: true,
        opacity: 0.55
      })
    )
    flapMesh.position.y = -0.21
    flapPivot.add(flapMesh)
    machine.add(flapPivot)

    // 7. Hero Winning 3D Capsule (drops out as unmistakable complete 2-tone sphere + seam ring)
    const heroGroup = new THREE.Group()
    heroGroup.visible = false
    const heroTopMat = new THREE.MeshPhysicalMaterial({
      color: RARITY_HEX[rarityRef.current],
      roughness: 0.16,
      clearcoat: 0.92
    })
    const heroBotMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.14,
      clearcoat: 0.78
    })
    const heroTop = new THREE.Mesh(new THREE.SphereGeometry(0.55, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2), heroTopMat)
    const heroBot = new THREE.Mesh(new THREE.SphereGeometry(0.55, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2), heroBotMat)
    heroBot.rotation.x = Math.PI
    const heroSeam = new THREE.Mesh(
      new THREE.TorusGeometry(0.556, 0.028, 12, 42),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 })
    )
    heroSeam.rotation.x = Math.PI / 2
    heroTop.userData.hit = 'hero'
    heroBot.userData.hit = 'hero'
    heroSeam.userData.hit = 'hero'
    const coreGlow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: dark ? 0x38bdf8 : 0x1a6b58,
        emissiveIntensity: 2.2,
        roughness: 0.2
      })
    )
    coreGlow.scale.setScalar(0.01)
    heroGroup.add(heroTop, heroBot, heroSeam, coreGlow)
    scene.add(heroGroup)

    // Raycast clicks on 3D crank or 3D dropped capsule
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const dom = studio.renderer.domElement
    dom.style.cursor = 'pointer'
    const onPointerDown = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects([crankGroup, heroGroup], true)
      const tag = hits[0]?.object.userData.hit
      if (tag === 'crank' && (phaseRef.current === 'idle' || phaseRef.current === 'revealed')) {
        onCrankRef.current()
      } else if (tag === 'hero' && phaseRef.current === 'dropped') {
        onCrackRef.current()
      }
    }
    dom.addEventListener('pointerdown', onPointerDown)

    let raf = 0
    let crankAngle = 0
    let flapAngle = 0
    let dropProg = 0
    let openProg = 0
    let prevPhase: Phase = phaseRef.current

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const p = phaseRef.current
      if (p !== prevPhase) {
        if (p === 'dropping') dropProg = 0
        if (p === 'opening') openProg = 0
        prevPhase = p
      }

      // Sync LED glow
      leds.forEach((led, i) => {
        const m = led.material as THREE.MeshStandardMaterial
        const on = i < remainingRef.current
        m.emissiveIntensity = on ? 1.8 : 0.05
        m.color.setHex(on ? (dark ? 0x38bdf8 : 0x1a6b58) : 0x475569)
      })

      // Update hero capsule color
      heroTopMat.color.setHex(RARITY_HEX[rarityRef.current])

      if (p === 'cranking') {
        crankAngle += 0.22
        machine.position.x = Math.sin(now * 0.06) * 0.045
        orbs.forEach(o => {
          o.group.position.y = o.base.y + Math.abs(Math.sin(now * 0.012 + o.phaseOffset)) * 0.42
          o.group.rotation.x += 0.14
          o.group.rotation.y += 0.12
        })
      } else {
        machine.position.x *= 0.85
        orbs.forEach(o => {
          o.group.position.y += (o.base.y - o.group.position.y) * 0.12
        })
      }
      crankGroup.rotation.z = -crankAngle

      // Gentle ambient rotation
      machine.rotation.y = Math.sin(now * 0.00055) * 0.16

      // Flap & hero capsule sequence (sits cleanly BELOW the glass dome as a full tilted sphere)
      if (p === 'dropping' || p === 'dropped') {
        flapAngle += (-1.05 - flapAngle) * 0.15
        dropProg = Math.min(1, dropProg + (p === 'dropped' ? 1 : 0.048))
        heroGroup.visible = true
        const ease = 1 - Math.pow(1 - dropProg, 3)
        heroGroup.position.set(0, -1.5 + ease * 0.72, 0.75 + ease * 1.9)
        heroGroup.scale.setScalar(0.42 + ease * 0.36)
        heroGroup.rotation.set(0.28, now * 0.0012, 0.3)
        heroTop.position.set(0, 0, 0)
        heroTop.rotation.set(0, 0, 0)
        heroBot.position.set(0, 0, 0)
        heroBot.rotation.set(Math.PI, 0, 0)
        heroSeam.visible = true
        coreGlow.scale.setScalar(0.01)
      } else if (p === 'opening') {
        openProg = Math.min(1, openProg + 0.055)
        heroGroup.visible = true
        heroGroup.position.set(0, -0.52, 2.55)
        heroGroup.scale.setScalar(0.84)
        heroGroup.rotation.set(0.22, now * 0.001, 0)
        heroTop.position.set(-openProg * 0.28, openProg * 0.78, 0)
        heroTop.rotation.set(0, openProg * 1.1, -openProg * 0.42)
        heroBot.position.set(openProg * 0.28, -openProg * 0.72, 0)
        heroBot.rotation.set(Math.PI, -openProg * 1.1, openProg * 0.32)
        heroSeam.visible = false
        coreGlow.scale.setScalar(Math.max(0.01, openProg * 1.7))
        coreGlow.rotation.y += 0.18
      } else {
        flapAngle += (0 - flapAngle) * 0.12
        heroGroup.visible = false
      }
      flapPivot.rotation.x = flapAngle

      studio.renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      dom.removeEventListener('pointerdown', onPointerDown)
      studio.dispose()
    }
  }, [lang])

  return <div className="gacha-canvas-wrap" ref={hostRef} />
}

export default function DailyCapsule({ lang }: CapsuleProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [open, setOpen] = useState(false)
  const [pool, setPool] = useState<CapsulePoolItem[]>([])
  const [state, setState] = useState<CapsuleState>(() => readState())
  const [phase, setPhase] = useState<Phase>('idle')
  const [currentRecord, setCurrentRecord] = useState<DrawnRecord | null>(null)
  const [showDrawer, setShowDrawer] = useState(false)
  const timers = useRef<number[]>([])
  const t = TEXT[lang]

  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  useEffect(() => {
    const initial = readState()
    writeState(initial)
    setState(initial)
    if (initial.collection.length > 0) {
      setCurrentRecord(initial.collection[initial.collection.length - 1])
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch(POOL_URL)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!Array.isArray(data) || cancelled) return
        setPool(data.filter(isPoolItem).filter(item => isAllowedUrl(item.url)))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const pickAsset = useCallback((streakDays: number, usedAssetIds: Set<string>): GachaAsset => {
    const eligible = gachaAssets.filter(a => (a.minStreak ?? 0) <= streakDays)
    const unused = eligible.filter(a => !usedAssetIds.has(a.id))
    const bag = unused.length > 0 ? unused : eligible
    return bag[Math.floor(Math.random() * bag.length)]
  }, [])

  const triggerCrank = useCallback(() => {
    if (phase === 'cranking' || phase === 'dropping' || phase === 'opening') return
    const current = readState()
    if (current.remaining <= 0) {
      setState(current)
      return
    }
    const usedPool = new Set(current.drawnIds)
    const candidates = pool.filter(item => !usedPool.has(item.id))
    const poolPick =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : {
            id: 'local-' + Date.now(),
            title: { en: 'SkillCube Packs', zh: '格物技能包货架' },
            url: '/packs/',
            tag: { en: 'Build', zh: '实用资产' }
          }

    const today = dateKey()
    const yesterday = dateKey(-1)
    const nextStreak =
      current.lastStreakDate === today
        ? current.streakDays
        : current.lastStreakDate === yesterday
          ? current.streakDays + 1
          : 1
    const usedAssets = new Set(current.collection.map(c => c.assetId))
    const asset = pickAsset(nextStreak, usedAssets)
    const record: DrawnRecord = { poolId: poolPick.id, assetId: asset.id, date: today }

    const next: CapsuleState = {
      date: today,
      remaining: Math.max(0, current.remaining - 1),
      drawnIds: [...current.drawnIds, poolPick.id],
      streakDays: nextStreak,
      lastStreakDate: today,
      collection: [...current.collection, record].slice(-18)
    }
    writeState(next)
    setState(next)
    setCurrentRecord(record)

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('revealed')
      return
    }
    setPhase('cranking')
    timers.current = [
      window.setTimeout(() => setPhase('dropping'), 620),
      window.setTimeout(() => {
        timers.current = []
        setPhase('dropped')
      }, 1180)
    ]
  }, [phase, pickAsset, pool])

  const crackCapsule = useCallback(() => {
    if (phase !== 'dropped') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('revealed')
      return
    }
    setPhase('opening')
    timers.current = [
      window.setTimeout(() => {
        timers.current = []
        setPhase('revealed')
      }, 460)
    ]
  }, [phase])

  const openDialog = () => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      setOpen(true)
      dialog.showModal()
    }
  }

  const closeDialog = () => {
    const dialog = dialogRef.current
    if (dialog && dialog.open) dialog.close()
  }

  const activeAsset = useMemo(
    () => gachaAssets.find(a => a.id === currentRecord?.assetId) ?? gachaAssets[0],
    [currentRecord]
  )
  const activePool = useMemo(
    () => pool.find(p => p.id === currentRecord?.poolId) ?? null,
    [pool, currentRecord]
  )

  const left = state.remaining
  const displayStreak = Math.max(state.streakDays, left < DAILY_LIMIT ? 1 : 0)

  return (
    <div className="capsule">
      <button
        className="capsule__trigger"
        onClick={openDialog}
        aria-label={`${t.trigger} ${left}/${DAILY_LIMIT}`}
      >
        <Disc3 size={15} />
        <span>{t.trigger}</span>
        <b>{left}/3</b>
      </button>

      <dialog
        ref={dialogRef}
        className="capsule__dialog gacha-shell"
        aria-label={t.heading}
        onClose={() => {
          setOpen(false)
          clearTimers()
          if (phase === 'cranking' || phase === 'dropping' || phase === 'opening') {
            setPhase(currentRecord ? 'revealed' : 'idle')
          }
        }}
      >
        <div className="capsule__header">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="accent" />
            <h3>{t.heading}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="gacha-streak">{t.streak(displayStreak)}</span>
            <button onClick={closeDialog} aria-label={t.close}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Live Three.js 3D Gacha Machine (mounted only when dialog open) */}
        {open && (
          <GachaStage3D
            phase={phase}
            remaining={left}
            rarity={activeAsset.rarity}
            lang={lang}
            onCrank={triggerCrank}
            onCrack={crackCapsule}
          />
        )}

        <div className="gacha-controls">
          {phase === 'dropped' ? (
            <button className="action w-full" onClick={crackCapsule}>
              <Sparkles size={16} />
              {t.crackBtn}
            </button>
          ) : (
            <button
              className="action w-full"
              disabled={left === 0 || phase === 'cranking' || phase === 'dropping' || phase === 'opening'}
              onClick={triggerCrank}
            >
              <RotateCw size={16} />
              {left === 0 ? t.exhausted : `${t.crankBtn} (${left}/3)`}
            </button>
          )}
        </div>

        {phase === 'revealed' && currentRecord && (
          <div className={`gacha-card is-${activeAsset.rarity}`} aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <span className="badge">{RARITY_LABELS[activeAsset.rarity][lang]}</span>
              <CopyText lang={lang} text={activeAsset.copyText} />
            </div>
            <strong>{activeAsset.title[lang]}</strong>
            <p>{activeAsset.summary[lang]}</p>
            <pre className="gacha-snippet">{activeAsset.copyText}</pre>
            {activePool && (
              <a
                className="text-link self-start"
                href={localizedUrl(activePool.url, lang)}
                target={activePool.url.startsWith('/') ? undefined : '_blank'}
                rel="noopener noreferrer"
              >
                {t.openLink}: {activePool.title[lang]}
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        )}

        <div className="gacha-drawer-wrap">
          <button
            type="button"
            className="gacha-drawer-toggle"
            aria-expanded={showDrawer}
            onClick={() => setShowDrawer(v => !v)}
          >
            <Archive size={14} />
            <span>{t.drawer} ({state.collection.length})</span>
          </button>
          <small className="gacha-gold-note">{t.goldNote}</small>
          {showDrawer && (
            <div className="gacha-drawer-list">
              {state.collection.length === 0 ? (
                <small>{t.emptyDrawer}</small>
              ) : (
                [...state.collection].reverse().map((rec, i) => {
                  const asset = gachaAssets.find(a => a.id === rec.assetId)
                  if (!asset) return null
                  return (
                    <div key={`${rec.date}-${rec.assetId}-${i}`} className="gacha-drawer-item">
                      <div>
                        <strong>{asset.title[lang]}</strong>
                        <small>{rec.date} · {asset.kind[lang]}</small>
                      </div>
                      <CopyText lang={lang} text={asset.copyText} />
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}
