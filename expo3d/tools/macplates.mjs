// Captures the real windows of the vendored Renovamen/playground-macos (expo3d/vendor/playground-macos, run on :5192 by the
// "macos" launch config) as transparent plates for Part 1's desktop: each window at the exact size a scene uses it, in the
// library's own rendering (its window frame, traffic lights, title bar, Safari toolbar, Terminal), nothing redrawn.
//   node expo3d/tools/macplates.mjs   (from a folder that has puppeteer-core installed; Chrome from Program Files)
// Z: the library's UI is laid out for a ~1440 px wide screen; our desktop is 1920 wide, and our windows' content starts
// 86 px under a browser's top, so the library is shown at 86 / 64 (its title bar 24 px + Safari's toolbar 40 px).
import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire(process.cwd() + '/'), puppeteer = require('puppeteer-core')
export const Z = 86 / 64, D = 4, M = 70   // zoom, device pixels per css px, margin round a window for its shadow (css px)
const OUT = 'C:/Users/0/Videos/launch/relate/claudeCode/assets/macos/win/'
// id, the library's app, size in our desktop px, dark, title, url (Safari)
const LIST = [
  { id: 'browser_claude', app: 'Safari', w: 1460, h: 880, dark: 1, url: 'claude.ai/upgrade' },
  { id: 'browser_site', app: 'Safari', w: 900, h: 820, dark: 0, url: 'cheatingkit.com' },
  { id: 'terminal', app: 'Terminal', w: 480, h: 520, dark: 1, title: 'matt — claude — 80×24' },
  { id: 'notes', app: 'Bear', w: 560, h: 380, dark: 0, title: 'Notes', body: '#f5f5f2' },
  { id: 'messages', app: 'Bear', w: 600, h: 700, dark: 0, title: 'Messages', body: '#ffffff' },
  { id: 'mail', app: 'Bear', w: 1000, h: 700, dark: 0, title: 'Inbox — Mail', body: '#f7f7f8' },
  { id: 'zoom', app: 'Bear', w: 1500, h: 860, dark: 1, title: 'Zoom Meeting', body: '#1a1a1c' },
]
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--hide-scrollbars', '--force-device-scale-factor=' + D] })
const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: D })
await page.goto('http://localhost:5192/', { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 1500))
await page.mouse.click(960, 446); await new Promise((r) => setTimeout(r, 2500))
const meta = { Z, D, M, plates: {} }
for (const w of LIST) {
  const box = await page.evaluate(async (w, Z, M) => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), find = () => [...document.querySelectorAll('.react-draggable')].find((e) => e.dataset.plate === w.id)
    document.documentElement.classList.toggle('dark', !!w.dark)
    // one window per app: opened once, then reused for each plate that app's window stands in for
    let got = [...document.querySelectorAll('.react-draggable')].find((e) => e.dataset.app === w.app)
    if (!got) { const before = new Set(document.querySelectorAll('.react-draggable')); [...document.querySelectorAll('img')].find((i) => i.alt === w.app || i.title === w.app).click(); await sleep(900)
      got = [...document.querySelectorAll('.react-draggable')].find((e) => !before.has(e)) || [...document.querySelectorAll('.react-draggable')].find((e) => !e.dataset.app && e.querySelector('.window-bar')?.textContent.trim() === w.app); got.dataset.app = w.app }   // (Bear is open from the start)
    got.dataset.plate = w.id
    const el = find(), cw = Math.round(w.w / Z), ch = Math.round(w.h / Z), pb = el.parentElement.getBoundingClientRect(), tx = M - pb.left, ty = M - pb.top   // (its container starts off screen)
    // only this window, on nothing
    let st = document.getElementById('plate-css'); if (!st) { st = document.createElement('style'); st.id = 'plate-css'; document.head.appendChild(st) }
    st.textContent = `html, body, #root, #root *:not(.react-draggable):not(.react-draggable *) { background: transparent !important; background-image: none !important }
      .react-draggable:not([data-plate="${w.id}"]) { display: none !important } body * { visibility: hidden !important } .react-draggable[data-plate="${w.id}"], .react-draggable[data-plate="${w.id}"] * { visibility: visible !important }
      .react-draggable[data-app="Terminal"] .innner-window * { visibility: hidden !important }
      .react-draggable[data-plate="${w.id}"] { width: ${cw}px !important; height: ${ch}px !important; transform: translate(${tx}px, ${ty}px) !important; top: 0 !important; left: 0 !important }
      .react-draggable .innner-window { height: ${ch - 26}px !important } * { caret-color: transparent !important }`
    const bar = el.querySelector('.window-bar'), inner = el.querySelector('.innner-window')
    if (w.title) { const t = [...bar.querySelectorAll('*')].find((n) => n.children.length === 0 && n.textContent.trim()); if (t) t.textContent = w.title }
    if (w.app === 'Safari') { const inp = el.querySelector('input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(inp, w.url); inp.dispatchEvent(new Event('input', { bubbles: true }))
      const c = el.querySelector('.safari-content'); c.innerHTML = ''; c.style.cssText += ';background:' + (w.dark ? '#1f2a2a' : '#fafafa') + ' !important;background-image:none !important;overflow:hidden !important' }
    if (w.body) { inner.innerHTML = ''; inner.style.cssText += ';background:' + w.body + ' !important' }
    if (w.app === 'Terminal') { for (const n of [...inner.querySelectorAll('*')]) if (n.children.length === 0) n.textContent = ''; inner.style.cssText += ';overflow:hidden !important' }
    await sleep(500); document.activeElement && document.activeElement.blur(); const r = el.getBoundingClientRect(), b = bar.getBoundingClientRect()
    return { x: r.left, y: r.top, w: r.width, h: r.height, bar: b.height, head: w.app === 'Safari' ? b.height + 40 : b.height }
  }, w, Z, M)
  await page.screenshot({ path: OUT + w.id + '.png', omitBackground: true, clip: { x: box.x - M, y: box.y - M, width: box.w + M * 2, height: box.h + M * 2 } })
  meta.plates[w.id] = { w: w.w, h: w.h, css: [box.w, box.h], head: box.head * Z }; console.log(w.id, box.w, box.h, 'head', (box.head * Z).toFixed(1))
}
fs.writeFileSync(OUT + 'plates.json', JSON.stringify(meta, null, 1)); await browser.close()
