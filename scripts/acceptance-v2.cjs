'use strict';

const path = require('node:path');
const fs = require('node:fs/promises');
const { chromium } = require('playwright-core');

const origin = 'http://localhost:4179';
const output = path.resolve(__dirname, '..', 'docs', 'acceptance', 'v2-1');
const desktop = { width: 1440, height: 960 };
const mobile = { width: 390, height: 844 };
const stages = ['home', 'drum', 'breakout', 'setup', 'gacha', 'drop', 'reveal', 'mobile', 'mobile-gacha'];
const failures = [];
const captures = new Set();

function fail(scope, error) {
  const message = error instanceof Error ? error.message : String(error);
  failures.push({ scope, message });
  console.error('[FAIL]', scope, message);
  process.exitCode = 1;
}

function check(value, message) {
  if (!value) throw new Error(message);
}

async function runLanguage(browser, lang) {
  const context = await browser.newContext({
    viewport: desktop, deviceScaleFactor: 1,
    locale: lang === 'zh' ? 'zh-CN' : 'en-US',
    reducedMotion: 'no-preference'
  });
  let current = 'context';
  const report = error => fail(lang + '/' + current, error);
  async function step(name, fn) {
    current = name;
    try {
      await fn();
      console.log('[OK]', lang, name);
      return true;
    } catch (error) {
      report(error);
      return false;
    }
  }

  try {
    await step('clipboard permissions', () => context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin }));
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    page.setDefaultNavigationTimeout(20000);
    page.on('pageerror', error => report('Uncaught browser error: ' + error.message));
    page.on('crash', () => report('Browser page crashed'));
    page.on('console', message => {
      if (message.type() === 'error') report('Console: ' + message.text());
      if (message.type() === 'warning' && /context lost|webgl.*failed/i.test(message.text())) report(message.text());
    });
    page.on('response', response => {
      if (response.status() >= 400 && response.url().startsWith(origin + '/')) {
        report('HTTP ' + response.status() + ' ' + new URL(response.url()).pathname);
      }
    });
    page.on('requestfailed', request => {
      const reason = request.failure()?.errorText || 'unknown';
      if (request.url().startsWith(origin + '/') && reason !== 'net::ERR_ABORTED') {
        report('Request failed: ' + new URL(request.url()).pathname + ' ' + reason);
      }
    });

    const loc = selector => page.locator(selector);
    const pause = ms => page.waitForTimeout(ms);
    const visible = selector => loc(selector).first().waitFor({ state: 'visible' });
    const dialog = 'dialog[open]';
    const action = dialog + ' .gacha-controls .action';
    const trigger = '.capsule__trigger';
    const apiUrl = origin + '/apis/?lang=' + lang;

    async function visit(url, view) {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
      check(response && response.ok(), 'Navigation failed for ' + view);
      await visible('.app[data-view=' + view + ']');
      await page.waitForFunction(language => document.documentElement.lang === language, lang === 'zh' ? 'zh-CN' : 'en');
    }

    async function webgl(stage, host, fallback) {
      const live = 'canvas[data-live=true]';
      let selector = host + ' ' + live;
      if (fallback) {
        try {
          await loc(host).first().waitFor({ state: 'attached', timeout: 4000 });
        } catch {
          report('Missing WebGL host ' + host + '; checking scoped fallback ' + fallback);
          selector = fallback + ' ' + live;
        }
      }
      const canvas = loc(selector).first();
      await canvas.waitFor({ state: 'visible', timeout: 15000 });
      const info = await canvas.evaluate(element => {
        const gl = element.getContext('webgl2') || element.getContext('webgl');
        if (!gl || gl.isContextLost()) return null;
        const extension = gl.getExtension('WEBGL_debug_renderer_info');
        return {
          renderer: gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
          vendor: gl.getParameter(extension ? extension.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
          version: gl.getParameter(gl.VERSION),
          width: gl.drawingBufferWidth, height: gl.drawingBufferHeight
        };
      });
      check(info && info.width > 0 && info.height > 0, stage + ': live WebGL context unavailable');
      console.log('[GPU]', lang, stage, JSON.stringify(info));
    }

    const drumGL = name => webgl(name, '.drum-host', '.drum-handle');
    const gachaGL = name => webgl(name, dialog + ' .gacha-host', dialog);

    async function shoot(name, ready) {
      if (ready) await step(name + ' WebGL', ready);
      await step(name + ' settle', async () => {
        await page.mouse.move(2, 2);
        await page.evaluate(async () => {
          await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 3000))]);
        });
        await pause(1300);
      });
      await step(name + ' layout', async () => {
        const metrics = await page.evaluate(() => {
          const root = document.documentElement;
          const modal = document.querySelector('dialog[open]');
          return {
            viewport: [innerWidth, innerHeight],
            document: [root.scrollWidth, root.scrollHeight],
            overflow: Math.max(0, root.scrollWidth - root.clientWidth),
            modalOverflow: modal ? Math.max(0, modal.scrollWidth - modal.clientWidth) : 0,
            liveCanvases: document.querySelectorAll('canvas[data-live=true]').length,
            scrollY: Math.round(scrollY),
            elapsedMs: Math.round(performance.now())
          };
        });
        console.log('[METRICS]', lang, name, JSON.stringify(metrics));
        check(metrics.overflow <= 2, 'Horizontal page overflow: ' + metrics.overflow + 'px');
        check(metrics.modalOverflow <= 2, 'Horizontal dialog overflow: ' + metrics.modalOverflow + 'px');
      });
      await step(name + ' screenshot', async () => {
        const file = lang + '-' + name + '.jpg';
        const bytes = await page.screenshot({
          path: path.join(output, file), type: 'jpeg', quality: 91,
          fullPage: false, caret: 'hide', timeout: 20000
        });
        check(bytes.length > 0, 'Empty screenshot');
        captures.add(file);
        console.log('[JPEG]', file, bytes.length, 'bytes');
      });
    }

    async function openGacha() {
      if (!(await loc(dialog).count())) await loc(trigger).click();
      await visible(dialog);
      await page.waitForFunction(() => {
        const el = document.querySelector('dialog[open]');
        if (!(el instanceof HTMLDialogElement) || !el.matches(':modal')) return false;
        const r = el.getBoundingClientRect();
        return Math.abs(r.left) <= 3 && Math.abs(r.top) <= 3 &&
          Math.abs(r.width - innerWidth) <= 4 && Math.abs(r.height - innerHeight) <= 4;
      }, undefined, { timeout: 4500 });
    }

    async function closeGacha() {
      if (!(await loc(dialog).count())) return;
      await page.keyboard.press('Escape');
      await loc(dialog).waitFor({ state: 'hidden', timeout: 3500 });
    }

    async function copyMode(mode) {
      const slab = loc('.code-slab');
      const button = slab.getByRole('button', { name: mode, exact: true });
      await button.click();
      await page.waitForFunction(label => Array.from(document.querySelectorAll('.code-slab button')).some(
        el => el.textContent.trim() === label && el.getAttribute('aria-pressed') === 'true'
      ), mode);
      const text = await slab.locator('pre').textContent();
      check(text && text.trim(), 'Empty ' + mode + ' example');
      await page.evaluate(() => navigator.clipboard.writeText('acceptance-clipboard-sentinel'));
      await slab.locator('button.text-link').click();
      const copied = await page.waitForFunction(async () => {
        const pre = document.querySelector('.code-slab pre');
        if (!pre) return false;
        const actual = await navigator.clipboard.readText();
        const normalize = s => s.split(String.fromCharCode(13)).join('');
        return normalize(actual) === normalize(pre.textContent);
      }, undefined, { timeout: 3500 }).then(() => true, () => false);
      check(copied, mode + ' clipboard does not match rendered example');
      console.log('[COPY]', lang, mode, text.length, 'characters');
    }

    async function crank() {
      const control = loc(action).first();
      await control.waitFor({ state: 'visible' });
      check(await control.isEnabled(), 'Crank unavailable before third draw');
      const before = await control.innerText();
      await control.click();
      await pause(650);
      await pause(400);
      await page.waitForFunction(({ selector, previous }) => {
        const el = document.querySelector(selector);
        const modal = document.querySelector('dialog[open]');
        if (!el || !modal || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
        const dropped = modal.matches('[data-phase=dropped],[data-state=dropped]') ||
          modal.querySelector('[data-phase=dropped],[data-state=dropped],.is-dropped');
        return Boolean(dropped || el.innerText.trim() !== previous.trim());
      }, { selector: action, previous: before }, { timeout: 5500 });
      check(!(await loc(dialog + ' .gacha-card').first().isVisible()), 'Card revealed before crack');
    }

    async function crack() {
      await loc(action).first().click();
      await pause(420);
      await visible(dialog + ' .gacha-card');
      await visible(dialog + ' .gacha-drawer-toggle');
    }

    async function nextDraw() {
      await closeGacha();
      await openGacha();
      await gachaGL('repeat draw');
      if (await loc(dialog + ' .gacha-card').first().isVisible()) {
        const again = loc(action).first();
        await again.click();
        await loc(dialog + ' .gacha-card').first().waitFor({ state: 'hidden' });
        const dropped = await loc(dialog + ' [data-phase=dropped], ' + dialog + ' [data-state=dropped]').count();
        if (dropped) return;
        const label = await again.innerText();
        if (/crack|open capsule|敲开|拆开|打开扭蛋|破壳/i.test(label)) return;
      }
      await crank();
    }

    async function verifyLimit() {
      await openGacha();
      await pause(1300);
      const result = await page.evaluate(() => {
        const modal = document.querySelector('dialog[open]');
        const control = modal?.querySelector('.gacha-controls .action');
        const trigger = document.querySelector('.capsule__trigger');
        const text = [modal?.innerText, trigger?.innerText].filter(Boolean).join(' ');
        const exhausted = /3\s*[/／]\s*3|0\s*[/／]\s*3|no (?:draws|turns|spins|plays) left|daily limit|come back tomorrow|out of (?:draws|turns|spins)|0 (?:left|remaining)|明天再来|今日已达上限|次数已用完|今日已用完|剩余\s*0/i.test(text);
        const disabled = Boolean(control && (control.disabled || control.getAttribute('aria-disabled') === 'true'));
        const enabledCrank = Boolean(control && !disabled && /crank|spin|draw|扭动|摇动|抽取|转动/i.test(control.innerText));
        return { exhausted, disabled, enabledCrank, hasControl: Boolean(control) };
      });
      console.log('[LIMIT]', lang, JSON.stringify(result));
      check(!result.enabledCrank && (result.disabled || result.exhausted), 'Daily limit of three not enforced');
    }

    await step('home navigation', () => visit(origin + '/?lang=' + lang, 'home'));
    await shoot('home', () => webgl('home', '.showroom'));

    await step('API navigation', () => visit(apiUrl, 'apis'));
    await shoot('drum', () => drumGL('drum'));
    await step('wheel changes provider', async () => {
      const handle = loc('.drum-handle');
      const before = await handle.getAttribute('aria-label');
      check(before, 'Missing initial drum label');
      await handle.hover();
      await page.mouse.wheel(0, 128);
      await page.waitForFunction(previous => {
        const label = document.querySelector('.drum-handle')?.getAttribute('aria-label');
        return Boolean(label && label !== previous);
      }, before);
      const after = await handle.getAttribute('aria-label');
      const meter = await loc('.meter button').evaluateAll(buttons => buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
      check(meter === 1, 'Wheel did not advance exactly one step');
      check((await loc('.instrument h3').innerText()).trim() === after, 'Instrument and drum disagree');
      console.log('[DRUM]', lang, before, '->', after);
      await pause(500);
    });

    await step('drum eject', async () => {
      await loc('.drum-handle').click();
      await visible('.breakout');
      await pause(1500);
    });
    await shoot('breakout', () => drumGL('breakout'));
    await step('breakout sling and spring', async () => {
      const badge = loc('.breakout');
      const start = await badge.boundingBox();
      check(start, 'Missing breakout bounds');
      const x = start.x + start.width / 2;
      const y = start.y + start.height / 2;
      const dx = x + 150 < desktop.width ? 135 : -135;
      const dy = y > 155 ? -95 : 95;
      await page.mouse.move(x, y);
      await page.mouse.down();
      try {
        await pause(550);
        await page.mouse.move(x + dx, y + dy, { steps: 18 });
        await pause(100);
        const moved = await badge.boundingBox();
        check(moved && Math.hypot(moved.x - start.x, moved.y - start.y) > 12, 'Breakout did not move during drag');
      } finally {
        await page.mouse.up();
      }
      await pause(1500);
      await page.waitForFunction(initial => {
        const el = document.querySelector('.breakout');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return Math.hypot(r.x + r.width / 2 - initial.x, r.y + r.height / 2 - initial.y) < 12;
      }, { x, y }, { timeout: 4500 });
      check(!(await loc('.code-slab').count()), 'Drag unexpectedly opened configuration');
    });
    await step('breakout second click', async () => {
      await loc('.breakout').click();
      await visible('.code-slab');
    });
    if (!(await loc('.code-slab').count())) {
      await step('recover setup for capture', async () => {
        await loc('.instrument .engage').click();
        await visible('.code-slab');
      });
    }
    await step('.env copy', () => copyMode('.env'));
    await step('curl copy', () => copyMode('curl'));
    await shoot('setup', () => drumGL('setup'));

    for (const [index, label] of [[1, lang === 'zh' ? '生图视觉' : 'Image'], [2, lang === 'zh' ? '视频生成' : 'Video']]) {
      await step('switch ' + label, async () => {
        const button = loc('.channels').getByRole('button', { name: label, exact: true });
        await button.click();
        await page.waitForFunction(i => document.querySelectorAll('.channels button')[i]?.getAttribute('aria-pressed') === 'true', index);
        await visible('.console-layout[data-phase=\"0\"] .drum-handle');
        await drumGL(label);
        check(!(await loc('.code-slab').count()), 'Track switch retained setup panel');
      });
    }

    await step('open native fullscreen gacha', openGacha);
    await shoot('gacha', () => gachaGL('gacha'));
    await step('draw 1 crank and drop', crank);
    await shoot('drop', () => gachaGL('drop'));
    await step('draw 1 crack and reveal', crack);
    await shoot('reveal', () => gachaGL('reveal'));
    await step('drawer toggle', async () => {
      const toggle = loc(dialog + ' .gacha-drawer-toggle').first();
      const initial = await toggle.getAttribute('aria-expanded');
      await toggle.click();
      await pause(400);
      if (initial !== null) check((await toggle.getAttribute('aria-expanded')) !== initial, 'Drawer state did not change');
      await toggle.click();
      await pause(400);
      if (initial !== null) check((await toggle.getAttribute('aria-expanded')) === initial, 'Drawer did not restore');
    });

    for (let draw = 2; draw <= 3; draw++) {
      await step('draw ' + draw + ' crank and drop', nextDraw);
      await step('draw ' + draw + ' reveal', crack);
    }
    await step('close after third draw', closeGacha);
    await step('daily limit before reload', verifyLimit);
    await step('reload preserving daily state', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await visible(trigger);
      await drumGL('reload');
    });
    await step('daily limit after reload', verifyLimit);
    await step('close desktop dialog', closeGacha);

    await step('mobile navigation', async () => {
      await page.setViewportSize(mobile);
      await visit(apiUrl, 'apis');
      await visible('.drum-handle');
    });
    await shoot('mobile', () => drumGL('mobile'));
    await step('mobile fullscreen gacha', openGacha);
    await shoot('mobile-gacha', () => gachaGL('mobile-gacha'));
  } finally {
    await context.close();
  }
}

async function main() {
  let server;
  let browser;
  try {
    await fs.mkdir(output, { recursive: true });
    const vite = await import('vite');
    server = await vite.preview({
      root: path.resolve(__dirname, '..'),
      preview: { host: 'localhost', port: 4179, strictPort: true, open: false }
    });
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    console.log('[BROWSER]', browser.version(), origin);
    for (const lang of ['en', 'zh']) {
      try {
        await runLanguage(browser, lang);
      } catch (error) {
        fail(lang + '/context', error);
      }
    }
  } finally {
    if (browser) {
      try { await browser.close(); } catch (error) { fail('browser cleanup', error); }
    }
    if (server) {
      try {
        if (typeof server.close === 'function') {
          await server.close();
        } else {
          await new Promise((resolve, reject) => {
            server.httpServer.close(error => error ? reject(error) : resolve());
            server.httpServer.closeIdleConnections?.();
          });
        }
      } catch (error) { fail('preview cleanup', error); }
    }
  }
  for (const lang of ['en', 'zh']) {
    for (const stage of stages) {
      const file = lang + '-' + stage + '.jpg';
      if (!captures.has(file)) fail('coverage', 'Missing capture: ' + file);
    }
  }
  console.log('[SUMMARY]', JSON.stringify({ screenshots: captures.size, expected: 18, failures: failures.length }));
}

main().catch(error => fail('acceptance', error));
