import { Mail, QrCode } from 'lucide-react'
import { studio, SITE_CONFIG, ui } from '../../data/content'
import type { FaceProps } from '../../types'
import { Link, Slot } from './Shared'

export default function Studio({lang}: FaceProps) {
  const { en,zh } = studio
  return <>
    <p>{studio[lang].intro}</p>
    {lang==='en' ? <>
      <article><p>{en.brief}</p><a className="action" href={SITE_CONFIG.inquiry}><Mail size={17}/>{en.action}</a></article>
      <article><Link url={SITE_CONFIG.repo} label={en.repo}/>
        {!SITE_CONFIG.repoReady && <small>{en.placeholder}</small>}</article>
    </> : <>
      {zh.tiers.map(t=><article key={t.title}><h3>{t.title}</h3>
        <strong className="accent text-2xl">{t.price}</strong><p>{t.desc}</p></article>)}
      <Slot url={zh.formUrl} label={zh.form}/>
      {zh.qrSrc ? <img className="w-32" src={zh.qrSrc} alt={zh.qr}/> :
        <div className="qr"><QrCode size={29}/>{zh.qr}<small>{ui.pending.zh}</small></div>}
    </>}
    <a className="text-link" href={'mailto:'+SITE_CONFIG.email}><Mail size={16}/>{SITE_CONFIG.email}</a>
  </>
}
