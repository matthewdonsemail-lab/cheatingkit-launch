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
const ASSETS = 'C:/Users/0/Videos/launch/relate/claudeCode/assets/'
const OUT = 'C:/Users/0/Videos/launch/relate/claudeCode/assets/macos/win/'
const LIST = [
  { id: 'browser_claude', kind: 'safari', w: 1460, h: 880, dark: 1, host: 'claude.ai', tab: 'Upgrade - Claude', fav: '#d97757', body: '#202a2a' },
  { id: 'browser_site', kind: 'safari', w: 900, h: 820, dark: 0, host: 'cheatingkit.com', tab: 'CheatingKit', fav: '#54d483', body: '#fafafa' },
  { id: 'terminal', kind: 'app', w: 480, h: 520, dark: 1, title: 'matt — claude — 80×24', body: '#141415' },
  { id: 'notes', kind: 'app', w: 560, h: 380, dark: 0, title: '', body: '#f5f5f2' },
  { id: 'messages', kind: 'app', w: 600, h: 700, dark: 0, title: '', body: '#ffffff' },
  { id: 'mail', kind: 'app', w: 1000, h: 700, dark: 0, title: 'Inbox', body: '#f7f7f8' },
  { id: 'zoom', kind: 'app', w: 1500, h: 860, dark: 1, title: 'Zoom Meeting', body: '#1a1a1c' },
  // the Gmail window (shot 1 and the rejection): the frame alone, the page under it is ours. 1612.8 x 883.7: the part of
  // the Gmail picture the window shows (1920 x 1052) at the scenes' 0.84
  { id: 'browser_gmail_pre', kind: 'safari', w: 1612.8, h: 883.68, dark: 0, host: 'cheatingkit.com', tabs: [{ t: 'CheatingKit', fav: '#54d483', on: 1 }, { t: 'Start Page', star: 1 }], body: 'transparent' },
  { id: 'browser_gmail', kind: 'safari', w: 1612.8, h: 883.68, dark: 0, host: 'mail.google.com', tabs: [{ t: 'CheatingKit', fav: '#54d483' }, { t: 'Your Y Combinator Application', img: 'gmail/gmail_app.png', on: 1 }], body: 'transparent' },
  { id: 'facetime_frame', kind: 'frame', w: 560, h: 780, dark: 1 },
  // app windows whose own picture draws their top bar (Discord's dark strip, Claude's): the frame alone, see-through, with
  // the lights where that app puts them; Zoom: a titled window, see-through under its title bar
  { id: 'frame_discord', kind: 'frame', w: 1560, h: 877, dark: 1, lx: 12, ly: 9 },
  { id: 'frame_claude', kind: 'frame', w: 1240, h: 760, dark: 1, lx: 18, ly: 16 },
  { id: 'zoom_window', kind: 'app', w: 1600, h: 900, dark: 1, title: 'Zoom Meeting', body: 'transparent' },
  // notification banners (macOS Sonoma, dark): the app's real icon, its title, the body, the time
  { id: 'note_yc', kind: 'note', w: 470, h: 104, icon: 'gmail/gmail_app.png', title: 'Y Combinator', body: 'Your Y Combinator Application', time: 'now' },
  { id: 'note_mail', kind: 'note', w: 470, h: 104, icon: 'macos/mail.png', title: 'Your Zoom interview is booked', body: 'Today at 3:00 PM', time: 'now' },
  // Stickies notes: the app's own window, its colour, the darker strip along the top, no lights at rest
  { id: 'sticky_blue', kind: 'sticky', w: 330, h: 230, top: '#a9c4f3', body: '#bcd3f8' },
  { id: 'sticky_yellow', kind: 'sticky', w: 330, h: 170, top: '#f3e27a', body: '#fdf08d' },
  // the incoming FaceTime call: the caller's photo, the name, "FaceTime Video", Decline and Accept
  { id: 'ring_facetime', kind: 'ring', w: 460, h: 96, photo: 'team/mandeep_avatar.jpg', title: 'Mandeep', body: 'FaceTime Video' },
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
  phoneDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 9c-3.2 0-6.2.8-8.9 2.3-.6.3-.9 1-.8 1.7l.5 2.4c.1.6.7 1 1.3.9l3.3-.6c.6-.1 1-.6 1-1.200v-1.900c1.400-.400 2.900-.6 4.400-.6 1.500 0 3 .2 4.400.6v1.900c0 .6.4 1.100 1 1.200l3.300.6c.6.100 1.200-.300 1.300-.900l.5-2.400c.1-.700-.2-1.400-.8-1.700C18.200 9.800 15.200 9 12 9z"/></svg>`,
  video: `<svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><rect x="2" y="6" width="13.500" height="12" rx="3"/><path d="M16.500 10.200 21 7.300c.5-.3 1 .1 1 .6v8.200c0 .5-.5.9-1 .6l-4.500-2.900z"/></svg>`,
  star: `<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="m8 1.300 2 4.300 4.700.6-3.500 3.200.9 4.600L8 11.700 3.900 14l.9-4.600L1.300 6.200 6 5.600z"/></svg>`,
}
function html(w) {
  const cw = Math.round(w.w / Z), ch = Math.round(w.h / Z), dk = w.dark, fg = dk ? '255,255,255' : '0,0,0'
  const lights = (x, y) => `<div class="lights" style="left:${x}px;top:${y}px"><i style="background:#ff5f57;box-shadow:inset 0 0 0 .5px #e0443e"></i><i style="background:#febc2e;box-shadow:inset 0 0 0 .5px #d89e24"></i><i style="background:#28c840;box-shadow:inset 0 0 0 .5px #1aab29"></i></div>`
  let inside = ''
  const pic = (rel) => 'data:image/' + (rel.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(ASSETS + rel).toString('base64')
  if (w.kind === 'safari') inside = `
    <div class="tb" style="height:52px;background:${dk ? 'linear-gradient(#3c3c3e,#373739)' : 'linear-gradient(#f8f8f8,#f2f2f2)'}">
      ${lights(20, 20)}
      <div class="grp" style="left:90px">${I.side}<span style="margin-left:3px;opacity:.7">${I.chev}</span><span style="margin-left:20px">${I.back}</span><span style="margin-left:14px;opacity:.38">${I.fwd}</span></div>
      <div class="field" style="width:${Math.min(620, Math.round(cw * 0.44))}px"><span class="sh">${I.shield}</span><span class="lk">${I.lock}</span><b>${w.host}</b><span class="rl">${I.reload}</span></div>
      <div class="grp" style="right:20px"><span>${I.share}</span><span style="margin-left:20px">${I.plus}</span><span style="margin-left:20px">${I.tabs}</span></div>
    </div>
    <div class="tabs" style="height:28px;background:${dk ? '#252527' : '#dfdfe1'}">
      ${(w.tabs || [{ t: w.tab, fav: w.fav, on: 1 }, { t: 'Start Page', star: 1 }]).map((b) => `<div class="tab${b.on ? ' on' : ''}" style="${b.on ? `background:${dk ? '#373739' : '#f2f2f2'}` : `color:rgba(${fg},.5)`}">${b.star ? `<span style="margin-right:6px;opacity:.8;display:flex">${I.star}</span>` : b.img ? `<img class="fav" src="${pic(b.img)}" style="object-fit:contain;border-radius:0">` : `<i class="fav" style="background:${b.fav}"></i>`}${b.t}</div>`).join('')}
    </div>
    <div style="height:${ch - 80}px;background:${w.body}"></div>`   // body 'transparent': the frame alone, over a picture of ours
  if (w.kind === 'app') inside = `
    <div class="tb" style="height:28px;background:${dk ? 'linear-gradient(#3d3d3f,#363638)' : 'linear-gradient(#ececec,#e2e2e2)'}">${lights(9, 8)}<div class="title">${w.title}</div></div>
    <div style="height:${ch - 28}px;background:${w.body}"></div>`
  if (w.kind === 'frame') inside = `${lights(w.lx ?? 12, w.ly ?? 12)}`
  if (w.kind === 'sticky') inside = `<div style="height:15px;background:${w.top};border-bottom:.5px solid rgba(0,0,0,.08)"></div><div style="height:${ch - 15}px;background:${w.body}"></div>`
  // a banner is its own material, not a window: no lights, no title bar, its own corners (16 pt) and shadow
  if (w.kind === 'note') inside = `<div class="ban"><img class="ico" src="${pic(w.icon)}"><div class="txt"><b>${w.title}</b><span>${w.body}</span></div><i class="tm">${w.time}</i></div>`
  if (w.kind === 'ring') inside = `<div class="ban"><img class="ava" src="${pic(w.photo)}"><div class="txt"><b>${w.title}</b><span>${w.body}</span></div>
    <div class="btns"><div class="bt"><em style="background:#ff3b30">${I.phoneDown}</em>Decline</div><div class="bt"><em style="background:#30d158">${I.video}</em>Accept</div></div></div>`
  return `<!doctype html><html><head><style>
    @font-face{font-family:SF;src:url(${FONT[400]});font-weight:400}
    @font-face{font-family:SF;src:url(${FONT[500]});font-weight:500}
    @font-face{font-family:SF;src:url(${FONT[600]});font-weight:600}
    *{box-sizing:border-box;margin:0;padding:0} html,body{background:transparent}
    body{font-family:SF,sans-serif;-webkit-font-smoothing:antialiased;color:rgba(${fg},.82)}
    #w{position:absolute;left:${M}px;top:${M}px;width:${cw}px;height:${ch}px;border-radius:${w.kind === 'note' || w.kind === 'ring' ? 16 : w.kind === 'sticky' ? 4 : 10}px;overflow:hidden;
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
    .ban{position:absolute;inset:0;display:flex;align-items:center;padding:0 14px 0 12px;background:linear-gradient(rgba(58,58,62,.97),rgba(44,44,48,.97));color:#fff}
    .ban .ico{width:40px;height:40px;flex:none;margin-right:11px;object-fit:contain} .ban .ava{width:40px;height:40px;border-radius:50%;flex:none;margin-right:11px;object-fit:cover}
    .ban .txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px} .ban b{font-size:13.500px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ban span{font-size:13px;color:rgba(255,255,255,.78);white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .ban .tm{position:absolute;right:14px;top:11px;font-style:normal;font-size:12px;color:rgba(255,255,255,.52)}
    .btns{display:flex;gap:14px;flex:none} .bt{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.500px;color:rgba(255,255,255,.75)} .bt em{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center}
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
