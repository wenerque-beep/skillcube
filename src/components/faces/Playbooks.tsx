import { useState } from 'react'
import { playbooks, ui } from '../../data/content'
import type { FaceProps } from '../../types'

export default function Playbooks({lang}: FaceProps) {
  const [filter,set] = useState(0)
  return <>
    <div className="filters flex flex-wrap gap-2">
      {[ui.all,...playbooks.map(p=>p.category)].map((c,i)=>
        <button className="badge" key={c.en} aria-pressed={filter===i} onClick={()=>set(i)}>{c[lang]}</button>)}
    </div>
    {playbooks.map((p,i)=> (!filter || i+1===filter) &&
      <article key={p.category.en}><small className="accent">{p.category[lang]}</small>
        <h3>{p.title[lang]}</h3>
        <ol className="list-decimal pl-5 space-y-2">{p.steps.map(s=><li key={s.en}>{s[lang]}</li>)}</ol>
      </article>)}
  </>
}
