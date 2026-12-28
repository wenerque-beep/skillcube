import { useEffect, useRef } from 'react'
import { SITE_CONFIG } from '../data/content'
import type { FaceProps } from '../types'

/**
 * Config-gated Giscus comments slot.
 * Stays completely hidden until SITE_CONFIG.giscus.enabled, repoId, and categoryId are filled.
 */
export default function GiscusSlot({ lang }: FaceProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cfg = SITE_CONFIG.giscus
  const active = Boolean(cfg.enabled && cfg.repo && cfg.repoId && cfg.categoryId)

  useEffect(() => {
    if (!active) return
    const container = containerRef.current
    if (!container) return
    container.innerHTML = ''
    const script = document.createElement('script')
    script.src = 'https://giscus.app/client.js'
    script.async = true
    script.crossOrigin = 'anonymous'
    script.setAttribute('data-repo', cfg.repo)
    script.setAttribute('data-repo-id', cfg.repoId)
    script.setAttribute('data-category', cfg.category)
    script.setAttribute('data-category-id', cfg.categoryId)
    script.setAttribute('data-mapping', cfg.mapping)
    script.setAttribute('data-strict', cfg.strict)
    script.setAttribute('data-reactions-enabled', cfg.reactionsEnabled)
    script.setAttribute('data-emit-metadata', cfg.emitMetadata)
    script.setAttribute('data-input-position', cfg.inputPosition)
    script.setAttribute('data-theme', lang === 'zh' ? 'light' : 'dark_dimmed')
    script.setAttribute('data-lang', cfg.lang[lang])
    container.appendChild(script)
    return () => {
      container.innerHTML = ''
    }
  }, [active, cfg, lang])

  if (!active) return null
  return (
    <section className="giscus-slot" aria-label={lang === 'zh' ? '社区讨论' : 'Community discussion'}>
      <div ref={containerRef} />
    </section>
  )
}
