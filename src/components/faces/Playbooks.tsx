import { useState } from 'react'
import { creatorPlatforms, playbooks, setupCommands } from '../../data/content'
import type { FaceProps } from '../../types'
import { CopyText, Slot } from './Shared'
import './playbooks.css'

type TabId = 'all' | 'cli' | 'platforms' | 'writing' | 'free'

export default function Playbooks({ lang }: FaceProps) {
  const tabs: Array<{ id: TabId; label: string }> =
    lang === 'zh'
      ? [
          { id: 'all', label: '全部' },
          { id: 'cli', label: 'CLI 与导入' },
          { id: 'platforms', label: '平台接入' },
          { id: 'writing', label: '写作办公' },
          { id: 'free', label: '免费算力' }
        ]
      : [
          { id: 'all', label: 'All' },
          { id: 'cli', label: 'CLI & Setup' },
          { id: 'writing', label: 'Writing & Office' },
          { id: 'free', label: 'Free Compute' }
        ]

  const [tab, setTab] = useState<TabId>('all')
  const showCli = tab === 'all' || tab === 'cli'
  const showPlatforms = lang === 'zh' && (tab === 'all' || tab === 'platforms')
  const filteredPlaybooks = playbooks.filter(p => {
    if (tab === 'all') return true
    if (tab === 'writing') return p.category.en !== 'Zero-Cost Setup'
    if (tab === 'free') return p.category.en === 'Zero-Cost Setup'
    return false
  })

  return (
    <section className="drawer">
      <div className="drawer-tabs" role="tablist" aria-label={lang === 'zh' ? '索引分类' : 'Index tabs'}>
        {tabs.map(item => (
          <button
            key={item.id}
            role="tab"
            className="drawer-tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="drawer-panel" role="tabpanel" key={tab + lang}>
        {showCli && (
          <section className="space-y-3" aria-label={lang === 'en' ? 'One-line setup commands' : 'CLI 与导入'}>
            <h3>{lang === 'en' ? 'CLI & Setup' : 'CLI 与本地导入'}</h3>
            <div className="split">
              {setupCommands.map(cmd => (
                <article key={cmd.tool}>
                  <strong className="accent">{cmd.tool}</strong>
                  <div className="cli-slot">
                    <code>{cmd.command}</code>
                    <CopyText lang={lang} text={cmd.command} />
                  </div>
                  <small>{cmd.note[lang]}</small>
                </article>
              ))}
            </div>
          </section>
        )}

        {showPlatforms && (
          <section className="space-y-3" aria-label="创作者平台接入">
            <h3>平台接入通关卡（5 平台清单）</h3>
            <small>以下仅整理通用准备与合规自检要点，具体门槛、分成与审核标准以各平台官方公告为准；本站不提供任何官方一键 CLI 代提交。</small>
            <div className="split">
              {creatorPlatforms.map(platform => (
                <article key={platform.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4>{platform.name}</h4>
                    <span className="badge">{platform.tagline}</span>
                  </div>
                  <p className="platform-threshold">{platform.threshold}</p>
                  <p>{platform.fit}</p>
                  <ol className="list-decimal pl-5 space-y-1 text-sm">
                    {platform.checklist.map(step => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <div className="bio-box">
                    <div className="flex items-center justify-between gap-2">
                      <small className="accent">可复制简介模板</small>
                      <CopyText lang={lang} text={platform.bioTemplate} />
                    </div>
                    <p>{platform.bioTemplate}</p>
                  </div>
                  <Slot url={platform.url} label={platform.entryLabel} />
                </article>
              ))}
            </div>
          </section>
        )}

        {filteredPlaybooks.length > 0 && (
          <section className="space-y-3">
            {tab === 'all' && <h3>{lang === 'en' ? 'Workflow playbooks' : '写作办公与免费算力'}</h3>}
            <div className="split">
              {filteredPlaybooks.map(p => (
                <article key={p.category.en}>
                  <small className="accent">{p.category[lang]}</small>
                  <h3>{p.title[lang]}</h3>
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    {p.steps.map(s => (
                      <li key={s.en}>{s[lang]}</li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
