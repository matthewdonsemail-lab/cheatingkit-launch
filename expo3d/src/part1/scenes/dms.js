// Cutaway 2 and the email's in: our real DMs landing one at a time on the Discord window on Matt's desktop, one 3D camera
// following them down (ported from scripts/buildDMs.jsx). Three beats: DMS 1 (the Claude usage), DMS 2 (the broken things), DMS 3 (the
// interview post-mortem). Discord from discord.js (laid out on the pixels of a real recording).
import { G, camWhooshes, stageCam, comp, rect, dot, text, textWidth, masked, span, avatar, discordDesk, sfx, typing, stage3d } from '../api.js'
import { discord, narrow, DC, DF, DB, DISCORD_ASSETS } from '../discord.js'
const ASSETS = [...DISCORD_ASSETS, 'assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`)]
// the jokes on the interview answers before them: [who, message]; the times are made up as it goes
const BEATS = {
  // after "Communication is everything for us"
  1: ['Thu 17 Dec  2:31 PM', [['Mandeep', 'why is my claude usage at 100%'], ['Matt', 'dunno'], ['Mandeep', 'matt'], ['Mandeep', 'MATT'], ['Matt', 'i used it like twice'], ['Mandeep', 'it says 847 messages'], ['Matt', 'some of them were short'],
    ['Mandeep', 'you asked it to write a diss track about me'], ['Matt', 'and it refused so that one doesnt count']]],
  // after "We both own our parts. Very accountable."
  2: ['Thu 17 Dec  4:08 PM', [['Mandeep', 'who broke the database'], ['Matt', 'not me'], ['Mandeep', 'you were the only one in it'], ['Matt', 'claude did it'], ['Mandeep', 'claude wont even let us do anything'], ['Matt', 'exactly. so it was you'], ['Mandeep', '????'], ['Matt', 'no rush!']]],
  // right after the interview (over "We'll definitely be in touch"): it was brutal, and it's the other one's fault
  3: ['Thu 17 Dec  3:24 PM', [['Matt', 'that was brutal'], ['Mandeep', 'you fucked it'], ['Matt', 'I FUCKED IT??'], ['Matt', 'you told him we were in a transitionary period'],
    ['Mandeep', 'you told yc our product was kind of good'], ['Matt', 'it IS kind of good'], ['Mandeep', 'you sounded like a hostage'], ['Matt', 'you told me to shut up on a yc call'],
    ['Mandeep', 'yeah'], ['Matt', 'ye we\'re cooked']]],
}
const LEAD = 0.7, EACH = 0.6, HOLD = 0.8   // wide on the window first, then the argument, a message every 0.6 s
// app px (the full-screen Discord comp: H 1080, DY -218) -> desktop px (the window on the desktop)
const dx = (x) => x * 0.8125 + 180, dy = (y) => (y - 109) * 0.8125 + 69.25

// a chat line, its curses slabbed (Part 2's slab, black version, as on Matt's mouth): an ink box with the extruded deep
// green edge behind it and green symbols scrambling in place of the word; the rest of the line around it as normal
const SCR = '#$\u00a3*', rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
function chatLine(C, name, line, x, y) {
  const parts = line.split(/(fuck\w*)/i), out = []; let cx = x, n = 0
  for (const p of parts) { if (!p) continue
    if (/^fuck/i.test(p)) { const w = textWidth(p, 19.5, DB) * 0.885 + 12, h = 26, bx = cx + 2 + w / 2, by = y - 7
      for (let k = 3; k >= 1; k--) out.push(rect(C, name + ' slab side ' + n + k, bx + k * 1.6, by + k * 1.1, w, h, [0.078, 0.2, 0.133], null, 3))
      out.push(rect(C, name + ' slab ' + n, bx, by, w, h, [0.047, 0.047, 0.047], null, 3))
      const T = narrow(text(C, name + ' slab text ' + n, p, bx, y, 19.5, [0.329, 0.831, 0.514], DB, 'c')), seed = n * 17 + p.length
      T.text.str.expression = (t) => { const f = Math.floor(t * 15); return [...p].map((_, i) => SCR[Math.floor(rnd(seed + i * 13 + f * 3.1) * SCR.length)]).join('') }
      out.push(T); cx += w + 6; n++ }
    else { const L = narrow(text(C, name + ' ' + n++, p, cx, y, 19.5, DC.body, DF)); out.push(L); cx += textWidth(p, 19.5, DF) * 0.94 } }
  return out }

function build(b) {
  const [clock, msgs] = BEATS[b], n = msgs.length, hm = clock.match(/(\d+):(\d+) (AM|PM)$/), stamps = msgs.map((_, i) => `${hm[1]}:${String(+hm[2] + Math.floor(i / 3)).padStart(2, '0')} ${hm[3]}`), DUR = LEAD + n * EACH + HOLD, times = msgs.map((_, i) => LEAD + i * EACH)
  const aMatt = avatar('Matt', 'footage/matt_laptop.jpg', 0.519, 0.36, 2.0), aMan = avatar('Mandeep', 'footage/mandeep_laptop.jpg', 0.487, 0.3, 2.3)
  G.K = 2; G.DX = 0; G.DY = -218; const C = comp('discord dms ' + b + ' · ui', 3840, 2160, DUR + 0.2, DC.base); discord(C, 1080, false, aMatt, aMan)
  ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(C, 'light ' + i, 24 + i * 25, 129, 15, c))
  // an ongoing conversation: the start-of-history block is covered, the messages stack up from the message box
  rect(C, 'dms cover', 1000, 745, 1020, 720, DC.chat)
  // laid out bottom-up: a new author starts a group (avatar, name, time, line); the same author again adds a line under it
  const rows = []; let y = 1093
  for (let i = n - 1; i >= 0; i--) { const head = i === 0 || msgs[i - 1][0] !== msgs[i][0]; rows.unshift({ i, head, y }); y -= head ? 74 : 29; if (head) y -= 16 }
  for (const R of rows) { const [who, line] = msgs[R.i], ls = []
    if (R.head) { ls.push(masked(C, who === 'Matt' ? aMatt : aMan, 'dm avatar ' + R.i, 514, R.y - 34, 50, 50, 25), narrow(text(C, 'dm name ' + R.i, who, 559, R.y - 41, 19.5, DC.white, DB)), narrow(text(C, 'dm time ' + R.i, stamps[R.i], 559 + (who === 'Matt' ? 46 : 88) + 8, R.y - 41, 14, DC.dim, DF))) }
    ls.push(...chatLine(C, 'dm line ' + R.i, line, 559, R.y - 14)); span(ls, times[R.i]) }
  G.K = 1; G.DX = G.DY = 0
  const D = discordDesk('mac · discord dms ' + b, C, DUR + 0.2, clock); G.K = 1; G.DX = G.DY = 0
  // one camera, no cuts, face on to the screen, its point of interest on the message that just came in; each new message
  // pulls it straight down onto the next line (and a touch closer). No rotation at all
  const M = comp('DMS ' + b + ' · master', 1920, 1080, DUR, [0, 0, 0])
  const TG = msgs.map((m, i) => { const R = rows.find((r) => r.i === i); return [dx(559 + m[1].length * 4.7), dy(R.y - 22)] })   // centred on the whole message
  const WIDE = [960, 508, 1500], dist = (i) => Math.max(Math.max(250, 340 - i * 10), (msgs[i][1].length * 8.7 + 70) / 1.2)   // close, but never closer than the whole message fits
  // the camera follows its target the way a hand-held operator would: two smoothing stages (no snaps, no stops), so it is
  // still gliding down onto one message when the next lands, and keeps sliding as the argument reveals itself
  const goal = (t) => { let k = -1; while (k + 1 < n && times[k + 1] <= t) k++; return k < 0 ? [WIDE[0], WIDE[1], WIDE[2] - 120 * (t / times[0])] : [...TG[k], dist(k)] }
  const RUSH = b === 3 ? 0 : 0.5, STEP = 1 / 120,   // the last DMs don't rush out: '3 weeks later' masks them to black instead
   TAU = 0.32, PATH = []; let p1 = goal(0).slice(), p2 = p1.slice()
  for (let t = 0; t <= DUR + 0.5; t += STEP) { const g = goal(t), a = 1 - Math.exp(-STEP / TAU); p1 = p1.map((v, j) => v + (g[j] - v) * a); p2 = p2.map((v, j) => v + (p1[j] - v) * a); PATH.push(p2.slice()) }
  const cam = (t) => { const f = Math.max(0, Math.min(PATH.length - 1.001, t / STEP)), i = Math.floor(f), u = f - i, A = PATH[i], B = PATH[i + 1]; const e = RUSH ? Math.max(0, (t - (DUR - RUSH)) / RUSH) : 0, k = e > 0 ? 1 - 0.94 * (Math.pow(2, 10 * e) - 1) / 1023 : 1   // the expo zoom into the next shot
    return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, (A[2] + (B[2] - A[2]) * u) * k, 0, 0] }
  stage3d(M, 'desktop 3D', [{ src: D, at: () => ({ pos: [960, 540, 0], anchor: [1920, 1080], scale: 50 }) }], cam)
  camWhooshes(M, stageCam(cam), 0, DUR, { gain: 0.6, threshold: 900 })   // a soft whoosh as the camera slides down to each message
  const vg = rect(M, 'soft edges', 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); vg.opacity.setValue(50); vg.blur = 190
  // sound: the one who sends types it first; it lands with Discord's new message sound
  msgs.forEach((m, i) => { if (m[0] === 'Matt') typing(M, Math.max(0, times[i] - 0.55), 0.5, 0.6); sfx(M, 'discord', times[i], 0.4, 0, 0.5) })
  M.markers = times.map((t, i) => [t, msgs[i][0] + ': ' + msgs[i][1]])
  return M
}
export const dms1 = { ASSETS, build: () => build(1) }, dms2 = { ASSETS, build: () => build(2) }, dms3 = { ASSETS, build: () => build(3) }
