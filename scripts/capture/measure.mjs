// Measures a site scene at a moment: every visible box and text run, relative to the scene root, in CSS px.
// node measure.mjs <name> <path> <selector> <seconds> [scroll-js]  -> reference/site/<name>.json
import { createRequire } from 'module'
import fs from 'fs'
const require = createRequire(process.env.APPDATA.replace(/\\/g, '/') + '/npm/node_modules/')
const { chromium } = require('playwright')
const ROOT = 'C:/Users/0/Videos/launch/relate/claudeCode/'
const BASE = process.env.CK_BASE || 'http://127.0.0.1:5180'
const [, , name, path, sel, secs, scroll] = process.argv

const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage()
await page.addInitScript(fs.readFileSync(new URL('./clockshim.js', import.meta.url), 'utf8'))
await page.goto(BASE + path, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.addStyleTag({ content: '.site-header,.skip-link{display:none!important}' })
if (scroll) await page.evaluate(scroll); else await page.locator(sel).first().evaluate((n) => n.scrollIntoView({ block: 'center' }))
await page.waitForTimeout(500)
for (let t = 0; t < (+secs || 0) * 1000; t += 33.33) { await page.evaluate(() => window.__advance(33.33)); if (t % 333 < 34) await page.evaluate(() => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) })) }
await page.evaluate(() => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) }))
await page.evaluate(() => window.__sync && window.__sync())
const out = await page.locator(sel).first().evaluate((root) => {
  const R = root.getBoundingClientRect(), list = []
  const rgb = (s) => s
  const walk = (el, depth) => {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return
    const r = el.getBoundingClientRect(); if (!r.width && !r.height) return
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent).join('')
    const box = { tag: el.tagName.toLowerCase(), cls: el.className && el.className.baseVal === undefined ? el.className : '', d: depth,
      x: +(r.left - R.left).toFixed(1), y: +(r.top - R.top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
      bg: cs.backgroundColor, bgi: cs.backgroundImage !== 'none' ? cs.backgroundImage.slice(0, 80) : '', bc: cs.borderTopColor, bw: cs.borderTopWidth, bl: cs.borderLeftWidth, bs: cs.borderTopStyle,
      op: cs.opacity, tf: cs.transform !== 'none' ? cs.transform : '', clip: cs.clipPath !== 'none' ? cs.clipPath : '' }
    if (own) { const rng = document.createRange(); rng.selectNodeContents(el); const tr = rng.getBoundingClientRect();
      Object.assign(box, { text: own.trim(), color: cs.color, fs: cs.fontSize, ff: cs.fontFamily.split(',')[0], fw: cs.fontWeight, ls: cs.letterSpacing, lh: cs.lineHeight, ta: cs.textAlign,
        tx: +(tr.left - R.left).toFixed(1), ty: +(tr.top - R.top).toFixed(1), tw: +tr.width.toFixed(1), th: +tr.height.toFixed(1) }) }
    list.push(box)
    for (const ch of el.children) walk(ch, depth + 1)
  }
  walk(root, 0)
  return { w: R.width, h: R.height, list }
})
fs.writeFileSync(`${ROOT}reference/site/${name}.json`, JSON.stringify(out, null, 1))
console.log(name, out.w, out.h, out.list.length)
await browser.close()
