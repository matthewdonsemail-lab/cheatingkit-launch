// Renders Part 1's Mac windows as transparent plates (assets/macos/win), in headless Chrome, to the look of real macOS
// (Sonoma): Safari's unified toolbar (the traffic lights inside it, sidebar, back / forward, the address field in the middle
// with its lock, share / new tab / tab overview) over its tab bar; a plain title bar for the other apps; a bare frame for the
// FaceTime call (the picture fills it, the lights sit on it). Each at the exact size a scene uses it; our own content goes
// inside (src/part1/api.js macWin).
//   node expo3d/tools/macplates.mjs   (from a folder that has puppeteer-core)
// (No web recreation of macOS on GitHub draws Safari's real toolbar: PuruVJ/macos-web has no Safari, Renovamen/playground-
// macos has a title bar reading "Safari" over a black toolbar. Both are vendored in expo3d/vendor; the wallpaper and the
// Dock's icons are macos-web's.)
// Z: desktop px per point. A browser's content starts 86 px under its top in our scenes: Safari's toolbar (52 pt) + tab bar
// (28 pt) = 80 pt, so Z = 86 / 80, and the traffic lights come to 13 px.
import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire(process.cwd() + '/'), puppeteer = require('puppeteer-core')
const Z = 86 / 80, D = 4, M = 70
const FONT = Object.fromEntries([400, 500, 600].map((n) => [n, 'data:font/woff2;base64,' + fs.readFileSync(`C:/Users/0/Videos/launch/relate/claudeCode/expo3d/public/part1/fonts/Inter-${n}.woff2`).toString('base64')]))
const OUT = 'C:/Users/0/Videos/launch/relate/claudeCode/assets/macos/win/'
const LIST = [
  { id: 'browser_claude', kind: 'safari', w: 1460, h: 880, dark: 1, host: 'claude.ai', tab: 'Upgrade - Claude', fav: '#d97757', body: '#202a2a' },
  { id: 'browser_site', kind: 'safari', w: 900, h: 820, dark: 0, host: 'cheatingkit.com', tab: 'CheatingKit', fav: '#54d483', body: '#fafafa' },
  { id: 'terminal', kind: 'app', w: 480, h: 520, dark: 1, title: 'matt — claude — 80×24', body: '#141415' },
  { id: 'notes', kind: 'app', w: 560, h: 380, dark: 0, title: '', body: '#f5f5f2' },
  { id: 'messages', kind: 'app', w: 600, h: 700, dark: 0, title: '', body: '#ffffff' },
  { id: 'mail', kind: 'app', w: 1000, h: 700, dark: 0, title: 'Inbox', body: '#f7f7f8' },
  { id: 'zoom', kind: 'app', w: 1500, h: 860, dark: 1, title: 'Zoom Meeting', body: '#1a1a1c' },
  { id: 'facetime_frame', kind: 'frame', w: 560, h: 780, dark: 1 },
]
const ic = (d, s = 16, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${d}${extra}</svg>`
const I = {
  back: ic('<path d="M10 2.5 4.5 8l5.5 5.5"/>'), fwd: ic('<path d="M6 2.5 11.5 8 6 13.5"/>'),
  side: ic('<rect x="1.2" y="2.8" width="13.6" height="10.4" rx="2.6"/><path d="M5.8 2.8v10.4"/>', 18),
  chev: ic('<path d="M4.5 6.5 8 10l3.5-3.5"/>', 9),
  shield: ic('<path d="M8 1.6 13 3.4v4c0 3.1-2 5.5-5 7-3-1.5-5-3.9-5-7v-4z"/><path d="M8 1.6v12.8c3-1.5 5-3.9 5-7v-4z" fill="currentColor" stroke="none" opacity=".55"/>'),
  lock: `<svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor"><rect x="1" y="5.2" width="8" height="6" rx="1.4"/><path d="M2.9 5.4V3.6a2.1 2.1 0 0 1 4.2 0v1.8" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`,
  reload: ic('<path d="M13 8a5 5 0 1 1-1.5-3.6"/><path d="M13.2 2.2v3h-3"/>', 14),
  share: ic('<path d="M8 10V1.8M5.2 4.4 8 1.6l2.8 2.8"/><path d="M5 7H3.9a1.2 1.2 0 0 0-1.2 1.2v5a1.2 1.2 0 0 0 1.2 1.2h8.2a1.2 1.2 0 0 0 1.2-1.2v-5A1.2 1.2 0 0 0 12.100 7H11"/>', 17),
  plus: ic('<path d="M8 2.6v10.8M2.6 8h10.8"/>'),
  tabs: ic('<rect x="5.2" y="1.8" width="9" height="9" rx="2.2"/><path d="M3.4 5.2A2 2 0 0 0 1.8 7.200v5a2 2 0 0 0 2 2h5a2 2 0 0 0 2-1.6"/>', 17),
  star: `<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="m8 1.300 2 4.300 4.700.6-3.500 3.200.9 4.600L8 11.700 3.900 14l.9-4.600L1.300 6.200 6 5.600z"/></svg>`,
}
function html(w) {
  const cw = Math.round(w.w / Z), ch = Math.round(w.h / Z), dk = w.dark, fg = dk ? '255,255,255' : '0,0,0'
  const lights = (x, y) => `<div class="lights" style="left:${x}px;top:${y}px"><i style="background:#ff5f57;box-shadow:inset 0 0 0 .5px #e0443e"></i><i style="background:#febc2e;box-shadow:inset 0 0 0 .5px #d89e24"></i><i style="background:#28c840;box-shadow:inset 0 0 0 .5px #1aab29"></i></div>`
  let inside = ''
  if (w.kind === 'safari') inside = `
    <div class="tb" style="height:52px;background:${dk ? 'linear-gradient(#3c3c3e,#373739)' : 'linear-gradient(#f8f8f8,#f2f2f2)'}">
      ${lights(20, 20)}
      <div class="grp" style="left:90px">${I.side}<span style="margin-left:3px;opacity:.7">${I.chev}</span><span style="margin-left:20px">${I.back}</span><span style="margin-left:14px;opacity:.38">${I.fwd}</span></div>
      <div class="field" style="width:${Math.min(620, Math.round(cw * 0.44))}px"><span class="sh">${I.shield}</span><span class="lk">${I.lock}</span><b>${w.host}</b><span class="rl">${I.reload}</span></div>
      <div class="grp" style="right:20px"><span>${I.share}</span><span style="margin-left:20px">${I.plus}</span><span style="margin-left:20px">${I.tabs}</span></div>
    </div>
    <div class="tabs" style="height:28px;background:${dk ? '#252527' : '#dfdfe1'}">
      <div class="tab on" style="background:${dk ? '#373739' : '#f2f2f2'}"><i class="fav" style="background:${w.fav}"></i>${w.tab}</div>
      <div class="tab" style="color:rgba(${fg},.5)"><span style="margin-right:6px;opacity:.8;display:flex">${I.star}</span>Start Page</div>
    </div>
    <div style="height:${ch - 80}px;background:${w.body}"></div>`
  if (w.kind === 'app') inside = `
    <div class="tb" style="height:28px;background:${dk ? 'linear-gradient(#3d3d3f,#363638)' : 'linear-gradient(#ececec,#e2e2e2)'}">${lights(9, 8)}<div class="title">${w.title}</div></div>
    <div style="height:${ch - 28}px;background:${w.body}"></div>`
  if (w.kind === 'frame') inside = `${lights(12, 12)}`
  return `<!doctype html><html><head><style>
    @font-face{font-family:SF;src:url(${FONT[400]});font-weight:400}
    @font-face{font-family:SF;src:url(${FONT[500]});font-weight:500}
    @font-face{font-family:SF;src:url(${FONT[600]});font-weight:600}
    *{box-sizing:border-box;margin:0;padding:0} html,body{background:transparent}
    body{font-family:SF,sans-serif;-webkit-font-smoothing:antialiased;color:rgba(${fg},.82)}
    #w{position:absolute;left:${M}px;top:${M}px;width:${cw}px;height:${ch}px;border-radius:10px;overflow:hidden;
      box-shadow:0 0 0 .5px rgba(0,0,0,${dk ? 0.75 : 0.28}),0 28px 60px 0 rgba(0,0,0,.5),0 6px 16px rgba(0,0,0,.28)}
    #rim{position:absolute;left:${M}px;top:${M}px;width:${cw}px;height:${ch}px;border-radius:10px;pointer-events:none;
      box-shadow:inset 0 0 0 .5px rgba(255,255,255,${dk ? 0.24 : 0.5}),inset 0 1px 0 0 rgba(255,255,255,${dk ? 0.1 : 0.6})}
    .tb{position:relative;border-bottom:.5px solid rgba(0,0,0,${dk ? 0.9 : 0.16})}
    .lights{position:absolute;display:flex;gap:8px;z-index:3} .lights i{display:block;width:12px;height:12px;border-radius:50%}
    .grp{position:absolute;top:0;height:100%;display:flex;align-items:center;color:rgba(${fg},.72)} .grp span{display:flex}
    .field{position:absolute;left:50%;top:12px;height:28px;transform:translateX(-50%);border-radius:7px;background:${dk ? 'rgba(0,0,0,.26)' : 'rgba(0,0,0,.06)'};
      box-shadow:inset 0 0 0 .5px rgba(${fg},.07);display:flex;align-items:center;justify-content:center;font-size:13px;letter-spacing:-.01em}
    .field b{font-weight:400;color:rgba(${fg},.88)} .field .lk{display:flex;margin-right:6px;color:rgba(${fg},.5)}
    .field .sh{position:absolute;left:-30px;display:flex;color:rgba(${fg},.62)} .field .rl{position:absolute;right:9px;display:flex;color:rgba(${fg},.6)}
    .tabs{display:flex;border-bottom:.5px solid rgba(0,0,0,${dk ? 0.9 : 0.18})}
    .tab{flex:1;display:flex;align-items:center;justify-content:center;font-size:11.500px;font-weight:500;border-right:.5px solid rgba(0,0,0,${dk ? 0.6 : 0.14})}
    .fav{display:block;width:12px;height:12px;border-radius:3px;margin-right:7px}
    .title{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:rgba(${fg},.8)}
  </style></head><body><div id="w">${inside}</div><div id="rim"></div></body></html>`
}
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--hide-scrollbars'] })
const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: D })
for (const w of LIST) {
  await page.setContent(html(w), { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready)
  const cw = Math.round(w.w / Z), ch = Math.round(w.h / Z)
  await page.screenshot({ path: OUT + w.id + '.png', omitBackground: true, clip: { x: 0, y: 0, width: cw + M * 2, height: ch + M * 2 } }); console.log(w.id, cw, ch)
}
fs.writeFileSync(OUT + 'plates.json', JSON.stringify({ Z, D, M, plates: Object.fromEntries(LIST.map((w) => [w.id, { w: w.w, h: w.h }])) }, null, 1)); await browser.close()
