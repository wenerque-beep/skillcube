import { useState } from 'react'
import { Download, Eye } from 'lucide-react'
import { packs } from '../../data/content'
import type { FaceProps, PackItem } from '../../types'
import { CopyText } from './Shared'
import './shelf.css'

function LayerCoverSvg({ code, version, muted = false }: { code: string; version: string; muted?: boolean }) {
  return (
    <div className={`shelf-cover ${muted ? 'is-muted' : ''}`}>
      <span className="shelf-cover-code">{code}</span>
      <span className="shelf-cover-ver">{version}</span>
      <svg viewBox="0 0 320 140" className="shelf-cover-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`lg-${code.replace(/\s+/g, '')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map(i => {
          const y = 104 - i * 13
          const w = 160 - i * 10
          const x = (320 - w) / 2
          return (
            <g key={i}>
              <path
                d={`M ${x} ${y} L ${x + w / 2} ${y - 10} L ${x + w} ${y} L ${x + w / 2} ${y + 10} Z`}
                fill={`url(#lg-${code.replace(/\s+/g, '')})`}
                stroke="var(--primary)"
                strokeOpacity={muted ? 0.35 : 0.45 + i * 0.08}
                strokeWidth="1"
              />
              <circle cx={x + w / 2} cy={y} r="1.6" fill="var(--primary)" opacity={muted ? 0.4 : 0.85} />
            </g>
          )
        })}
        <line x1="56" y1="122" x2="264" y2="122" stroke="var(--edge)" strokeDasharray="3 4" />
        <text x="160" y="135" textAnchor="middle" className="shelf-cover-label">
          6-LAYER STACK
        </text>
      </svg>
    </div>
  )
}

export default function Packs({ lang }: FaceProps) {
  const { copy, items, roadmap } = packs
  const [filter, setFilter] = useState<string>('all')
  const [selected, setSelected] = useState<PackItem>(items[0])

  const visiblePacks =
    filter === 'all'
      ? items
      : filter === 'roadmap'
        ? []
        : items.filter(p => p.category === filter)
  const visibleRoadmap =
    filter === 'all' || filter === 'roadmap'
      ? roadmap
      : roadmap.filter(r => r.category === filter)

  const countLabel =
    lang === 'zh'
      ? `${items.length} 个可用 · ${roadmap.length} 个路线图`
      : `${items.length} AVAILABLE · ${roadmap.length} ROADMAP`

  return (
    <section className="shelf" data-shelf-pack-list>
      <div className="shelf-bar">
        <div className="shelf-filters" role="group" aria-label={copy.title[lang]}>
          {copy.filters.map(f => (
            <button
              key={f.id}
              className="chip"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label[lang]}
            </button>
          ))}
        </div>
        <span className="shelf-counter">{countLabel}</span>
      </div>

      <div className="shelf-cards">
        {visiblePacks.map(p => (
          <article
            key={p.id}
            data-pack={p.id}
            className={`shelf-card-item ${p.featured && filter === 'all' ? 'is-featured' : ''} ${selected.id === p.id ? 'is-selected' : ''}`}
          >
            <LayerCoverSvg code={p.code} version={p.version} />
            <div className="shelf-card-body">
              <div className="shelf-card-info">
                <div className="shelf-title-row">
                  <h3>{p.title[lang]}</h3>
                  {p.featured && <span className="shelf-kicker">{copy.featured[lang]}</span>}
                </div>
                <p className="shelf-summary">{p.summary[lang]}</p>
                <div className="shelf-tags">
                  {p.tags[lang].slice(0, 4).map(tag => (
                    <span key={tag} className="badge">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="shelf-card-cta">
                <div className="shelf-cta-row">
                  <a className="action" href={p.href} download>
                    <Download size={15} />
                    {copy.download[lang]}
                  </a>
                  <button
                    className="shelf-btn"
                    onClick={() => {
                      setSelected(p)
                      document.getElementById('pack-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                    }}
                  >
                    <Eye size={14} />
                    {copy.details[lang]}
                  </button>
                </div>
                <div className="shelf-tiers">
                  {p.tiers.map(tier => (
                    <span key={tier} className="shelf-tier">{tier}</span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}

        {visibleRoadmap.map(r => (
          <article key={r.id} data-roadmap={r.id} className="shelf-card-item is-roadmap">
            <LayerCoverSvg code={r.code} version={lang === 'zh' ? '规划中' : 'SOON'} muted />
            <div className="shelf-card-body">
              <div className="shelf-card-info">
                <h3>{r.title[lang]}</h3>
                <p className="shelf-summary">{r.note[lang]}</p>
                <div className="shelf-tags">
                  {r.tags[lang].map(tag => (
                    <span key={tag} className="badge">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="shelf-card-cta">
                <button className="action" disabled aria-disabled="true">
                  {copy.soon[lang]}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section id="pack-detail" className="shelf-detail" aria-label={selected.title[lang]}>
        <div className="shelf-detail-head">
          <div>
            <small className="shelf-kicker">{selected.code} · {selected.version}</small>
            <h3>{selected.title[lang]}</h3>
          </div>
          <span className="shelf-counter">{selected.file}</span>
        </div>

        <div className="shelf-detail-block">
          <h4>1 · {copy.arch[lang]}</h4>
          <ol className="shelf-layers">
            {copy.layers.map(layer => (
              <li key={layer.id}>
                <span className="shelf-layer-id">{layer.id}</span>
                <strong>{layer.name[lang]}</strong>
                <small>{layer.role[lang]}</small>
              </li>
            ))}
          </ol>
        </div>

        <div className="shelf-detail-block">
          <h4>2 · {copy.tree[lang]}</h4>
          <pre className="shelf-tree">{selected.tree.join('\n')}</pre>
        </div>

        <div className="shelf-detail-block">
          <h4>3 · {copy.showcase[lang]}</h4>
          <small>{copy.evalNote[lang]}</small>
          <div className="shelf-eval-grid">
            {copy.evalCols.map(col => (
              <div key={col.code} className="shelf-slot" data-slot={col.code}>
                <div className="shelf-slot-head">
                  <strong>{col.code}</strong>
                  <span>{col.label[lang]}</span>
                </div>
                <small>{col.desc[lang]}</small>
                <span className="shelf-slot-pending">{copy.empty[lang]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="shelf-detail-block">
          <h4>4 · {copy.install[lang]}</h4>
          <div className="shelf-install">
            <code>{selected.install}</code>
            <div className="shelf-cta-row">
              {selected.install && <CopyText lang={lang} text={selected.install} />}
              <a className="action" href={selected.href} download>
                <Download size={15} />
                {copy.download[lang]}
              </a>
            </div>
          </div>
        </div>
      </section>
    </section>
  )
}
