import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { SITE_CONFIG, ui, digest as copy } from '../../data/content'
import type { Digest as Snapshot, FaceProps } from '../../types'
import { Link } from './Shared'

function valid(d: Snapshot) {
  return typeof d?.updated === 'string' && !isNaN(Date.parse(d.updated)) && typeof d.sample === 'boolean'
    && Array.isArray(d.entries) && d.entries.length > 0 && d.entries.every(item =>
      /^[\w.-]+\/[\w.-]+$/.test(item.repo) && item.url === SITE_CONFIG.repoBase+item.repo &&
      Number.isSafeInteger(item.stars) && item.stars>=0 && typeof item.language==='string' &&
      typeof item.summary?.en === 'string' && typeof item.summary.zh === 'string')
}

export default function Digest({lang}:FaceProps) {
  const [data,set] = useState<Snapshot | null | 'error'>(null)
  const [attempt,retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(()=>controller.abort(),12000)
    let alive = true
    fetch(SITE_CONFIG.digest,{signal:controller.signal,cache:'no-cache'})
      .then(r=>r.ok ? r.json() : Promise.reject())
      .then(d=>{if (alive) set(valid(d)?d:'error')})
      .catch(()=>{if (alive) set('error')})
      .finally(()=>clearTimeout(timer))
    return ()=>{alive=false; clearTimeout(timer); controller.abort()}
  },[attempt])
  if (!data) return <p role="status">{copy.loading[lang]}</p>
  if (data==='error') return <div role="alert"><p>{copy.error[lang]}</p>
    <button className="text-link mt-4" onClick={()=>{set(null);retry(n=>n+1)}}>{copy.retry[lang]}</button></div>
  return <>
    <div className="row"><span>{copy.updated[lang]} <time>{data.updated}</time></span>{data.sample && <span className="badge">{copy.sample[lang]}</span>}</div>
    {data.entries.map(item=><article key={item.repo}>
      <h3>{item.repo}</h3>
      <div className="flex items-center gap-2 text-sm"><Star size={14} className="accent"/>
        {item.stars.toLocaleString(lang)} {copy.stars[lang]} · {item.language}</div>
      <p>{item.summary[lang]}</p>
      <Link url={item.url} label={ui.github[lang]}/>
    </article>)}
  </>
}
