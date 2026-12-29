import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Archive, Disc3, RotateCw, Sparkles, X } from 'lucide-react'
import { faces, gachaAssets } from '../data/content'
import type { GachaAsset, GachaRarity } from '../types'
import { CopyText } from './faces/Shared'
import StageBoundary from './StageBoundary'
import OverpaintTrailCanvas, { tick } from './fx/OverpaintTrailCanvas'
import './capsule.css'

const GachaponMachineCanvas = lazy(() => import('./three/GachaponMachineCanvas'))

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

const CRANK_MS = 650
const DROP_MS = 400
const OPEN_MS = 420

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
    poster: ['CAPSULE ', 'DROP'],
    close: 'Close',
    hint: 'One crank, one capsule. No repeats today.',
    crankBtn: 'Turn the crank',
    crackBtn: 'Crack it open',
    exhausted: 'Back at midnight',
    drawer: 'Drawer',
    streak: (n: number) => `STREAK DAY ${String(n).padStart(2, '0')}`,
    openLink: 'Related',
    emptyDrawer: 'Crank it once to start your stash.',
    goldNote: '3-day streak unlocks Black-Gold',
    stageFallback: 'Machine is taking a breather.'
  },
  zh: {
    trigger: '每日扭蛋',
    poster: ['扭蛋', '工厂'],
    close: '关闭',
    hint: '拧一次，出一颗。今日不重复。',
    crankBtn: '拧动旋钮',
    crackBtn: '咔嗒开壳',
    exhausted: '明日零点刷新',
    drawer: '收藏屉',
    streak: (n: number) => `连签 ${String(n).padStart(2, '0')} 天`,
    openLink: '关联探索',
    emptyDrawer: '拧一下，收下第一枚 Prompt。',
    goldNote: '连签 3 天解锁黑金隐藏签',
    stageFallback: '机器正在小憩。'
  }
} as const

export default function DailyCapsule({ lang }: CapsuleProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [open, setOpen] = useState(false)
  const [pool, setPool] = useState<CapsulePoolItem[]>([])
  const [state, setState] = useState<CapsuleState>(() => readState())
  const [phase, setPhase] = useState<Phase>('idle')
  const [currentRecord, setCurrentRecord] = useState<DrawnRecord | null>(null)
  const [showDrawer, setShowDrawer] = useState(false)
  const timers = useRef<number[]>([])
  const phaseRef = useRef<Phase>('idle')
  const recordRef = useRef<DrawnRecord | null>(null)
  const t = TEXT[lang]

  phaseRef.current = phase
  recordRef.current = currentRecord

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
      const last = initial.collection[initial.collection.length - 1]
      setCurrentRecord(last)
      setPhase('revealed')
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
    const livePhase = phaseRef.current
    if (livePhase === 'cranking' || livePhase === 'dropping' || livePhase === 'opening' || livePhase === 'dropped') {
      return
    }
    if (timers.current.length > 0) return

    const current = readState()
    if (current.remaining <= 0 || current.drawnIds.length >= DAILY_LIMIT) {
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
    const usedAssets = new Set(current.collection.filter(c => c.date === today).map(c => c.assetId))
    const asset = pickAsset(nextStreak, usedAssets)
    const record: DrawnRecord = { poolId: poolPick.id, assetId: asset.id, date: today }

    const next: CapsuleState = {
      date: today,
      remaining: Math.max(0, current.remaining - 1),
      drawnIds: [...usedPool, poolPick.id].slice(0, DAILY_LIMIT),
      streakDays: nextStreak,
      lastStreakDate: today,
      collection: [...current.collection, record].slice(-18)
    }
    writeState(next)
    setState(next)
    setCurrentRecord(record)
    setShowDrawer(false)

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('dropped')
      return
    }

    setPhase('cranking')
    tick(400)
    timers.current = [
      window.setTimeout(() => tick(600, 0.2), 200),
      window.setTimeout(() => {
        tick(800, 0.46)
        setPhase('dropping')
      }, CRANK_MS),
      window.setTimeout(() => {
        timers.current = []
        setPhase('dropped')
      }, CRANK_MS + DROP_MS)
    ]
  }, [pickAsset, pool])

  const crackCapsule = useCallback(() => {
    if (phase !== 'dropped' || timers.current.length > 0) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('revealed')
      return
    }
    tick(520, 0.7)
    setPhase('opening')
    timers.current = [
      window.setTimeout(() => {
        timers.current = []
        setPhase('revealed')
      }, OPEN_MS)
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
  const busy = phase === 'cranking' || phase === 'dropping' || phase === 'opening'
  const panelClass = [
    'gacha-panel',
    phase === 'revealed' ? 'is-revealed' : '',
    phase === 'dropped' ? 'is-ticket' : ''
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="capsule">
      <button
        className="capsule__trigger"
        onClick={openDialog}
        aria-label={`${t.trigger} ${left}/${DAILY_LIMIT}`}
      >
        <Disc3 size={15} />
        <span>{t.trigger}</span>
        <b>{left}/{DAILY_LIMIT}</b>
      </button>

      <dialog
        ref={dialogRef}
        className="capsule__dialog gacha-shell"
        data-phase={phase}
        aria-label={t.poster.join('').replace(/<[^>]*>/g, '')}
        onClose={() => {
          setOpen(false)
          clearTimers()
          if (phaseRef.current === 'revealed') setPhase('idle')
          else if (phaseRef.current === 'cranking' || phaseRef.current === 'dropping' || phaseRef.current === 'opening') {
            setPhase(recordRef.current ? 'revealed' : 'idle')
          }
        }}
      >
        <div className="capsule__header">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="accent" />
            <h3>{t.trigger}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="gacha-streak">{t.streak(displayStreak)}</span>
            <button onClick={closeDialog} aria-label={t.close}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="gacha-layout">
          <div className="gacha-stage">
            {open && (
              <StageBoundary fallback={<div className="gacha-fallback">{t.stageFallback}</div>}>
                <Suspense fallback={<div className="gacha-fallback">{t.stageFallback}</div>}>
                  <GachaponMachineCanvas
                    phase={phase}
                    remaining={left}
                    rarity={activeAsset.rarity}
                    lang={lang}
                    streak={displayStreak}
                    onCrank={triggerCrank}
                    onCrack={crackCapsule}
                  />
                </Suspense>
              </StageBoundary>
            )}
          </div>

          <div className={panelClass}>
            <h2>
              {t.poster[0]}
              <em>{t.poster[1]}</em>
            </h2>
            <p className="gacha-hint">{t.hint}</p>

            <div className="gacha-controls">
              {phase === 'dropped' ? (
                <button className="action w-full" onClick={crackCapsule}>
                  <Sparkles size={16} />
                  {t.crackBtn}
                </button>
              ) : (
                <button
                  className="action w-full"
                  disabled={left === 0 || busy}
                  onClick={triggerCrank}
                >
                  <RotateCw size={16} />
                  {left === 0 ? t.exhausted : `${t.crankBtn} (${left}/${DAILY_LIMIT})`}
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
                disabled={busy || phase === 'dropped'}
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
          </div>
        </div>

        {open && <OverpaintTrailCanvas modal />}
      </dialog>
    </div>
  )
}
