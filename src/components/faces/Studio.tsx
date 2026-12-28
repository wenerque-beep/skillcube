import { Download, Mail, QrCode } from 'lucide-react'
import { SITE_CONFIG, studio, ui } from '../../data/content'
import type { FaceProps } from '../../types'
import { Link, Slot } from './Shared'
import './studio.css'

export default function Studio({ lang }: FaceProps) {
  const { en, zh, samples, samplesTitle } = studio
  const liveBadge = lang === 'zh' ? '已上线样板' : 'Live sample'

  return (
    <>
      <p>{studio[lang].intro}</p>

      <section aria-label={samplesTitle[lang]} className="space-y-3">
        <h3>{samplesTitle[lang]}</h3>
        <div className="studio-wall">
          {samples.map(sample => (
            <div key={sample.name.en} className="sample-frame">
              <div className="sample-mat">
                <div className="space-y-2">
                  <span className="sample-status">{liveBadge}</span>
                  <h4>{sample.name[lang]}</h4>
                  <p className="text-sm text-[var(--quiet)]">{sample.desc[lang]}</p>
                </div>
                {sample.download ? (
                  <a href={sample.href} download className="text-link self-start">
                    <Download size={15} />
                    {ui.download[lang]}
                  </a>
                ) : (
                  <div className="self-start">
                    <Link url={sample.href} label={ui.github[lang]} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="plaque" aria-label={lang === 'zh' ? '透明规格铭牌' : 'Specification plaque'}>
        <i className="rivet tl" aria-hidden="true" />
        <i className="rivet tr" aria-hidden="true" />
        <i className="rivet bl" aria-hidden="true" />
        <i className="rivet br" aria-hidden="true" />

        {lang === 'en' ? (
          <>
            <div className="plaque-grid">
              <div className="plaque-col">
                <small className="eyebrow">Open-source collaboration</small>
                <p>{en.brief}</p>
                <div className="flex flex-wrap gap-3 items-center">
                  <a className="action" href={SITE_CONFIG.inquiry}>
                    <Mail size={16} />
                    {en.action}
                  </a>
                  <Link url={SITE_CONFIG.repo} label={en.repo} />
                </div>
                {!SITE_CONFIG.repoReady && <small>{en.placeholder}</small>}
              </div>
              <div className="plaque-col">
                <small className="eyebrow">{en.roadmapTitle}</small>
                <p>{en.roadmapDesc}</p>
                <span className="badge self-start">{ui.soon.en}</span>
              </div>
            </div>
            <div className="plaque-divider" />
            <a className="text-link self-start" href={'mailto:' + SITE_CONFIG.email}>
              <Mail size={16} />
              {SITE_CONFIG.email}
            </a>
          </>
        ) : (
          <>
            <div className="plaque-grid">
              {zh.tiers.map(tier => (
                <div key={tier.title} className="plaque-col">
                  <small className="eyebrow">{tier.title}</small>
                  <strong className="accent text-2xl">{tier.price}</strong>
                  <p className="text-sm">{tier.desc}</p>
                </div>
              ))}
            </div>
            <div className="plaque-divider" />
            <div className="plaque-grid">
              <div className="plaque-col">
                <h4>接单范围 ✓</h4>
                <ul className="plaque-list">
                  {zh.inScope.map(line => (
                    <li key={line}>
                      <span className="plaque-ok">✓</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="plaque-col">
                <h4>明确不接 ×</h4>
                <ul className="plaque-list">
                  {zh.outOfScope.map(line => (
                    <li key={line}>
                      <span className="plaque-no">×</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="plaque-divider" />
            <div className="plaque-grid items-center">
              <div className="plaque-col">
                <Slot url={zh.formUrl} label={zh.form} />
                <a className="text-link self-start" href={'mailto:' + SITE_CONFIG.email}>
                  <Mail size={16} />
                  {SITE_CONFIG.email}
                </a>
              </div>
              {zh.qrSrc ? (
                <img className="w-32" src={zh.qrSrc} alt={zh.qr} />
              ) : (
                <div className="qr">
                  <QrCode size={28} />
                  {zh.qr}
                  <small>{ui.pending.zh}</small>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </>
  )
}
