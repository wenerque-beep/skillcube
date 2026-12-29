import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './skins.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource/orbitron/latin-900.css'
import '@fontsource/bungee/latin-400.css'
import '@fontsource/black-ops-one/latin-400.css'
import '@fontsource/zcool-qingke-huangyou/chinese-simplified-400.css'
import './foundry.css'

const SELECTOR = '.dock button, .plane, .details article, .shelf-card-item, .shelf-side, .shelf-slot, .api-tracks a'

function trackPointer() {
  let frame = 0
  let px = 0
  let py = 0

  let previous: HTMLElement | null = null
  const write = () => {
    frame = 0
    const hit = document.elementFromPoint(px, py) as Element | null
    const target = hit?.closest(SELECTOR) as HTMLElement | null
    if (previous && previous !== target) delete previous.dataset.pointer
    previous = target
    if (!target) return
    const rect = target.getBoundingClientRect()
    target.style.setProperty('--mx', Math.round(px - rect.left) + 'px')
    target.style.setProperty('--my', Math.round(py - rect.top) + 'px')
    target.dataset.pointer = 'true'
  }

  const handle = (e: PointerEvent) => {
    px = e.clientX
    py = e.clientY
    if (e.pointerType !== 'mouse') return
    if (frame) return
    frame = requestAnimationFrame(write)
  }

  window.addEventListener('pointermove', handle, { passive: true })
  window.addEventListener('pointerdown', handle, { passive: true })
}

trackPointer()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
