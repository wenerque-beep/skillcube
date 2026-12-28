import { useEffect, useState } from 'react'
import { Globe2, MousePointer2, RotateCcw } from 'lucide-react'
import { faces, SITE_CONFIG, ui } from './data/content'
import CubeScene from './components/CubeScene'
import QuickSwitchBar from './components/QuickSwitchBar'
import DetailDrawer from './components/DetailDrawer'
import type { FaceId, Lang, Route } from './types'

const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const storageKey = 'skillcube.lang'
function readRoute(): Route {
  const params = new URLSearchParams(location.search)
  let lang = params.get('lang')
  if (lang !== 'en' && lang !== 'zh') {
    try { lang = localStorage.getItem(storageKey) } catch { lang = 'en' }
  }
  return { lang: lang === 'zh' ? 'zh' : 'en', face: faces.find(f => f.id === params.get('face'))?.id ?? null }
}

export default function App() {
  const [{lang,face}, setRoute] = useState(readRoute)
  const [active,setActive] = useState<FaceId>('skills')
  const [reset,setReset] = useState(0)
  const [touched,setTouched] = useState(Boolean(face))
  const [reduced,setReduced] = useState(motion.matches)
  const selected = face || active

  function navigate(next: Route) {
    const url = new URL(location.href)
    url.searchParams.set('lang',next.lang)
    if (next.face) url.searchParams.set('face',next.face)
    else url.searchParams.delete('face')
    if (!face && next.face) {
      const previous = new URL(location.href)
      previous.searchParams.set('lang',lang)
      history.replaceState(null,'',previous)
      history.pushState(null,'',url)
    }
    else history.replaceState(null,'',url)
    setRoute(next)
    setTouched(true)
  }
  const select = (id: FaceId | null) => navigate({lang,face:id})
  const step = (delta: number) => select(faces[(faces.findIndex(f => f.id === selected)+delta+faces.length)%faces.length].id)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang
    document.title = SITE_CONFIG.name + ' · ' + (faces.find(f=>f.id===face)?.title[lang] ?? ui.heading[lang]+ui.emphasis[lang])
    try { localStorage.setItem(storageKey,lang) } catch { /* URL navigation still works. */ }
  }, [lang,face])
  useEffect(() => {
    const pop = () => setRoute(readRoute())
    const update = () => setReduced(motion.matches)
    window.addEventListener('popstate',pop)
    motion.addEventListener('change',update)
    return () => { window.removeEventListener('popstate',pop); motion.removeEventListener('change',update) }
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape' && face) select(null)
      if (['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault()
        step(e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1)
      }
    }
    window.addEventListener('keydown',key)
    return () => window.removeEventListener('keydown',key)
  })
  function restore() {
    select(null)
    setReset(n=>n+1)
    setTouched(false)
  }
  return <div className={'app' + (face ? ' exploring' : '')}>
    <header>
      <button className="brand" onClick={restore} aria-label={SITE_CONFIG.name}>
        <img src="/cube.svg" alt="" />{SITE_CONFIG.name}
      </button>
      <div className="flex items-center">
        <button className="reset" onClick={restore} aria-label={ui.reset[lang]}>
          <RotateCcw size={16}/><span>{ui.reset[lang]}</span>
        </button>
        <div className="language" role="group" aria-label={ui.lang[lang]}>
          <Globe2 size={16}/>
          {(['en','zh'] as Lang[]).map(l => <button key={l} lang={l}
            aria-pressed={lang===l} onClick={()=>navigate({lang:l,face})}>{SITE_CONFIG.languages[l]}</button>)}
        </div>
      </div>
    </header>
    <main>
      <section className="intro">
        <h1>{ui.heading[lang]}<span>{ui.emphasis[lang]}</span></h1>
        <p>{ui.tagline[lang]}</p>
      </section>
      <CubeScene lang={lang} target={face} reduced={reduced} reset={reset}
        onSelect={select} onFace={setActive} interact={()=>setTouched(true)}/>
      <footer>
        <div className={'hint' + (touched?' hidden-hint':'')}><MousePointer2 size={16}/>{ui.hint[lang]}</div>
        <QuickSwitchBar lang={lang} active={selected} select={select}/>
      </footer>
      {face && <div className="shade" onClick={()=>select(null)} aria-hidden="true"/>}
    </main>
    {face && <DetailDrawer lang={lang} face={face} close={()=>select(null)} step={step}/>}
  </div>
}
