import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { faces, ui } from '../data/content'
import type { FaceId, Lang } from '../types'
import Skills from './faces/Skills'
import Kits from './faces/Kits'
import Apis from './faces/Apis'
import Digest from './faces/Digest'
import Playbooks from './faces/Playbooks'
import Studio from './faces/Studio'

const views = { skills: Skills, kits: Kits, apis: Apis, digest: Digest, playbooks: Playbooks, studio: Studio }

export default function DetailDrawer({face,lang,close,step}: {
  face: FaceId; lang: Lang; close: () => void; step: (n: number) => void
}) {
  const pos = faces.findIndex(f=>f.id===face)
  const {Icon, accent, title} = faces[pos]
  const View = views[face]
  const dismiss = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const last = document.activeElement
    dismiss.current?.focus({preventScroll:true})
    return () => {
      if (last instanceof HTMLElement && last !== document.body) last.focus({preventScroll:true})
      else document.querySelector<HTMLButtonElement>('.dock [aria-pressed=true]')?.focus({preventScroll:true})
    }
  },[])
  return <aside className="drawer" role="dialog" aria-labelledby="title" style={{'--accent':accent} as CSSProperties}>
    <div className="controls flex items-center gap-2">
      <Icon size={23} className="accent"/>
      <span className="mr-auto font-mono text-sm">0{pos+1} / 0{faces.length}</span>
      <button onClick={()=>step(-1)} aria-label={ui.back[lang]}><ChevronLeft/></button>
      <button onClick={()=>step(1)} aria-label={ui.next[lang]}><ChevronRight/></button>
      <button onClick={close} ref={dismiss} aria-label={ui.close[lang]}><X/></button>
    </div>
    <div className="details" key={face}>
      <h2 id="title">{title[lang]}</h2>
      <View lang={lang}/>
    </div>
  </aside>
}
