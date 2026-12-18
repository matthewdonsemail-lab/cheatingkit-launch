// Frame-exact captures of the real CheatingKit site.
// Serve the site first (production build is best: `npx vite build --outDir X` then `npx vite preview --outDir X --port 5180`).
// CK_BASE=http://127.0.0.1:5180 node shoot.mjs stills          -> reference/site/*.png
// CK_BASE=http://127.0.0.1:5180 node shoot.mjs seq [a,b,...]   -> footage/site/<name>/f0000.png ... (30 fps, 2x)
// A virtual clock replaces performance.now, Date.now, timers and requestAnimationFrame, and every CSS
// animation/transition is paused and set to the same clock, so each frame is exactly 1/30 s after the last.
import { createRequire } from 'module'
import fs from 'fs'
const require = createRequire(process.env.APPDATA.replace(/\\/g, '/') + '/npm/node_modules/')
const { chromium } = require('playwright')

const ROOT = 'C:/Users/0/Videos/launch/relate/claudeCode/'
const BASE = process.env.CK_BASE || 'http://127.0.0.1:5180'
const [, , mode, only] = process.argv
const FPS = 30

function clockShim() {
  let now = 0, id = 1
  const timers = new Map(), rafs = new Map()
  const base = 1.75e12
  performance.now = () => now
  Date.now = () => base + now
  window.setTimeout = (fn, ms = 0, ...a) => { const i = id++; timers.set(i, { fn, at: now + Math.max(0, +ms || 0), a }); return i }
  window.setInterval = (fn, ms = 0, ...a) => { const e = Math.max(1, +ms || 0), i = id++; timers.set(i, { fn, at: now + e, every: e, a }); return i }
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i) }
  window.requestAnimationFrame = (fn) => { const i = id++; rafs.set(i, fn); return i }
  window.cancelAnimationFrame = (i) => { rafs.delete(i) }
  const run = (fn, a) => { try { typeof fn === 'function' ? fn(...a) : 0 } catch (e) { console.error(e) } }
  window.__sync = () => {
    for (const an of document.getAnimations()) {
      if (an.__v0 === undefined) { an.__v0 = now; an.pause() }
      an.currentTime = Math.max(0, now - an.__v0)
    }
  }
  window.__advance = (ms) => {
    const end = now + ms
    for (;;) {
      let best = null
      for (const [i, t] of timers) if (t.at <= end && (!best || t.at < best[1].at)) best = [i, t]
      if (!best) break
      const [i, t] = best
      now = t.at
      if (t.every) t.at += t.every; else timers.delete(i)
      run(t.fn, t.a)
    }
    now = end
    const due = [...rafs.values()]; rafs.clear()
    for (const f of due) run(f, [now])
  }
  window.__now = () => now
}

async function flush(page) {
  // let React commit (it schedules on MessageChannel, which stays real), then pin every CSS animation to the clock
  for (let k = 0; k < 3; k++) await page.evaluate(() => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) }))
  await page.evaluate(() => window.__sync())
}
async function advance(page, ms) {
  const step = 1000 / FPS
  for (let t = 0; t < ms; t += step) { await page.evaluate((s) => window.__advance(s), Math.min(step, ms - t)); await flush(page) }
}

async function open(browser, path, scale, css) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale })
  const page = await ctx.newPage()
  await page.addInitScript(clockShim)
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: '.site-header,.skip-link{display:none!important}' + (css || '') })
  await advance(page, 300)
  return page
}

async function steps(page, el, dir, seconds, before) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  const n = Math.round(seconds * FPS)
  for (let f = 0; f < n; f++) {
    if (before) await before(f / FPS)
    await flush(page)
    const file = `${dir}/f${String(f).padStart(4, '0')}.png`
    if (el.clipBox) await page.screenshot({ path: file, clip: el.clipBox, animations: 'allow', scale: 'device' })
    else await el.screenshot({ path: file, omitBackground: true, animations: 'allow', scale: 'device' })
    await page.evaluate((s) => window.__advance(s), 1000 / FPS)
  }
  console.log('seq', dir, n)
}

// The visual's own clock starts when it comes into view (IntersectionObserver, real time), so wait a real moment first.
async function timelineScene(name, path, sel, seconds, css) {
  const page = await open(browser, path, 2, css)
  const el = page.locator(sel).first()
  await el.evaluate((n) => n.scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(500)
  await flush(page)
  await steps(page, el, `${ROOT}footage/site/${name}`, seconds)
  await page.context().close()
}

const STILLS = {
  frontier: ['/', '#work .work-stage'], models: ['/', '#models'], disclosure: ['/', '#disclosure'], compare: ['/', '#compare'],
  founders: ['/', '#team'], partners: ['/', '#partners'], engagement: ['/', '#engagement'],
  product_features: ['/product/', '.features'], product_evidence: ['/product/', '.evidence-list'], product_parts: ['/product/', '#parts'],
}

const SEQ = {
  models: () => timelineScene('models', '/', '#models .frame', 11.6),
  disclosure: () => timelineScene('disclosure', '/', '#disclosure .frame', 9.8),
  compare: () => timelineScene('compare', '/', '#compare .compare-sides', 8),
  // the "frontier models" story of WorkFeatures; scroll drives it, so scroll per frame
  frontier: async () => {
    const page = await open(browser, '/', 2)
    const el = page.locator('#work .work-scene').first()
    const top = await page.evaluate(() => document.querySelector('#work').getBoundingClientRect().top + scrollY)
    const go = async (t) => {
      const place = 2.0 + Math.min(0.7499, (t / 12) * 0.75)
      await page.evaluate((y) => scrollTo(0, y), top + place * 2.3 * 1080)
    }
    await go(0); await page.waitForTimeout(500); await advance(page, 100)
    // the scene cards overhang .work-scene, so frame a wider box around it
    const b = await el.boundingBox()
    el.clipBox = { x: Math.round(b.x - 60), y: Math.round(b.y - 40), width: Math.round(b.width + 200), height: Math.round(b.height + 60) }
    await steps(page, el, `${ROOT}footage/site/frontier`, 12.5, go)
    await page.context().close()
  },
  // texture plates: only the dithered canvases, every word and card hidden (those are built as layers in Effectcraft)
  compare_plate: () => timelineScene('compare_plate', '/', '#compare .compare-sides', 8, '#compare h3,#compare li{visibility:hidden!important}.compare-sides.handles::before{display:none}'),
  frontier_plate: async () => {
    const page = await open(browser, '/', 2, '.work-note,.scene-card{visibility:hidden!important}')
    const el = page.locator('#work .work-view').first()
    const top = await page.evaluate(() => document.querySelector('#work').getBoundingClientRect().top + scrollY)
    const go = async (t) => { const place = 2.0 + Math.min(0.7499, (t / 12) * 0.75); await page.evaluate((y) => scrollTo(0, y), top + place * 2.3 * 1080) }
    await go(0); await page.waitForTimeout(500); await advance(page, 100)
    await steps(page, el, `${ROOT}footage/site/frontier_plate`, 12.5, go)
    await page.context().close()
  },
  // the dithered 3D objects alone, on transparent. Features renders <Solid> for stack, links, gate; CardGrid has orbit.
  solids: async () => {
    for (const [id, q, k] of [['stack', '.feature > canvas.solid', 0], ['links', '.feature > canvas.solid', 1], ['gate', '.feature > canvas.solid', 2], ['orbit', '#parts canvas', 2]]) {
      const page = await open(browser, '/product/', 2, `html,body,#root,main,section,article,.tile{background:transparent!important} body *{visibility:hidden}
        canvas.capt{visibility:visible!important;display:block!important;position:fixed!important;left:0;top:0;width:540px!important;height:540px!important;z-index:999;transform:none!important}`)
      await page.evaluate(([q, k]) => document.querySelectorAll(q)[k].classList.add('capt'), [q, k])
      await page.waitForTimeout(500); await advance(page, 100)
      await steps(page, page.locator('canvas.capt'), `${ROOT}footage/site/solid_${id}`, 8)
      await page.context().close()
    }
  },
  portraits: async () => {
    const page = await open(browser, '/', 2)
    fs.mkdirSync(`${ROOT}footage/site`, { recursive: true })
    await page.locator('#team').evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(500); await advance(page, 3000)
    for (let i = 0; i < 2; i++) await page.locator('.founder-photo').nth(i).screenshot({ path: `${ROOT}footage/site/portrait_${i}.png`, scale: 'device' })
    console.log('portraits'); await page.context().close()
  },
}

const browser = await chromium.launch()
if (mode === 'stills') {
  fs.mkdirSync(ROOT + 'reference/site', { recursive: true })
  for (const [name, [path, sel]] of Object.entries(STILLS)) {
    if (only && only !== name) continue
    const page = await open(browser, path, 1)
    const el = page.locator(sel).first()
    await el.evaluate((n) => n.scrollIntoView({ block: 'start' }))
    await page.waitForTimeout(400); await advance(page, 6000)
    await el.screenshot({ path: `${ROOT}reference/site/${name}.png` })
    console.log('still', name); await page.context().close()
  }
}
if (mode === 'seq') for (const k of (only ? only.split(',') : Object.keys(SEQ))) await SEQ[k]()
await browser.close()
