import { kit, skills, ui } from '../../data/content'
import type { FaceProps } from '../../types'
import { CopyText, DownloadKit } from './Shared'

export default function Skills({lang}:FaceProps) {
  return <>
    <p>{skills.lead[lang]}</p>
    <article>
      <h3>{skills.title[lang]}</h3>
      <small className="font-mono">{kit.name}</small>
      <p>{skills.desc[lang]}</p>
      <div className="flex flex-wrap gap-2">{kit.compatibility.map(c=><span className="badge" key={c.en}>{c[lang]}</span>)}</div>
      <DownloadKit lang={lang}/>
    </article>
    <h3>{skills.install[lang]}</h3>
    <div className="snippet"><code>{kit.snippet}</code><CopyText text={kit.snippet} lang={lang}/></div>
    <small>{skills.note[lang]}</small>
    <h3>{skills.roadmap[lang]}</h3>
    {skills.upcoming.map(x=><div className="row" key={x.en}>{x[lang]}<span className="badge">{ui.soon[lang]}</span></div>)}
  </>
}
