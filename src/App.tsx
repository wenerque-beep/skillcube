import { lazy, useEffect, useLayoutEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Move3D, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { faces, SITE_CONFIG, ui } from './data/content'
import StageBoundary from './components/StageBoundary'
import OverpaintTrailCanvas,{mute,tick} from './components/fx/OverpaintTrailCanvas'
const CubeScene=lazy(()=>import('./components/three/OpticalCubeCanvas'))
import QuickSwitchBar from './components/QuickSwitchBar'
import FacePage from './components/FacePage'
import DailyCapsule from './components/DailyCapsule'
import './views.css'
import type { FaceId, Lang, Route } from './types'

const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const storageKey = 'skillcube.lang'
const requested = (p: string): FaceId | null => {
  const path = p.replace(/^\/+|\/+$/g, '')
  if (!path) return null
  const hit = faces.find(f => f.id === path || (f.id === 'packs' && path === 'skills'))
  return hit ? hit.id : null
}
function readRoute(): Route {
  const params = new URLSearchParams(location.search)
  let lang = params.get('lang')
  if (lang !== 'en' && lang !== 'zh') {
    try { lang = localStorage.getItem(storageKey) } catch { lang = 'en' }
  }
  const face = requested(location.pathname) ?? requested(params.get('face') ?? '')
  return { lang: lang === 'zh' ? 'zh' : 'en', face }
}
function targetUrl(next: Route): string {
  const url = new URL(location.href)
  url.pathname = next.face ? '/' + next.face + '/' : '/'
  url.searchParams.set('lang', next.lang)
  url.searchParams.delete('face')
  return url.pathname + url.search + url.hash
}
export default function App() {
  const [muted,setMuted]=useState(()=>mute())
  const [route, setRoute] = useState(readRoute)
  const { lang, face } = route
  const [active, setActive] = useState<FaceId>('packs')
  const [reset, setReset] = useState(0)
  const [preview, setPreview] = useState<FaceId | null>(null)
  const [reduced, setReduced] = useState(motion.matches)
  const selected = face || active
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [face])
  const brand = lang === 'zh' ? '格物' : 'SkillCube'

  useLayoutEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', lang === 'zh' ? '#ECECE6' : '#070A10')
    document.documentElement.dataset.skin = lang === 'zh' ? 'daylight-zine' : 'dark-foundry'
  }, [lang])
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang
    document.title = brand + ' · ' + (faces.find(f => f.id === face)?.title[lang] ?? ui.heading[lang] + ui.emphasis[lang])
    try { localStorage.setItem(storageKey, lang) } catch { /* URL navigation still works. */ }
  }, [lang, face, brand])
  useEffect(() => {
    const pop = () => {
      const next = readRoute()
      setRoute(next)
      setPreview(null)
    }
    const update = () => setReduced(motion.matches)
    window.addEventListener('popstate', pop)
    motion.addEventListener('change', update)
    return () => { window.removeEventListener('popstate', pop); motion.removeEventListener('change', update) }
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape' && face) { e.preventDefault(); select(null); return }
      if (!face && ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault()
        turn(e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function navigate(next: Route) {
    const url = targetUrl(next)
    if (next.face === face) history.replaceState(null, '', url)
    else history.pushState(null, '', url)
    setRoute(next)
    setPreview(null)
  }
  const select = (id: FaceId | null) => navigate({ lang, face: id })
  function step(delta: number) {
    const pos = faces.findIndex(f => f.id === (face || active))
    select(faces[(pos + delta + faces.length) % faces.length].id)
  }
  function turn(delta: number) {
    const pos = faces.findIndex(f => f.id === (preview ?? active))
    setActive(faces[(pos + delta + faces.length) % faces.length].id)
    setPreview(faces[(pos + delta + faces.length) % faces.length].id)
  }
  function restore() {
    select(null)
    setReset(n => n + 1)
    setPreview(null)
  }
  return <div className="app" data-view={face ?? 'home'}>
    <OverpaintTrailCanvas/>
    <div className="registration" aria-hidden="true"><i/><i/><i/><i/></div>
    <header>
      <button className="brand" onClick={restore} aria-label={brand} title={brand}>
        <img src={lang==='zh'?'/jade.svg':'/cube.svg'} alt=""/>{brand}
      </button>
      <div className="flex items-center">
        {!face && <button className="reset" onClick={restore} aria-label={ui.reset[lang]}>
          <RotateCcw size={16}/><span>{ui.reset[lang]}</span>
        </button>}
        <button className="sound-switch" aria-label={lang==='zh'?'音效':'Sound'} aria-pressed={!muted}
          onClick={()=>{setMuted(mute(!muted));tick()}}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>
        <DailyCapsule lang={lang}/>
        <div className="language" role="group" aria-label={ui.lang[lang]}>
          {(['en', 'zh'] as Lang[]).map(l => <button key={l} lang={l}
            aria-pressed={lang === l} onClick={() => navigate({ lang: l, face })}>{SITE_CONFIG.languages[l]}</button>)}
        </div>
      </div>
    </header>
    <main className={face ? 'viewMain' : undefined}>
      {face ? <FacePage lang={lang} face={face} close={() => select(null)} step={step}/> : <>
        <section className="intro">
          <h1>{ui.heading[lang]}<span>{ui.emphasis[lang]}</span></h1>
          <p>{ui.tagline[lang]}</p>
        </section>
        <div className="showroom">
          <button className="turn prev" aria-label={ui.back[lang]} onClick={()=>turn(-1)}><ChevronLeft/></button>
          <StageBoundary fallback={<button className="action" onClick={()=>select(selected)}>{faces.find(f=>f.id===selected)?.label[lang]} ↗</button>}>
          <CubeScene lang={lang} target={preview} reduced={reduced} reset={reset}
          onSelect={select} onFace={setActive} interact={() => setPreview(null)}/></StageBoundary>
          <button className="turn next" aria-label={ui.next[lang]} onClick={()=>turn(1)}><ChevronRight/></button>
        </div>
        <footer>
          <div className="hint"><Move3D size={17}/>{ui.hint[lang]}</div>
          <QuickSwitchBar lang={lang} active={preview ?? selected} select={select}/>
        </footer>
      </>}
    </main>
  </div>
}
