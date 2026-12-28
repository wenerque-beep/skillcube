import { useState, type CSSProperties } from 'react'
import { Download } from 'lucide-react'
import { kit, kits, ui } from '../../data/content'
import type { FaceProps } from '../../types'
import { CopyText, DownloadKit, Link, Slot } from './Shared'
import './kits.css'

type BoxSpec = {
  id: string
  code: string
  title: string
  spine: string
  badge: string
  accent: string
  desc: string
  template?: string
  url?: string | null
  urlLabel?: string
  downloadHref?: string
}

function BoxEmblem({ variant }: { variant: number }) {
  if (variant % 3 === 0) {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <rect x="14" y="14" width="52" height="52" rx="10" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.65" />
        <rect x="26" y="26" width="28" height="28" rx="6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="40" cy="40" r="4" fill="currentColor" />
      </svg>
    )
  }
  if (variant % 3 === 1) {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <polygon points="40,12 66,27 66,53 40,68 14,53 14,27" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.5" />
        <line x1="40" y1="12" x2="40" y2="68" stroke="currentColor" strokeOpacity="0.5" />
        <line x1="14" y1="27" x2="66" y2="53" stroke="currentColor" strokeOpacity="0.5" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="40" cy="40" r="14" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
      <line x1="16" y1="40" x2="64" y2="40" stroke="currentColor" strokeOpacity="0.55" />
    </svg>
  )
}

function CollectorBox({
  spec,
  index,
  selected,
  onSelect
}: {
  spec: BoxSpec
  index: number
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      className="box-slot"
      aria-pressed={selected}
      onClick={onSelect}
      style={{ '--box-accent': spec.accent } as CSSProperties}
    >
      <div className="box-3d">
        <div className="box-face box-spine" aria-hidden="true">
          <span>{spec.spine}</span>
          <span>{spec.code}</span>
        </div>
        <div className="box-face box-front">
          <div className="box-strip" />
          <div className="box-top">
            <span className="box-code">{spec.code}</span>
            <strong className="box-title">{spec.title}</strong>
          </div>
          <div className="box-emblem">
            <BoxEmblem variant={index} />
          </div>
          <div className="box-foot">
            <span>{spec.badge}</span>
            <span>3D</span>
          </div>
        </div>
      </div>
    </button>
  )
}

export default function Kits({ lang }: FaceProps) {
  const enBoxes: BoxSpec[] = [
    {
      id: 'everyday-starter',
      code: 'KIT 00',
      title: 'Everyday Suite',
      spine: 'EVERYDAY SUITE v1.0',
      badge: 'MIT · FREE',
      accent: '#59f1d4',
      desc: kits.description.en,
      downloadHref: kit.download
    },
    ...kits.en.items.map((item, i) => ({
      id: item.title,
      code: `KIT 0${i + 1}`,
      title: item.title,
      spine: `${item.tool} · ${item.title}`,
      badge: item.tool.toUpperCase(),
      accent: i === 0 ? '#80baff' : '#b9a1ff',
      desc: item.template,
      template: item.template,
      url: item.url,
      urlLabel: `${item.tool} · ${kits.en.notes}`
    }))
  ]

  const zhOriginalBoxes: BoxSpec[] = [
    {
      id: 'zh-starter',
      code: 'KIT 00',
      title: '免费入门双包',
      spine: '格物 · 免费入门包',
      badge: 'MIT 免费',
      accent: '#2f7d6d',
      desc: kits.description.zh,
      downloadHref: kit.download
    },
    ...kits.zh.items.map((item, i) => ({
      id: `zh-pro-${i}`,
      code: `KIT 0${i + 1}`,
      title: item.title,
      spine: `格物原创 · ${item.title}`,
      badge: '原创进阶',
      accent: i === 0 ? '#4a6fa5' : '#c27d38',
      desc: item.desc
    }))
  ]

  const zhCollectorBoxes: BoxSpec[] = kits.zh.thirdPartyItems.map((item, i) => ({
    id: `zh-3p-${i}`,
    code: `EX 0${i + 1}`,
    title: item.title,
    spine: `第三方外链 · ${item.title}`,
    badge: '外链展位',
    accent: '#64748b',
    desc: item.desc,
    url: item.url,
    urlLabel: ui.pending.zh
  }))

  const initialBox = lang === 'en' ? enBoxes[0] : zhOriginalBoxes[0]
  const [selectedId, setSelectedId] = useState(initialBox.id)
  const allBoxes = lang === 'en' ? enBoxes : [...zhOriginalBoxes, ...zhCollectorBoxes]
  const current = allBoxes.find(b => b.id === selectedId) ?? initialBox

  return (
    <section className="kits-stage">
      {lang === 'en' ? (
        <div>
          <div className="kits-row-head">
            <h3>{kits.en.title}</h3>
            <small>Select a box to inspect template or download</small>
          </div>
          <div className="kits-shelf-wrap">
            <div className="kits-rail">
              {enBoxes.map((b, i) => (
                <CollectorBox
                  key={b.id}
                  spec={b}
                  index={i}
                  selected={current.id === b.id}
                  onSelect={() => setSelectedId(b.id)}
                />
              ))}
            </div>
            <div className="kits-ledge" aria-hidden="true" />
          </div>
        </div>
      ) : (
        <>
          <div>
            <div className="kits-row-head">
              <h3>原创进阶盒</h3>
              <small>点击盒体查看详情与外链入口</small>
            </div>
            <div className="kits-shelf-wrap">
              <div className="kits-rail">
                {zhOriginalBoxes.map((b, i) => (
                  <CollectorBox
                    key={b.id}
                    spec={b}
                    index={i}
                    selected={current.id === b.id}
                    onSelect={() => setSelectedId(b.id)}
                  />
                ))}
              </div>
              <div className="kits-ledge" aria-hidden="true" />
            </div>
          </div>

          <div>
            <div className="kits-row-head">
              <h3>珍藏品货架（第三方原创外链展位）</h3>
              <small>仅展示外部核验作品</small>
            </div>
            <div className="kits-shelf-wrap">
              <div className="kits-rail">
                {zhCollectorBoxes.map((b, i) => (
                  <CollectorBox
                    key={b.id}
                    spec={b}
                    index={i + 2}
                    selected={current.id === b.id}
                    onSelect={() => setSelectedId(b.id)}
                  />
                ))}
              </div>
              <div className="kits-ledge" aria-hidden="true" />
            </div>
          </div>
        </>
      )}

      <article className="kits-detail">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <small className="accent font-mono">{current.code} · {current.badge}</small>
            <h3>{current.title}</h3>
          </div>
          {current.downloadHref && (
            <div className="flex flex-wrap gap-3 items-center">
              <DownloadKit lang={lang} />
              {lang === 'zh' && (
                <a href={kit.zhDownload} download className="text-link">
                  <Download size={16} />
                  {kit.zhName}.zip
                </a>
              )}
            </div>
          )}
        </div>
        <p>{current.desc}</p>
        {current.template && (
          <div className="flex flex-wrap justify-between gap-2">
            <CopyText text={current.template} lang={lang} />
            {current.url && current.urlLabel && <Link url={current.url} label={current.urlLabel} />}
          </div>
        )}
        {lang === 'zh' && !current.downloadHref && (
          <div className="split">
            {kits.zh.stores.map(s => (
              <div key={s.name} className="badge">
                <Slot url={s.url} label={s.name} />
              </div>
            ))}
          </div>
        )}
      </article>

      {lang === 'zh' && <p className="kits-disclaimer">{kits.zh.note}</p>}
    </section>
  )
}
