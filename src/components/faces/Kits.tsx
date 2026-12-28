import { kits } from '../../data/content'
import type { FaceProps } from '../../types'
import { CopyText, DownloadKit, Link, Slot } from './Shared'

export default function Kits({lang}:FaceProps) {
  return <>
    <article><h3>{kits.start[lang]}</h3><p>{kits.description[lang]}</p><DownloadKit lang={lang}/></article>
    <h3>{kits[lang].title}</h3>
    {lang==='en' ? kits.en.items.map(item=><article key={item.title}>
      <h3>{item.title}</h3><p>{item.template}</p>
      <div className="flex flex-wrap justify-between gap-2"><CopyText text={item.template} lang={lang}/>
        <Link url={item.url} label={item.tool+' · '+kits.en.notes}/></div>
    </article>) : <>
      {kits.zh.items.map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.desc}</p></article>)}
      <small>{kits.zh.note}</small>
      {kits.zh.stores.map(s=><Slot key={s.name} url={s.url} label={s.name}/>)}
    </>}
  </>
}
