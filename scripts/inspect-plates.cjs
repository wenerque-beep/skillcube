const { chromium } = require('playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'http://localhost:4182'
const OUT = 'docs/acceptance/v2-1/plates'
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const errors = []
  let count = 0
  fs.mkdirSync(OUT, { recursive: true })
  let server
  let browser
  try {
    server = await (await import('vite')).preview({ preview: { port: 4182, strictPort: true, host: 'localhost' } })
    browser = await chromium.launch({ channel: 'msedge', headless: true })
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
    for (const lang of ['en', 'zh']) {
      await page.goto(`${BASE}/apis/?lang=${lang}`, { waitUntil: 'networkidle' })
      const channels = page.locator('.channels button')
      const chCount = await channels.count()
      for (let c = 0; c < chCount; c++) {
        await channels.nth(c).click()
        const meters = page.locator('.meter button')
        const mCount = await meters.count()
        for (let m = 0; m < mCount; m++) {
          await meters.nth(m).click()
          const canvas = page.locator('.drum-host canvas[data-live=true]')
          if (m === 0) {
            await canvas.first().waitFor({ state: 'visible', timeout: 30000 })
            await sleep(1350)
            await page.evaluate(() => document.fonts && document.fonts.ready)
          } else {
            await canvas.first().waitFor({ state: 'visible', timeout: 30000 })
          }
          await sleep(440)
          const h3 = norm(await page.locator('.instrument h3').innerText())
          const aria = norm(await page.locator('.drum-handle').getAttribute('aria-label'))
          if (h3 !== aria) errors.push(`${lang}/${c}/${m}: label mismatch "${h3}" != "${aria}"`)
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
          if (overflow) errors.push(`${lang}/${c}/${m}: horizontal overflow`)
          const zhLeak = await page.evaluate(() => {
            const re = /[\u4e00-\u9fff]/
            const rig = document.querySelector('.api-rig')
            if (!rig) return false
            return re.test(rig.innerText || '')
          })
          if (lang === 'en' && zhLeak) errors.push(`${lang}/${c}/${m}: Chinese content in EN .api-rig`)
          const zhInApis = await page.evaluate(() => {
            const re = /[\u4e00-\u9fff]/
            const el = document.querySelector('.api-rig') || document.querySelector('main') || document.body
            return re.test(el.innerText || '')
          })
          if (lang === 'zh' && !zhInApis) errors.push(`${lang}/${c}/${m}: expected Chinese content in APIs`)
          const handle = page.locator('.drum-handle')
          const box = await handle.boundingBox()
          if (box) {
            const file = path.join(OUT, `${lang}-${c}-${m}.jpg`)
            await page.screenshot({ path: file, type: 'jpeg', quality: 90, clip: box })
            count++
          } else errors.push(`${lang}/${c}/${m}: no boundingBox`)
          await page.locator('.engage').click()
          const slab = page.locator('.code-slab pre')
          const envBtn = page.locator('.code-slab button', { hasText: /^\.env$/ })
          await envBtn.first().click()
          await sleep(150)
          const text = await slab.innerText()
          if (!text.includes('MODEL=')) errors.push(`${lang}/${c}/${m}: .env missing MODEL=`)
          const curlBtn = page.locator('.code-slab button', { hasText: /curl/i })
          await curlBtn.first().click()
          await sleep(150)
          const curlText = await slab.innerText()
          if (!/curl/i.test(curlText)) errors.push(`${lang}/${c}/${m}: curl mode missing curl`)
        }
      }
    }
    if (count !== 30) errors.push(`expected 30 captures (14 en + 16 zh), got ${count}`)
  } catch (e) {
    errors.push('fatal: ' + (e && e.stack || e))
  } finally {
    if (browser) await browser.close().catch(() => {})
    if (server) await server.close().catch(() => {})
  }
  try {
    fs.writeFileSync(path.join(OUT, 'errors.json'), JSON.stringify({ count, errors }, null, 2))
  } catch (e) {
    console.error('failed to write errors.json', e)
  }
  console.log(`plates: ${count}${errors.length ? ' errors: ' + errors.join(' | ') : ''}`)
  if (errors.length) process.exitCode = 1
})()
