import { useState } from 'react'
import { Check, Copy, Download, ArrowUpRight } from 'lucide-react'
import { kit, ui } from '../../data/content'
import type { FaceProps } from '../../types'

export function DownloadKit({lang}: FaceProps) {
  return <a href={kit.download} download className="action"><Download size={17}/>{ui.download[lang]}</a>
}
export function CopyText({lang,text}: FaceProps & {text:string}) {
  const [state,set] = useState<'copy'|'copied'|'manual'>('copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      set('copied')
      setTimeout(()=>set('copy'),1600)
    } catch { set('manual') }
  }
  return <button className="text-link" aria-live="polite" onClick={copy}>
    {state==='copied'?<Check size={16}/>:<Copy size={16}/>}{ui[state][lang]}
  </button>
}
export function Link({url,label}:{url:string;label:string}) {
  return <a href={url} rel="noopener noreferrer" target="_blank" className="text-link">{label}<ArrowUpRight size={15}/></a>
}
export function Slot({url,label}:{url:string|null;label:string}) {
  return url ? <Link url={url} label={label}/> :
    <div className="flex items-center justify-between gap-3">{label}<small>{ui.pending.zh}</small></div>
}
