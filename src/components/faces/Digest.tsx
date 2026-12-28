import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { SITE_CONFIG, digest as copy } from '../../data/content'
import type { Digest as Snapshot, FaceProps } from '../../types'
import { Link } from './Shared'
import './digest.css'

function valid(d: Snapshot) {
  return (
    typeof d?.updated === 'string' &&
    !isNaN(Date.parse(d.updated)) &&
    typeof d.sample === 'boolean' &&
    Array.isArray(d.entries) &&
    d.entries.length > 0 &&
    d.entries.every(
      item =>
        /^[\w.-]+\/[\w.-]+$/.test(item.repo) &&
        item.url === SITE_CONFIG.repoBase + item.repo &&
        (item.stars === null || (Number.isSafeInteger(item.stars) && item.stars >= 0)) &&
        typeof item.language === 'string' &&
        typeof item.summary?.en === 'string' &&
        typeof item.summary.zh === 'string'
    )
  )
}

function formatCalendar(dateStr: string, lang: 'en' | 'zh') {
  const date = new Date(dateStr + 'T00:00:00')
  const day = String(date.getDate()).padStart(2, '0')
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const wkZh = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
  const wkEn = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][date.getDay()]
  return {
    day,
    meta: lang === 'zh' ? `${year} · ${month} · ${wkZh}` : `${year} · ${month} · ${wkEn}`
  }
}

export default function Digest({ lang }: FaceProps) {
  const [data, set] = useState<Snapshot | null | 'error'>(null)
  const [attempt, retry] = useState(0)
  const [monthMode, setMonthMode] = useState<'current' | 'prev'>('current')

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 12000)
    let alive = true
    fetch(SITE_CONFIG.digest, { signal: controller.signal, cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => {
        if (alive) set(valid(d) ? d : 'error')
      })
      .catch(() => {
        if (alive) set('error')
      })
      .finally(() => clearTimeout(timer))
    return () => {
      alive = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [attempt])

  if (!data) return <p role="status">{copy.loading[lang]}</p>
  if (data === 'error') {
    return (
      <div role="alert">
        <p>{copy.error[lang]}</p>
        <button
          className="text-link mt-4"
          onClick={() => {
            set(null)
            retry(n => n + 1)
          }}
        >
          {copy.retry[lang]}
        </button>
      </div>
    )
  }

  const cal = formatCalendar(data.updated, lang)

  return (
    <div className="digest-layout">
      <aside className="tear-cal-wrap">
        <div className="tear-cal">
          <div className="tear-bar" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 12 12">
              <circle cx="6" cy="6" r="4.5" fill="var(--base)" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
            </svg>
            <svg width="10" height="10" viewBox="0 0 12 12">
              <circle cx="6" cy="6" r="4.5" fill="var(--base)" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
            </svg>
          </div>
          <time dateTime={data.updated} className="tear-day">{cal.day}</time>
          <span className="tear-meta">{cal.meta}</span>
          {data.sample && <span className="tear-sample">{copy.sample[lang]}</span>}
        </div>
        <div className="tear-switch" role="group" aria-label={lang === 'zh' ? '月份切换' : 'Month switch'}>
          <button aria-pressed={monthMode === 'prev'} onClick={() => setMonthMode('prev')}>
            {lang === 'zh' ? '上月归档' : 'Prev month'}
          </button>
          <button aria-pressed={monthMode === 'current'} onClick={() => setMonthMode('current')}>
            {lang === 'zh' ? '本月' : 'This month'}
          </button>
        </div>
      </aside>

      {monthMode === 'prev' ? (
        <div className="timeline-empty">
          {lang === 'zh'
            ? '上月暂无历史归档记录（当前仅维护每日最新开源快照）。'
            : 'No archived snapshot for the previous month yet.'}
        </div>
      ) : (
        <section className="timeline" aria-label={lang === 'zh' ? '开源速报时间轴' : 'Digest timeline'}>
          {data.entries.map(item => (
            <article key={item.repo} className="timeline-item">
              <span className="timeline-dot" aria-hidden="true" />
              <div className="timeline-row1">
                <Link url={item.url} label={item.repo} />
                {item.tag?.[lang] && <span className="badge">{item.tag[lang]}</span>}
                {data.sample && <span className="badge">{copy.sample[lang]}</span>}
                <span className="timeline-stars">
                  <Star size={13} className="accent" />
                  {item.stars !== null ? item.stars.toLocaleString(lang) : '—'}
                </span>
              </div>
              <p className="timeline-summary">{item.summary[lang]}</p>
              <div className="timeline-row3">
                <span className="badge">{item.language || (lang === 'zh' ? '未标注' : 'Unknown')}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
