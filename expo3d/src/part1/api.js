// The scene helpers from scripts/lib.jsx, desk.jsx and takes.jsx, same names and arguments, on the web engine.
// Coordinates are layout px; G.K scales them to comp px and G.DX / G.DY offset them, exactly as in the .jsx scripts.
import { Comp, Prop, image, video, FPS } from './engine.js'
import { Stage } from './three_stage.js'
import { TRIM } from './trim_map.js'
import { TK, tkPre, tkPost, tkLen, PROXY, PROXY_TRIM, SIZE, LINE_AUDIO, FIT_M, FIT_D, CLOSE_M, CLOSE_D } from './takes.js'
export { FIT_M, FIT_D, CLOSE_M, CLOSE_D }
export { FPS }
export const G = { K: 1, DX: 0, DY: 0 }
export const F = FPS
export const INK = [0.98, 0.976, 0.961], SOFT = [0.61, 0.60, 0.565], WHITE = [1, 1, 1], BLACK = [0.07, 0.07, 0.08]
export const FONT = 'Satoshi-Medium', FONTB = 'Satoshi-Bold', MONO = 'JetBrainsMono-Regular'
export const P2 = (x, y) => [x * G.K + G.DX, y * G.K + G.DY]

// every comp by name: building one again replaces it (like comp() in lib.jsx)
export const project = new Map()
export function comp(n, w, h, d, bg) { const c = new Comp(n, w, h, d, bg); project.set(n, c); return c }
export const find = (n) => project.get(n)

function shapeLayer(c, name, shape) { const L = c.add('shape', name); L.shape = shape; return L }
export function rect(c, name, x, y, w, h, fill, stroke, r, sw) {
  const L = shapeLayer(c, name, { type: 'rect', size: new Prop([w * G.K, h * G.K]), round: new Prop((r || 0) * G.K), fill, stroke, strokeWidth: (sw || 2) * G.K })
  L.position.setValue(P2(x, y)); return L }
export function dot(c, name, x, y, d, fill, stroke, sw) {
  const L = shapeLayer(c, name, { type: 'ellipse', size: new Prop([d * G.K, d * G.K]), fill, stroke, strokeWidth: (sw || 2) * G.K }); L.position.setValue(P2(x, y)); return L }
export function path(c, name, pts, x, y, fill, stroke, sw, closed) {
  const L = shapeLayer(c, name, { type: 'path', paths: pts.map((p) => p.map((v) => [v[0] * G.K, v[1] * G.K])), closed: !!closed, fill, stroke, strokeWidth: (sw || 2) * G.K }); L.position.setValue(P2(x, y)); return L }

// text: position is the baseline (left, centre or right by `just`), like AE point text
const mctx = new OffscreenCanvas(8, 8).getContext('2d')
export function textWidth(str, size, font, hscale = 1) { mctx.font = `${size}px "${font}"`; return mctx.measureText(str).width * hscale }
export function text(c, name, str, x, y, size, col, font, just) {
  const L = c.add('text', name); L.text = { str: new Prop(str), size: size * G.K, color: col, font: font || FONT, just }; L.position.setValue(P2(x, y)); return L }
// the text's box at its current size (sourceRectAtTime)
export function textBox(L) { const d = L.text, w = textWidth(d.str.v, d.size, d.font, d.hscale || 1); return { left: d.just === 'c' ? -w / 2 : d.just === 'r' ? -w : 0, width: w } }
export function setFontSize(L, s) { L.text.size = s }
export function typeOn(L, at, cps) { const full = L.text.str.v; for (let k = 0; k <= full.length; k++) L.text.str.setValueAtTime(k ? at + k / cps : 0, k ? full.slice(0, k) : ''); L.text.str.hold(); return at + full.length / cps }

export function span(Ls, a, b) { (Array.isArray(Ls) ? Ls : [Ls]).forEach((L) => L.span(a, b)); return Ls }
export function hold(p) { return p.hold() }
export function press(L, t) { L.scale.setValueAtTime(t - 0.08, [100, 100]); L.scale.setValueAtTime(t, [90, 90]); L.scale.setValueAtTime(t + 0.12, [100, 100]) }
export const smooth = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u) }
export const out4 = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 4)

// the mac pointer: tip at the position. keys: [time, x, y]
export function pointer(c, keys, size) {   // the macOS arrow; over a button (resting where it was moved to, to click) it turns into the pointing hand
  const z = size || 1, pts = [[0, 0], [0, 21], [4.9, 16.6], [8.2, 24], [11.7, 22.5], [8.5, 15.2], [15, 15.2]].map((p) => [p[0] * z, p[1] * z])
  // the real macOS arrow and pointing hand (assets/macos/cursors, from ful1e5/apple_cursor, vector), each pinned on its hot
  // spot: the arrow's tip, the hand's fingertip; the arrow stands 24 px tall, as the traced one did
  const cur = (rel, name, hx, hy) => { const src = image('assets/macos/cursors/' + rel), l = c.addSource(src, name), sc = ((24 * z) / 162) * (256 / src.width) * G.K * 100; l.anchor.setValue([(hx / 256) * src.width, (hy / 256) * src.height]); l.scale.setValue([sc, sc]); return l }
  const L = cur('left_ptr.svg', 'pointer', 84.1, 48.56); void pts; keys.forEach((k) => L.position.setValueAtTime(k[0], P2(k[1], k[2]))); L.position.keys.forEach((k) => (k[2] = 'ease'))
  // a hand, not a ruler: each move bows to one side (a curve about 12% of its length, the side alternating), starts quickly,
  // overshoots the target a touch and settles back onto it. Near-instant keys (under 0.06 s) are still jumps.
  const K = keys.map((k) => [k[0], P2(k[1], k[2])]), ease = (u) => { const e = 1 - Math.pow(1 - u, 3.2); return e + Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.035 * u }
  L.position.expression = (t) => { if (t <= K[0][0]) return K[0][1]; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; if (i >= K.length - 1) return K[K.length - 1][1]
    const [t0, a] = K[i], [t1, b] = K[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d < 0.5) return a; const u = (t - t0) / (t1 - t0); if (t1 - t0 < 0.06) return [a[0] + dx * u, a[1] + dy * u]
    const e = ease(u), side = i % 2 ? -1 : 1, bow = 0.12 * d * side, cx = (a[0] + b[0]) / 2 - (dy / d) * bow, cy = (a[1] + b[1]) / 2 + (dx / d) * bow, q = Math.min(1, e), r = e - q
    const x = (1 - q) * (1 - q) * a[0] + 2 * (1 - q) * q * cx + q * q * b[0], y = (1 - q) * (1 - q) * a[1] + 2 * (1 - q) * q * cy + q * q * b[1]; return [x + dx * r, y + dy * r] }
  // the pointing hand (hot spot on the fingertip), white with a black outline like macOS; it shows while the pointer rests
  // on a target it moved to (every rest but the first), from 0.06 s before it arrives
  const hp = [[0, 0], [2.6, 0], [3.4, 0.9], [3.4, 8.6], [5.6, 8.1], [7.4, 8.8], [8, 9.7], [10, 9.6], [11.2, 10.6], [11.6, 11.3], [13.3, 11.4], [14.4, 12.6], [14.4, 19], [12.6, 23.2], [12.2, 26.4], [3.3, 26.4], [2.4, 23], [-2, 17.6], [-3.6, 14.4], [-3.4, 12.6], [-1.8, 12], [-0.8, 12.6], [-0.8, 0.9]].map((p) => [p[0] * z, p[1] * z])
  const H = cur('hand2.svg', 'pointer hand', 98.16, 40.44); void hp; H.position.expression = (t) => L.position.at(t)
  const same = (i) => i + 1 < K.length && Math.hypot(K[i + 1][1][0] - K[i][1][0], K[i + 1][1][1] - K[i][1][1]) < 0.5
  const rest = K.map((_, i) => { let j = i; while (j > 0 && same(j - 1)) j--; return j > 0 })   // a rest that came after a move
  const on = (t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t + 0.06) i++; return rest[i] && (same(i) || i === K.length - 1) }
  H.opacity.expression = (t) => (on(t) ? 100 : 0); L.opacity.expression = (t) => (on(t) ? 0 : 100)
  // foley: the mouse sliding on the desk for each move (the longer the move, the louder; panned where the pointer is)
  for (let i = 0; i < K.length - 1; i++) { const [t0, a] = K[i], [t1, b] = K[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), dt = t1 - t0
    if (d > 20 && dt >= 0.06) sfx(c, 'mouse_slide', t0, Math.min(dt + 0.12, 1.6), (i * 0.37) % 0.3, Math.min(0.45, 0.12 + d / 2500), { pan: Math.max(-0.6, Math.min(0.6, (b[0] / c.width - 0.5) * 1.2)) }) }
  return L }
// an adjustment layer (blur / exposure over everything under it in its comp)
export function adj(c, n) { const L = c.add('shape', n); L.shape = { type: 'rect', size: new Prop([c.width, c.height]), round: new Prop(0) }; L.position.setValue([c.width / 2, c.height / 2]); L.adjustment = true; return L }
export function exposure() { return null }   // the cut flash is off (see scripts/lib.jsx FLASH)

// sources
export function foot(rel) { return /\.(mp4|mov)$/i.test(rel) ? camVideo(rel) : image(rel) }
export function icon(c, rel, name, x, y, size) { const src = image('assets/' + rel), L = c.addSource(src, name); L.position.setValue(P2(x, y)); const s = (size * G.K * 100) / src.width; L.scale.setValue([s, s]); return L }
export function masked(c, src, name, x, y, w, h, r) {
  const L = c.addSource(src, name); L.position.setValue(P2(x, y)); const s = Math.max(w / src.width, h / src.height) * G.K * 100; L.scale.setValue([s, s])
  const m = rect(c, name + ' shape', x, y, w, h, WHITE, null, r); m.moveBefore(L); L.setTrackMatte(m); return L }
const MACICON = { finder: 1, facetime: 1, mail: 1 }   // the real macOS icons (their own shape, with their own margin)
export function logo(c, n, name, x, y, size) { return MACICON[n] ? icon(c, 'macos/' + n + '.png', name, x, y, size * 1.22) : masked(c, image('assets/logos/' + n + '.png'), name, x, y, size, size, size * 0.225) }
export function cover(c, rel, w, h, fx, fy, zoom) {
  const src = foot(rel), L = c.addSource(src, rel.split('/').pop()), s = Math.max(w / src.width, h / src.height) * (zoom || 1)
  const hw = w / 2 / s, hh = h / 2 / s, x = Math.max(hw, Math.min(src.width - hw, fx * src.width)), y = Math.max(hh, Math.min(src.height - hh, fy * src.height))
  L.anchor.setValue([x, y]); L.position.setValue([w / 2, h / 2]); L.scale.setValue([s * 100, s * 100]); return L }
export function avatar(n, rel, fx, fy, zoom) { const nm = 'AVATAR · ' + n; if (find(nm)) return find(nm); const K0 = G.K; G.K = 1; const c = comp(nm, 320, 320, 20); cover(c, rel, 320, 320, fx, fy, zoom); G.K = K0; return c }

// desk.jsx
// ---- the Mac desktop, in the look of PuruVJ/macos-web (MIT; vendored whole in expo3d/vendor/macos-web, its wallpaper and
// app icons in assets/macos): the Ventura wallpaper (the dark one, as its dark scheme uses), the menu bar and the Dock in its
// dark glass (theme.css: hsl(240,3%,11%) at 30% / 40%), its type (Inter 500, the app's name heavier), its traffic lights
// (TrafficLights.svelte: #ff5f56 / #ffbd2e / #27c93f, each with its darker rim), its window shadow. Every position our shots
// use (the Dock's icons, the clock, the windows) is unchanged.
export const TL = [[1, 0.373, 0.337], [1, 0.741, 0.18], [0.153, 0.788, 0.247]], TLS = [[0.878, 0.267, 0.243], [0.871, 0.631, 0.137], [0.102, 0.671, 0.161]]
export const DOCK = ['finder', 'facetime', 'mail', 'discord', 'zoom', 'claude']
// the windows: plates rendered by expo3d/tools/macplates.mjs to the look of real macOS (Safari's unified toolbar and tab
// bar, a title bar for the other apps, a bare frame for the FaceTime call), each at the exact size a scene uses, with its
// traffic lights, rim and shadow; our content goes inside. PLATE: desktop px per point, device px per point, the margin
// round a window (points), as that tool wrote them (assets/macos/win/plates.json)
export const WINS = ['browser_claude', 'browser_site', 'terminal', 'notes', 'messages', 'mail', 'zoom', 'facetime_frame', 'note_yc', 'note_mail', 'ring_facetime', 'sticky_blue', 'sticky_yellow', 'browser_gmail_pre', 'browser_gmail', 'frame_discord', 'frame_claude', 'zoom_window'], PLATE = { Z: 86 / 80, D: 4, M: 70 }
export const DESK_ASSETS = ['assets/macos/ventura-1.webp', 'assets/macos/finder.png', 'assets/macos/facetime.png', 'assets/macos/mail.png', ...WINS.map((w) => `assets/macos/win/${w}.png`), 'assets/macos/folder.dark.png', 'assets/macos/cursors/left_ptr.svg', 'assets/macos/cursors/hand2.svg']
// a real window, w wide (desktop px), its middle at (x, y)
export function macWin(c, id, name, x, y, w) { const src = image(`assets/macos/win/${id}.png`), L = c.addSource(src, name); L.position.setValue(P2(x, y)); const s = ((w + 2 * PLATE.M * PLATE.Z) * G.K * 100) / src.width; L.scale.setValue([s, s]); return L }
export const MACF = 'Inter-Medium', MACB = 'Inter-SemiBold', GLASSD = [0.106, 0.106, 0.114]
export function light(c, name, x, y, i) { return dot(c, name, x, y, 13, TL[i], TLS[i], 1) }
export function wallpaper(c) { const src = image('assets/macos/ventura-1.webp'), L = c.addSource(src, 'wallpaper'); L.position.setValue(P2(960, 540)); const s = (1960 / src.width) * G.K * 100; L.scale.setValue([s, s]); return L }
export function menus(c, list) { icon(c, 'logos/apple_white.svg', 'apple', 26, 14, 16); for (let i = 0, mx = 52; i < list.length; i++) { const f = i ? MACF : MACB; text(c, 'menu ' + list[i], list[i], mx, 19, 14, WHITE, f); mx += textWidth(list[i], 14, f) + 21 } }
export function dockBar(c, skip) {
  const d = rect(c, 'dock', 960, 1026, 520, 84, GLASSD, [0.62, 0.62, 0.66], 20, 1); d.opacity.setValue(46)
  for (let i = 0; i < 6; i++) if (DOCK[i] !== skip) logo(c, DOCK[i], 'app ' + DOCK[i], 750 + i * 84, 1026, 62)
  dot(c, 'dock running', 750, 1062, 4, [0.85, 0.85, 0.87]); return d }
// a desktop folder: Apple's own generic folder icon (lgarron/folderify's GenericFolderIcon.BigSur.dark, MIT), its name under it
export function folder(c, i, name, x, y) { return [icon(c, 'macos/folder.dark.png', 'folder ' + i, x, y, 78), text(c, 'folder name ' + i, name, x, y + 47, 13.5, WHITE, MACB, 'c')] }
export function deskBase(c, clock, list, skip) {
  wallpaper(c)
  rect(c, 'menu bar', 960, 14, 1920, 29, GLASSD).opacity.setValue(42); menus(c, list)
  text(c, 'clock', clock, 1890, 19, 14, WHITE, MACF, 'r')
  const fo = ['launch video', 'cheatingkit', 'log', 'invoices']
  for (let i = 0; i < 4; i++) folder(c, i, fo[i], 1862, 252 + i * 112)
  dockBar(c, skip)
}
// the whole Discord app as a window on the desktop (desk.jsx discordDesk())
export function discordDesk(n, app3840, dur, clock) { G.K = 2; G.DX = G.DY = 0; const c = comp(n, 3840, 2160, dur); deskBase(c, clock, ['Discord', 'File', 'Edit', 'View', 'Window', 'Help']); pane(c, app3840, 'discord', 960, 508, 1560, 877, 1920, 1080, 1560 / 3840, 10.75); macWin(c, 'frame_discord', 'discord frame', 960, 508, 1560); return c }   // its real macOS frame and lights
// a Chrome window on the desktop (desk.jsx chrome())
export function chrome(c, n, x, y, w, h, title, url) { return macWin(c, 'browser_claude', n, x, y, w) }   // (the plate carries its address: claude.ai/upgrade)
// open strokes (buildClaudeCode line())
export function line(c, name, pts, x, y, col, w) { return path(c, name, pts, x, y, null, col, w / (G.K || 1), false) }
// a child that keeps its place when parented (AE keeps the world position when you set a parent)
export function parentTo(child, parent) { const a = child.position.v, b = parent.position.v; child.parent = parent; child.position.setValue([a[0] - b[0], a[1] - b[1]]); return child }
export function shadow(c, n, x, y, w, h) { const s = rect(c, n + ' shadow', x, y + 34, w + 10, h + 10, [0, 0, 0], null, 28); s.opacity.setValue(62); s.blur = 80; return s }
// a comp shown through a rounded window. (cx, cy) = the point of the comp, in its own px, that sits in the middle. s = desktop px per comp px
export function pane(c, src, n, x, y, w, h, cx, cy, s, r) {
  const L = c.addSource(src, n); L.collapse = true; L.anchor.setValue([cx, cy]); L.position.setValue(P2(x, y)); L.scale.setValue([s * G.K * 100, s * G.K * 100])
  const m = rect(c, n + ' shape', x, y, w, h, WHITE, null, r); m.moveBefore(L); L.setTrackMatte(m); return L }
// film a 3840 desktop in a 1920 master. shots: [start, end, [x, y, width], [x, y, width]] in desktop px
// shots: [from, to, [x, y, width] at the start, [x, y, width] at the end, ease (optional, else the film's)]
export function film(L, shots, ease = smooth) {
  L.collapse = true; L.motionBlur = true; L.position.setValue([960, 540])
  const at = (t) => { for (const s of shots) if (t >= s[0] && t < s[1]) { const u = (s[4] || ease)((t - s[0]) / (s[1] - s[0])), f = typeof s[2] === 'function' ? s[2](t) : null
    const w = f ? f[2] : s[2][2] + (s[3][2] - s[2][2]) * u, h = (w * 9) / 16, px = f ? f[0] : s[2][0] + (s[3][0] - s[2][0]) * u, py = f ? f[1] : s[2][1] + (s[3][1] - s[2][1]) * u
    return [Math.max(w / 2, Math.min(1920 - w / 2, px)), Math.max(h / 2, Math.min(1080 - h / 2, py)), w] } return null }   // s[2] may be a camera fn(t) -> [x, y, width]
  const fr = (t) => Math.floor(t * FPS + 1e-6) / FPS   // stepped per frame, like the per-frame keys in the .jsx
  const atF = (t) => at(t)   // continuous (no per-frame steps), so the motion blur's sub-frame samples really move
  let last = [960, 540, 1920]; L.anchor.expression = (t) => { const v = atF(t) || last; last = v; return [v[0] * 2, v[1] * 2] }
  L.scale.expression = (t) => { const v = atF(t) || last; return [96000 / v[2], 96000 / v[2]] }
}

// takes.jsx: one clip filling a w x h comp: fx, fy = the point of the source to centre (0-1), zoom 1 = just covers
// a camera recording plays from its trimmed copy (footage/trim, only the stretches the film uses; trim_map.js) when there
// is one, every recording time mapped into it (?untrimmed=1 plays the full-length files)
const UNTRIM = typeof location !== 'undefined' && /[?&]untrimmed=1/.test(location.search)
const trimTime = (segs) => (t) => { let best = segs[0], d = Infinity
  for (const s of segs) { if (t >= s[0] && t <= s[1]) return s[2] + (t - s[0]); const e = t < s[0] ? s[0] - t : t - s[1]; if (e < d) { d = e; best = s } }
  return best[2] + Math.max(0, Math.min(best[1] - best[0], t - best[0])) }
export function camVideo(file) { const [w, h] = SIZE(file), segs = !UNTRIM && TRIM[file]
  if (!segs) return video(file, '/@fs/C:/Users/0/Videos/launch/relate/claudeCode/' + PROXY(file), w, h)
  const v = video(file + '#trim', '/@fs/C:/Users/0/Videos/launch/relate/claudeCode/' + PROXY_TRIM(file), w, h); v.map = trimTime(segs); return v }
// the interviewer, swapped (Google Flow, composited over a backdrop by tools/swap_composite.py): a clip whose range lies inside
// one of his source ranges (footage/swap/interviewer/manifest.json) plays the swapped clip instead, at the same moment.
// SWAP_DONE lists the clips that are made; ?noswap=1 shows the original footage
export const SWAPS = [['int1', 'footage/rec/matt/WIN_20261218_14_35_06_Pro.mp4', 34.96, 40.24], ['intQ1', 'footage/rec/matt/WIN_20261218_14_31_57_Pro.mp4', 108.79, 114.79],
  ['intQ2', 'footage/rec/matt/WIN_20261218_14_31_57_Pro.mp4', 121.09, 126.59], ['intQ3', 'footage/rec/matt/WIN_20261218_14_35_06_Pro.mp4', 88.63, 92.45],
  ['intQ4', 'footage/rec/matt/WIN_20261218_14_35_06_Pro.mp4', 95.5, 102.26], ['intQ5', 'footage/rec/matt/WIN_20261218_14_35_06_Pro.mp4', 117.72, 124.608],
  ['intBye', 'footage/rec/matt/WIN_20261218_14_35_06_Pro.mp4', 146.73, 155.32], ['listen_loop', 'footage/rec/matt/WIN_LISTEN_int.mp4', 0, 5.2]]
export const SWAP_DONE = ['int1', 'intQ1', 'intQ2', 'intQ3', 'intQ4', 'intQ5', 'intBye', 'listen_loop']
const NOSWAP = typeof location !== 'undefined' && /[?&]noswap=1/.test(location.search)
const swapFor = (file, a, b) => NOSWAP ? null : SWAPS.find(([k, f, i, o]) => SWAP_DONE.includes(k) && f === file && a >= i - 0.05 && b <= o + 0.05)
export function tkClip(c, file, at, a, b, fit) {
  const sw = swapFor(file, a, b), rel = sw && `footage/swap/interviewer/final/${sw[0]}.mp4`
  const src = sw ? video(rel, '/@fs/C:/Users/0/Videos/launch/relate/claudeCode/' + rel, 1280, 720) : camVideo(file), L = c.addSource(src, sw ? sw[0] + ' (swapped)' : file.split('/').pop()), z = fit || {}, s = Math.max(c.width / src.width, c.height / src.height) * (z.zoom || 1)
  const hw = c.width / 2 / s, hh = c.height / 2 / s, x = Math.max(hw, Math.min(src.width - hw, (z.fx ?? 0.5) * src.width)), y = Math.max(hh, Math.min(src.height - hh, (z.fy ?? 0.45) * src.height))
  L.anchor.setValue([x, y]); L.position.setValue([c.width / 2, c.height / 2]); L.scale.setValue([s * 100, s * 100])
  L.startTime = at - (sw ? a - sw[2] : a); L.inPoint = Math.max(0, at); L.outPoint = at + (b - a); return L }
// CAM: what a camera shows, no sound. fill = [file, a, b] looped (listening), or [file, source time at 0]; lines = [[at, key]]
export function tkCam(name, w, h, dur, fit, fill, lines, runOn = Infinity) {   // runOn: the most a take keeps running after its line, then the listening fill
  // a change of clip inside a tile (a take coming in, going back to listening) is a very short dissolve, XF long, never a jump
  const c = comp('CAM · ' + name, w, h, dur, [0, 0, 0]), XF = 0.12
  const fadeIn = (L, at) => { L.opacity.expression = (t) => 100 * Math.max(0, Math.min(1, (t - at) / XF)) }
  if (fill && fill.length > 2) for (let s = 0, n = 0; s < dur; s += fill[2] - fill[1], n++) { const L = tkClip(c, fill[0], s, fill[1], fill[2] + (fill[3] === 'seamless' ? 0 : XF), fit); L.name = 'fill ' + (n + 1) + ' (listening)'; if (n && fill[3] !== 'seamless') fadeIn(L, s) }   // a seamless (forward-backward) loop needs no fade   // each loop fades in over the end of the last
  else if (fill) tkClip(c, fill[0], 0, fill[1], fill[1] + dur, fit).name = 'fill (listening)'
  // after its line, each take keeps running (the person carries on listening, from the same moment of the recording) until
  // their next line, or until `until` (third value of a line: by then the camera is on someone else), then back to the loop
  const ls = (lines || []).slice().sort((a, b) => a[0] - b[0])
  ls.forEach(([at, k, until], i) => { const e = TK[k], end = i + 1 < ls.length ? ls[i + 1][0] : dur, a = e[1] - tkPre(k), stop = Math.min(end - at, tkLen(k) + runOn, until != null ? until - at : Infinity)
    // the take comes in a second early (in sync: its own earlier frames), so it's already up when the line or the shot starts
    const roll = Math.min(1.0, at, a), b = Math.max(e[2] + tkPost(k), a + stop), L = tkClip(c, e[0], at - roll, a - roll, b, fit); L.name = k; L.moveToBeginning()
    const in0 = at - roll, out = at + (b - a), back = out < end - 0.01   // back to the loop: fade out over its last XF
    L.opacity.expression = (t) => (in0 <= 0 ? 100 : 100 * Math.max(0, Math.min(1, (t - in0) / XF))) * (back ? Math.max(0, Math.min(1, (out - t) / XF)) : 1) })
  return c }
// VOX: the sound of every line at its time in the master, no picture
export function tkVox(M, name, lines) {
  const c = comp('VOX · ' + name, M.width, M.height, M.duration)
  for (const [at, k] of lines) { const L = c.add('sound', k, { key: k, src: { url: LINE_AUDIO(k), name: k } }); L.startTime = at; L.inPoint = at; L.outPoint = at + tkLen(k) }
  const V = M.addSource(c, 'VOX · ' + name + ' (sound)'); V.isVox = true; V.moveToEnd(); return V }
// a sound effect (public/part1/sfx/<name>.m4a) at comp time `at`, `len` long, read from `from` s into its file.
// Effects don't push the music down and never get subtitles.
export const SFX = { notify: 1.0, click: 0.32, ring: 9.0, typing: 30.0, pop: 0.25, whoosh: 0.45, discord: 0.4, beep: 0.9, claude_refusal: 4.2, refusal_1: 1.43, refusal_2: 2.15, refusal_3: 1.37, refusal_4: 3.4, riser: 3.72, bassdrop: 3.85, impact: 4.8, discord_ring: 5.49, threeweeks: 5.2, tick: 0.14, roomtone: 59, wh_1: 2.1, wh_2: 3.4, wh_3: 0.255, wh_4: 1.87, wh_5: 0.853, wh_6: 0.442, wh_7: 0.431, wh_8: 0.38, wh_9: 0.381, wh_10: 0.561, wh_11: 0.675, mouse_slide: 1.65, chair_a: 1.1, chair_b: 1.0, desk_hit: 1.1, beethoven_crazy: 14, glitch_a: 1.15, glitch_b: 0.55, glitch_c: 1.05, lockon: 0.9, ...Object.fromEntries([...Array(20)].flatMap((_, i) => [['hit_' + (i + 1), 1.3], ['hitL_' + (i + 1), 4.0]])) }   // claude_refusal: 2.95 s, room for it in shot 5's 1.4x comp time   // file lengths
// o: { pan: -1 left .. 1 right, panTo: where it pans to by its end, rate: faster and higher (2 = an octave up, half as long) }
import { synthLen } from './synth.js'
// the on-screen foley, mixed under the voice: measured (100 ms peaks) against a line's median peak of -15.6 dB, each sound is
// trimmed to sit 12-16 dB under it (the Discord ping was 3 dB under, and fires 33 times; the desk hits were 4 dB over, and
// stay a little hotter, as the meltdown's punches)
export const FOLEY = { discord: 0.28, notify: 0.45, ring: 0.55, pop: 0.5, click: 0.6, typing: 0.6, tick: 0.6, desk_hit: 0.38, discord_ring: 0.6, mouse_slide: 1 }
export function sfx(c, name, at, len, from = 0, gain = 1, o = {}) { gain *= FOLEY[name] ?? 1
  const r = o.rate || 1, L = c.add('sound', 'sfx ' + name, { src: { url: '/part1/sfx/' + name + '.m4a', name }, sfx: true, gain, pan: o.pan || 0, panTo: o.panTo ?? null, rate: r }); L.startTime = at - from; L.inPoint = at; L.outPoint = at + Math.min(len, (SFX[name] - from) / r); return L }
// one of Part 2's synthesized sound effects (synth.js: 'pop', 'land:good', 'whoosh:1.2', 'wipe:squares'...), rendered offline
export function synthSfx(c, recipe, at, gain = 1, o = {}) { const url = 'synth:' + recipe, L = c.add('sound', 'synth ' + recipe, { src: { url, name: recipe }, sfx: true, gain, pan: o.pan || 0, panTo: null, rate: 1 })
  L.startTime = at; L.inPoint = at; L.outPoint = at + synthLen(url); return L }
// typing for `len` seconds from `at`, from a different stretch of the recording each time so it never repeats audibly
let typeSeed = 0
export function typing(c, at, len, gain = 0.7) { const from = (typeSeed++ * 6.37) % Math.max(0.1, SFX.typing - len - 0.5); return sfx(c, 'typing', at, len, from, gain) }
// a 3D stage layer: planes (comps in 3D space) filmed by a camera, rendered with Three.js (see three_stage.js)
export function stage3d(c, name, planes, cam) { const L = c.add('stage', name); L.stage = new Stage(planes, cam); return L }
// cam3 (lib.jsx): one camera move over [a, b]; several of them make the cuts. fn(u, t) -> [x, y, distance, yaw, pitch]
export function cams(list) { return (t) => { const c = list.find((q) => t >= q[0] && t < q[1]) || (t < list[0][0] ? list[0] : list[list.length - 1]); const u = Math.min(1, Math.max(0, (t - c[0]) / (c[1] - c[0]))); return c[2](u, t) } }
export { TK, tkPre, tkPost, tkLen }

// ---- camera whooshes: every move of a camera gets a whoosh. cam(t) -> [x, y, width shown] (the frame's centre and width, in
// the px of the picture it films). Sampled at 60 fps: a move is where the picture travels faster than `threshold` px/s on screen
// (pan, or zoom: the log of the width change); a hard cut (one frame) is not a move. Louder the faster, panned the way it goes.
export function camWhooshes(M, cam, t0, t1, o = {}) {
  const step = 1 / 60, thr = o.threshold ?? 1100, out = []; let prev = cam(t0), seg = null
  for (let t = t0 + step; t <= t1; t += step) { const c = cam(t), k = 1920 / c[2], dx = (c[0] - prev[0]) * k, dy = (c[1] - prev[1]) * k, dz = Math.abs(Math.log(c[2] / prev[2])) * 960, sp = Math.hypot(dx, dy, dz) / step
    if (sp > thr) { if (!seg) seg = { a: t, n: 0, peak: 0, pt: t, dx: 0 }; seg.n++; if (sp > seg.peak) { seg.peak = sp; seg.pt = t } seg.dx += dx }
    else if (seg && sp < thr * 0.5) { if (seg.n >= 3) out.push(seg); seg = null }
    prev = c }
  if (seg && seg.n >= 3) out.push(seg)
  let last = -9; for (const g of out) { if (g.a - last < 0.3) continue; last = g.a
    const gain = Math.min(0.7, 0.18 + g.peak / 14000) * (o.gain ?? 1), pan = Math.max(-0.8, Math.min(0.8, g.dx / 500))
    whoosh(M, g.pt, g.n * step, gain, { pan: -pan, panTo: pan }) }
  return out.length
}
// the camera a film() layer is: [x, y, width] from its anchor and scale (a 3840 picture filmed in a 1920 frame)
export const filmCam = (L) => (t) => [L.anchor.at(t)[0] / 2, L.anchor.at(t)[1] / 2, 96000 / L.scale.at(t)[0]]
// a Three.js stage camera ([x, y, distance, yaw, pitch]) as [x, y, width shown]: distance 1600 shows 1920 px
export const stageCam = (cam) => (t) => { const c = cam(t); return [c[0], c[1], (1920 * c[2]) / 1600] }

// ---- whooshes: a set of real ones (two packs, footage/sfx/whooshes), each [file, length, where it peaks]. whoosh() picks one
// about as long as the move, rotating between the closest so the same one doesn't keep coming back, fits it to the move
// (played a little faster or slower) and lands its loudest moment on `peakAt` (the fastest point of the move)
const WHOOSHES = [['wh_3', 0.255, 0.08], ['wh_8', 0.38, 0.12], ['wh_9', 0.381, 0.12], ['wh_7', 0.431, 0.12], ['wh_6', 0.442, 0.18], ['wh_10', 0.561, 0.16], ['wh_11', 0.675, 0.26], ['wh_5', 0.853, 0.38], ['wh_4', 1.87, 1.04], ['wh_1', 2.1, 0.74], ['wh_2', 3.4, 0.68]]
let whooshTurn = 0
export function whoosh(c, peakAt, moveLen, gain = 0.6, o = {}) {
  const target = Math.max(0.25, Math.min(3.4, moveLen + 0.2)), near = WHOOSHES.slice().sort((a, b) => Math.abs(a[1] - target) - Math.abs(b[1] - target)).slice(0, 3)
  const [f, len, pk] = near[whooshTurn++ % near.length], rate = Math.max(0.8, Math.min(1.3, len / target))
  return sfx(c, f, Math.max(0, peakAt - pk / rate), len / rate, 0, gain, { ...o, rate })
}
