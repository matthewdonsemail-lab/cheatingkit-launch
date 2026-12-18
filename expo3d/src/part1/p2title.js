// The title card in Part 2's own look, drawn straight on a 1920x1080 canvas as a pure function of t. The pieces are ported
// from Part 2 so they look the same:
// - flat.js backdrop and blobs: the lifted grey, drifting dot grid and grainy blocks with green squares
// - reveal.js tiles: the quadtree of bevelled tiles with wireframe hairlines and lit green cells; the shape reveal in and out
// - act1.js kinetic: the slab words that turn flat, with Kit in green
// - flat.js labelBox: the white highlighter box that types in, with a hatched box ahead of it
// - flat.js brackets: the site's hero-mark trackers
// - act1.js glitchTitle: type assembling from pixel blocks, jittering in sideways and flickering
import * as THREE from 'three'
import { post } from './p2post.js'
import { TK, tkPre, PROXY } from './takes.js'
import { camVideo } from './api.js'
const W = 1920, H = 1080, INK = '#0c0c0c', PAPER = '#fafafa', GREEN = '#54d483', MUTED = '#8c8c8c', BG = '#121212'
const F = (w, px) => `${w} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`
const clamp01 = (u) => Math.max(0, Math.min(1, u)), seg = (t, a, b) => clamp01((t - a) / (b - a))
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const back = (u, k = 2.2) => { u = clamp01(u); return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2) }
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const typed = (s, t, t0, cps = 26) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - t0) * cps))))
// plain rectangle fills (fillRect, rect + fill) are dropped in the app's browser pane; round rects are not (the engine's shapes use them)
const fr = (g, x, y, w, h) => { g.beginPath(); g.roundRect(x, y, w, h, 0.01); g.fill() }
const lerp = (a, b, u) => a + (b - a) * u
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c }


const S = {}   // canvases kept between frames
function tw(g, s, px, w = 400) { g.font = F(w, px); return g.measureText(s).width }
function text(g, s, x, y, px, col, w = 400, align = 'left') { g.font = F(w, px); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y) }

function backdrop(g, t) { g.fillStyle = BG; fr(g, 0, 0, W, H)
  const v = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1200); v.addColorStop(0, 'rgba(255,255,255,0.035)'); v.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = v; fr(g, 0, 0, W, H)
  g.fillStyle = '#242424'; const off = (t * 9) % 37; for (let y = -37; y < H + 37; y += 37) for (let x = -37; x < W + 37; x += 37) fr(g, x + off - 1.5, y - 1.5, 3, 3) }
function blobs(g, t) { if (!S.lo) { S.lo = document.createElement('canvas'); S.lo.width = 240; S.lo.height = 135; S.lg = S.lo.getContext('2d'); S.img = S.lg.createImageData(240, 135) }
  const d = S.img.data
  for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) {
    const bx = Math.floor(x / 6) * 6, by = Math.floor(y / 6) * 6
    const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6
    const soft = Math.sin(x * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8
    const k = (y * 240 + x) * 4, grain = hash(x + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3), inside = n > 0.35
    const lum = inside ? 36 + Math.max(0, soft) * 14 + grain * 22 : 18 + grain * 6; d[k] = d[k + 1] = d[k + 2] = lum; d[k + 3] = 255 }
  S.lg.putImageData(S.img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(S.lo, -500, -300, W + 1000, H + 600); g.imageSmoothingEnabled = true
  for (let i = 0; i < 6; i++) { const f = Math.floor(t * 1.5 + i * 0.7), life = (t * 1.5 + i * 0.7) % 1; if (hash(i, f) < 0.35) continue
    const s = (10 + hash(i, 3) * 22) * back(life * 4, 3) * (life > 0.85 ? 0 : 1), x = hash(i, f + 1) * W + Math.sin(t + i) * 20, y = hash(i + 9, f) * H; g.fillStyle = GREEN; fr(g, x - s / 2, y - s / 2, s, s) } }

// a picture and its average colour at each tile size, for the quadtree
function pic(c) { const L = []
  for (const s of [240, 120, 60, 30, 15, 8]) { const k = document.createElement('canvas'); k.width = Math.ceil(W / s); k.height = Math.ceil(H / s); const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, k.width, k.height); L.push({ s, w: k.width, d: x.getImageData(0, 0, k.width, k.height).data }) }
  return { img: c, L } }
// pic(), cheaper, for a picture that changes every frame: one small readback (the 8 px level, 240 x 135) and the coarser levels
// averaged down from it in JS, into arrays kept between frames
function fastPic(c, prev) { const k = S.fpC || (S.fpC = Object.assign(document.createElement('canvas'), { width: 240, height: 135 })), x = S.fpX || (S.fpX = k.getContext('2d', { willReadFrequently: true }))
  x.drawImage(c, 0, 0, 240, 135); const d8 = x.getImageData(0, 0, 240, 135).data, L = prev && prev.L || [240, 120, 60, 30, 15].map((s) => { const w = Math.ceil(W / s), h = Math.ceil(H / s); return { s, w, h, d: new Uint8ClampedArray(w * h * 4) } })
  for (const lv of L) { const n = lv.s / 8; for (let y = 0; y < lv.h; y++) for (let xx = 0; xx < lv.w; xx++) { let r = 0, g = 0, b = 0, m = 0
      const ya = Math.floor(y * n), yb = Math.min(135, Math.max(ya + 1, Math.floor((y + 1) * n))), xa = Math.floor(xx * n), xb = Math.min(240, Math.max(xa + 1, Math.floor((xx + 1) * n)))
      for (let yy = ya; yy < yb; yy++) for (let x2 = xa; x2 < xb; x2++) { const o = (yy * 240 + x2) * 4; r += d8[o]; g += d8[o + 1]; b += d8[o + 2]; m++ }
      if (!m) m = 1
      const o2 = (y * lv.w + xx) * 4; lv.d[o2] = r / m; lv.d[o2 + 1] = g / m; lv.d[o2 + 2] = b / m; lv.d[o2 + 3] = 255 } }
  return { img: c, L } }
// reveal.js tiles(): depthAt(x, y) says how fine it may be there (6.4+ = the real picture); lines = the hairlines and green cells
function tiles(g, P, depthAt, lines, t, z) { const { img, L } = P, sharp = L.length + 0.4
  // the bevels, hairlines and green cells are gathered into one path each and drawn once at the end (one call each, not
  // several per tile); only each tile's own colour is drawn tile by tile
  const hi = new Path2D(), lo = new Path2D(), ln = new Path2D(), gr = new Path2D()
  const leaf = (x, y, s, k) => { const want = depthAt(x + s / 2, y + s / 2)
    if (want > sharp && depthAt(x, y) > sharp && depthAt(x + s, y) > sharp && depthAt(x, y + s) > sharp && depthAt(x + s, y + s) > sharp) { g.drawImage(img, x, y, s, s, x, y, s, s); return }
    if (k < L.length - 1 && want > k + 1) { const h = s / 2; leaf(x, y, h, k + 1); leaf(x + h, y, h, k + 1); leaf(x, y + h, h, k + 1); leaf(x + h, y + h, h, k + 1); return }
    if (want > L.length + 0.4) { g.drawImage(img, x, y, s, s, x, y, s, s); return }
    const fill = clamp01(want - k + 1.2)
    if (fill > 0) { const lv = L[k], i = (Math.min(lv.w - 1, Math.floor(x / lv.s)) + Math.floor(y / lv.s) * lv.w) * 4, gap = Math.max(1, s * 0.06), bv = Math.max(1, s * 0.08); g.globalAlpha = Math.min(1, fill * 1.5)
      g.fillStyle = `rgb(${lv.d[i]},${lv.d[i + 1]},${lv.d[i + 2]})`; fr(g, x + gap, y + gap, s - gap * 2, s - gap * 2); g.globalAlpha = 1
      hi.roundRect(x + gap, y + gap, s - gap * 2, bv, 0.01); hi.roundRect(x + gap, y + gap, bv, s - gap * 2, 0.01)
      lo.roundRect(x + gap, y + s - gap - bv, s - gap * 2, bv, 0.01); lo.roundRect(x + s - gap - bv, y + gap, bv, s - gap * 2, 0.01) }
    if (lines > 0) { ln.rect(x + 0.5, y + 0.5, s - 1, s - 1); if (hash(x * 1.3, y * 0.7 + k + Math.floor(t * 8)) < 0.05 && fill < 0.5) gr.roundRect(x + 2, y + 2, s - 4, s - 4, 0.01) } }
  for (let y = 0; y < H; y += 240) for (let x = 0; x < W; x += 240) leaf(x, y, 240, 0)
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill(hi); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(lo)
  if (lines > 0) { g.strokeStyle = `rgba(250,250,250,${0.55 * lines})`; g.lineWidth = 1 / z; g.stroke(ln); g.fillStyle = `rgba(84,212,131,${0.8 * lines})`; g.fill(gr) } }

// flat.js labelBox()
function labelBox(g, str, x, y, px, t0, t, align = 'left', w = 700, cps = 22) { const full = tw(g, str, px, w), pad = px * 0.28, bw = full + pad * 2, bh = px * 1.25, u = ex(seg(t, t0, t0 + 0.3)); if (u <= 0) return
  const x0 = align === 'center' ? x - bw / 2 : x, sh = typed(str, t, t0 + 0.15, cps), tW = sh.length ? tw(g, sh, px, w) + pad * 2 : 0, hw = bw * u
  g.save(); g.beginPath(); g.rect(x0 + tW, y - bh / 2, Math.max(0, hw - tW), bh); g.clip(); g.strokeStyle = 'rgba(250,250,250,0.55)'; g.lineWidth = 1.5
  for (let k = -bh; k < bw; k += 9) { g.beginPath(); g.moveTo(x0 + k, y + bh / 2); g.lineTo(x0 + k + bh, y - bh / 2); g.stroke() } g.restore()
  g.strokeStyle = 'rgba(250,250,250,0.7)'; g.lineWidth = 1.5; g.strokeRect(x0 + tW, y - bh / 2, Math.max(0, hw - tW), bh)
  if (tW) { g.fillStyle = PAPER; fr(g, x0, y - bh / 2, tW, bh); text(g, sh, x0 + pad, y + px * 0.04, px, INK, w) } }
// act1.js kinetic(): each word lands squashed and extruded and turns flat; the accent word is green
function kinetic(g, words, cx, cy, px, t0, t) { const a = t - t0; if (a < 0) return
  const items = words.map((w) => ({ s: w[0], acc: w[1], w: tw(g, w[0], px, 700) + px * 0.24 }))
  const gap = px * 0.26, total = items.reduce((acc, it) => acc + it.w, 0) + gap * (items.length - 1); let x = cx - total / 2
  items.forEach((it, i) => { const ti = i * 0.13 + (i === 0 ? 0 : 0.05), u = seg(a, ti, ti + 0.4); if (u <= 0) { x += it.w + gap; return }
    const box = it.acc ? GREEN : PAPER, side = it.acc ? '#1f6b3f' : '#7a7a7a', k = 1 - ex(u), depth = k * px * 0.42, turn = 0.38 + 0.62 * (1 - k * k), mid = x + it.w / 2, bw = it.w + px * 0.24, bh = px * 1.08
    g.save(); g.translate(mid, cy); g.scale(turn, 1); const N = Math.ceil(depth / 2.2)
    for (let n = N; n >= 1; n--) { g.fillStyle = side; fr(g, -bw / 2 + (n / N) * depth * 0.9, -bh / 2 + (n / N) * depth * 0.35, bw, bh) }
    g.fillStyle = box; fr(g, -bw / 2, -bh / 2, bw, bh); g.font = F(u < 0.55 ? 800 : 700, px); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(it.s, 0, px * 0.04); g.restore()
    x += it.w + gap })
  return { x0: cx - total / 2 - px * 0.12, x1: cx + total / 2 + px * 0.12, y0: cy - px * 0.54, y1: cy + px * 0.54 } }
// flat.js brackets()
function brackets(g, x, y, w, h, L, u, col = PAPER) { const l = L * ex(u); if (u <= 0) return; g.strokeStyle = col; g.lineWidth = 2
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const cx = x + sx * w, cy = y + sy * h, dx = sx ? -1 : 1, dy = sy ? -1 : 1; g.beginPath(); g.moveTo(cx + dx * l, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * l); g.stroke() } }
// act1.js glitchTitle()
function glitchTitle(g, str, cx, cy, px, t0, t, col) { if (t < t0) return; const key = str + px + col
  if (S.gtKey !== key) { const c = S.gtc || (S.gtc = document.createElement('canvas')), x = c.getContext('2d'); x.font = F(700, px); c.width = Math.ceil(x.measureText(str).width) + 20; c.height = Math.ceil(px * 1.2)
    const y = c.getContext('2d'); y.font = F(700, px); y.fillStyle = col; y.textBaseline = 'middle'; y.fillText(str, 10, c.height / 2); S.gtKey = key }
  const c = S.gtc, b = Math.max(4, Math.round(px / 10)), ox = cx - c.width / 2, oy = cy - c.height / 2, a = t - t0
  for (let by = 0; by < c.height; by += b) for (let bx = 0; bx < c.width; bx += b) { const h = hash(bx * 3 + by, px), tb = h * 0.5; if (a < tb) continue; const u = seg(a, tb, tb + 0.3), jit = (1 - ex(u)) * (hash(by, bx) - 0.5) * px * 2 + (a > 1 && hash(bx, Math.floor(t * 14)) < 0.012 ? (hash(by, 9) - 0.5) * px : 0)
    if (u < 1 && hash(bx + by, Math.floor(t * 30)) < 0.3) continue; g.drawImage(c, bx, by, b, b, ox + bx + jit, oy + by, b, b) } }

// ---- the 3D title, after wordshapes.js: CHEATINGKIT as an extruded slab (a face plane and a stack of side planes behind
// it) on the Part 1 stage, filmed from canted close angles that hard-cut every half second; each cut changes its style
// (the slab look, a wireframe, ink on a white page, all green). Glitch frames slip bands of the picture sideways, some
// tinted green, with a one-frame green flash on some cuts; screen rectangles cut out to other styles (the word scrolling
// on its side on a green slab, the same on white, static and tear lines, green outline type). Then it holds front-on: the
// labels type in, the trackers lock on; then fast cuts again and it breaks up into wireframe tiles, to black.
// styles: 0 shapes (wordshapes' primitive letters, paper with KIT green, the mesh over them), 1 wire (only the triangulated
// mesh and outlines), 2 page (ink shapes on the white page), 3 slab (the slab row: CHEATING white, KIT green), 4 green slab
// the cut list, built: [start, poiX, poiY, dist, yaw, pitch, roll, style, hero?]. A cut every 0.2-0.32 s up to the hold; in
// the hold, two quick intercuts to other angles and back; then a cut every 0.15 s into the break-up
const ANG = [[560, 560, 760, 40, 16, 11], [1560, 520, 640, -46, -14, -13], [960, 560, 2100, -6, 58, 7], [320, 540, 600, 58, 6, -9], [1320, 560, 980, -28, 30, 12],
  [900, 540, 1500, 22, -16, -5], [1700, 600, 560, -60, 24, 16], [700, 470, 900, 30, -34, -10], [1100, 540, 700, -12, 62, -14], [450, 600, 1200, 64, -20, 8]]
// the angles are kept to 40 deg of yaw and 32 of pitch, so the camera never looks past the edge of the space behind
const tame = ([x, y, d, yaw, pitch, roll]) => [x, y, d, Math.max(-40, Math.min(40, yaw)), Math.max(-32, Math.min(32, pitch)), roll]
const CUTS = (() => { const L = [], add = (at, k, st, hero = false) => L.push(hero ? [at, 960, 540, 1600, 0, 0, 0, 3, true] : [at, ...tame(ANG[k % ANG.length]), st, false])
  const ST = [0, 1, 3, 2, 4, 1, 0, 3, 2, 1, 4, 0]; let at = 0, n = 0; add(0, 0, 0); at = 0.5
  while (at < 2.55 - 0.15) { n++; add(at, n * 3 + 1, ST[n % ST.length]); at += 0.2 + hash(n, 401) * 0.12 }
  add(2.55, 0, 3, true); add(3.45, 7, 1); add(3.6, 0, 3, true); add(4.35, 3, 4); add(4.5, 0, 3, true)
  for (let k = 0; 5.0 + k * 0.15 < 5.75; k++) add(5.0 + k * 0.15, k * 7 + 2, ST[(k * 5 + 1) % ST.length])
  return L })()
// END: the flat end card (as Part 2's unkey-style shot 10 opens), held, then pulled out from PULL to the end
// WIPE: Part 2's talking-head wipe, going up, from the end card to Matt (Part 2 opens on him), WDUR long, then a short hold
export const T = { HERO: 2.55, INTRO: 2.75, LOCK: 3.0, CREDIT: 3.25, SITE: 3.8, FAST: 5.0, END: 5.75, PULL: 10.2, WIPE: 11.4, WDUR: 1.5, DUR: 13.2 }
const cutAt = (t) => { let i = 0; while (i < CUTS.length - 1 && t >= CUTS[i + 1][0]) i++; return i }
const fr30 = (t) => Math.floor(t * 30)
// a wireframe frame now and then in the cut phases
const styleAt = (t) => { const c = CUTS[cutAt(t)], busy = t < T.HERO || t >= T.FAST; return busy && hash(fr30(t), 7) > 0.84 ? 1 : c[7] }
export function camAt(t) { const i = cutAt(t), c = CUTS[i], lt = t - c[0]
  if (i === 0) { const u = ex(seg(t, 0, 0.42)); return [c[1], c[2], c[3] * (1 + 4 * (1 - u)), c[4] * (1 - 0.6 * (1 - u)), c[5], c[6] * u] }   // whips in from far out
  if (c[8]) return [960, 540, 1600 - 140 * ease(seg(t, T.HERO, T.FAST)), 0, 0, 0]   // the hold, a slow push
  return [c[1], c[2], c[3] * (1 - 0.07 * lt), c[4] + lt * 9 * Math.sign(-c[4] || 1), c[5], c[6]] }   // the drift turns towards front-on
const WW = 2400, WH = 700, WPX = 240, WS = 0.66, DEPTH = 7
const rr = (g, x, y, w, h) => g.roundRect(x, y, Math.max(0.01, w), Math.max(0.01, h), 0.01)   // (plain rects are dropped in the app's pane)
// ---- the slab row
function boxes(g) { g.font = F(700, WPX); const pad = WPX * 0.2, a = g.measureText('CHEATING').width + pad * 2, b = g.measureText('KIT').width + pad * 2, x0 = WW / 2 - (a + b) / 2, bh = WPX * 1.08
  return [{ s: 'CHEATING', x: x0, w: a, acc: false }, { s: 'KIT', x: x0 + a, w: b, acc: true }].map((o) => ({ ...o, y: WH / 2 - bh / 2, h: bh })) }
// ---- the shape letters (wordshapes' glyph(): flat primitives), CHEATINGKIT, KIT in green
const GL = [['C', 1], ['H', 0.9], ['E', 0.78], ['A', 1], ['T', 0.85], ['I', 0.3], ['N', 0.92], ['G', 1], ['K', 0.92], ['I', 0.3], ['T', 0.85]]
const CAP = 228, GAP = CAP * 0.1, GLX = (() => { let x = 0; const o = GL.map(([, w], i) => { const s = x + (i === 8 ? GAP * 1.5 : 0); x = s + w * CAP + GAP; return s }); const tot = x - GAP; return o.map((s) => s + WW / 2 - tot / 2) })(), GY = WH / 2 - CAP / 2
// one letter's path (its pieces), u = how far it has drawn in
function glyphPath(g, k, u) { const [ch, wk] = GL[k], w = wk * CAP, x = GLX[k], y = GY, C = CAP, a = ease(seg(u, 0, 0.6)), b = ease(seg(u, 0.25, 0.9))
  if (ch === 'C' || ch === 'G') { const r = C / 2, cx = x + w / 2, cy = y + r, open = lerp(Math.PI * 1.6, Math.PI * 0.42, a); g.moveTo(cx, cy); g.arc(cx, cy, r, open / 2, Math.PI * 2 - open / 2); g.closePath()
    if (ch === 'G') rr(g, cx, cy - C * 0.02, r * b, C * 0.17) }
  else if (ch === 'H') { rr(g, x, y, w * 0.3, C * a); rr(g, x + w * 0.7, y + C * (1 - a), w * 0.3, C * a); rr(g, x + w / 2 - (w / 2) * b, y + C * 0.42, w * b, C * 0.16) }
  else if (ch === 'E') { const n = 17, sh = C / n; for (let i = 0; i < n; i++) { const d = ease(seg(u, i * 0.025, i * 0.025 + 0.4)), arm = i < 3 || (i > 6 && i < 10) || i > 13; rr(g, x, y + i * sh + sh * 0.2, (arm ? (i > 6 && i < 10 ? w * 0.82 : w) : w * 0.3) * d, sh * 0.6) } }
  else if (ch === 'A') { for (let yy = 0; yy < C * a; yy += 9) { const hw = (w / 2) * (yy / C), th = 3 + 3 * (yy / C); rr(g, x + w / 2 - hw, y + yy, hw * 2, th) } rr(g, x + w * 0.25, y + C * 0.6, w * 0.5 * b, C * 0.12) }
  else if (ch === 'T') { const sw = w * 0.3; rr(g, x + w / 2 - (w / 2) * a, y, w * a, C * 0.2); rr(g, x + w / 2 - sw / 2, y + C * 0.2, sw, C * 0.8 * b); rr(g, x + w - C * 0.1, y + C * 0.24, C * 0.1 * b, C * 0.1 * b) }
  else if (ch === 'I') { rr(g, x, y, w, w * b); rr(g, x, y + C * 0.24, w, C * 0.76 * a) }
  else if (ch === 'N') { const sw = w * 0.28; rr(g, x, y + C * (1 - a), sw, C * a); rr(g, x + w - sw, y, sw, C * a); if (b > 0) { g.moveTo(x, y); g.lineTo(x + sw, y); g.lineTo(x + sw + (w - 2 * sw + sw) * b, y + C * b); g.lineTo(x + (w - sw) * b, y + C * b); g.closePath() } }
  else if (ch === 'K') { const sw = w * 0.3; rr(g, x, y, sw, C * a); if (b > 0) { const mx = x + sw, my = y + C * 0.5; g.moveTo(mx, my - C * 0.1); g.lineTo(mx + (w - sw) * b - sw, my - C * 0.5 * b); g.lineTo(mx + (w - sw) * b, my - C * 0.5 * b); g.lineTo(mx, my + C * 0.12); g.closePath()
    g.moveTo(mx + C * 0.04, my); g.lineTo(mx + C * 0.04 + sw * 0.9, my); g.lineTo(mx + (w - sw) * b, my + C * 0.5 * b); g.lineTo(mx + (w - sw) * b - sw, my + C * 0.5 * b); g.closePath() } } }
const isAcc = (k) => k >= 8
function letterU(t, k) { return CUTS[cutAt(t)][0] === 0 || t < 0.7 ? seg(t, 0.05 + k * 0.04, 0.45 + k * 0.04) : 1 }   // they draw in on the first cut
// the triangulation (wordshapes' letterMesh): a jittered lattice over the word, two triangles per cell
let MESH = null
function mesh() { if (MESH) return MESH; const S = 30, x0 = GLX[0] - 10, x1 = GLX[10] + GL[10][1] * CAP + 10, nx = Math.ceil((x1 - x0) / S), ny = Math.ceil((CAP + 20) / S), pt = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const jx = i && i < nx ? (hash(i, j) - 0.5) * S * 0.7 : 0, jy = j && j < ny ? (hash(j, i + 9) - 0.5) * S * 0.7 : 0; pt.push([x0 + i * S + jx, GY - 10 + j * S + jy]) }
  const id = (i, j) => j * (nx + 1) + i, tris = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pt[id(i, j)], b = pt[id(i + 1, j)], c = pt[id(i, j + 1)], d = pt[id(i + 1, j + 1)]; if ((i + j) % 2) tris.push([a, b, d], [a, d, c]); else tris.push([a, b, c], [b, d, c]) }
  const all = new Path2D(); tris.forEach(([a, b, c]) => { all.moveTo(a[0], a[1]); all.lineTo(b[0], b[1]); all.lineTo(c[0], c[1]); all.closePath() })
  return (MESH = { all, tris: tris.map((q, i) => ({ q, h: hash(i, 70) })) }) }
const wc = () => { const c = document.createElement('canvas'); c.width = WW; c.height = WH; return c }
// the letters' mask, and the mesh cut to it: hairlines, plus the triangles filled so far (f) in col
function meshOver(g, t, line, lw, f, fillCol) { const M = S.wm || (S.wm = wc()), m = M.getContext('2d'), X = S.wx || (S.wx = wc()), x = X.getContext('2d')
  m.clearRect(0, 0, WW, WH); m.fillStyle = '#fff'; m.beginPath(); GL.forEach((_, k) => glyphPath(m, k, letterU(t, k))); m.fill()
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, WW, WH); const ms = mesh()
  if (f > 0) { const P = new Path2D(); ms.tris.forEach(({ q: [a, b, c], h }) => { if (h < f) { P.moveTo(a[0], a[1]); P.lineTo(b[0], b[1]); P.lineTo(c[0], c[1]); P.closePath() } }); x.fillStyle = fillCol; x.fill(P) }
  x.strokeStyle = line; x.lineWidth = lw; x.stroke(ms.all); x.globalCompositeOperation = 'destination-in'; x.drawImage(M, 0, 0); x.globalCompositeOperation = 'source-over'; g.drawImage(X, 0, 0) }
function face(g, t) { const st = styleAt(t), f = fr30(t)
  if (st === 3 || st === 4) { const B = boxes(g); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(700, WPX)
    for (const b of B) { g.fillStyle = st === 4 ? GREEN : b.acc ? GREEN : PAPER; g.beginPath(); rr(g, b.x, b.y, b.w, b.h); g.fill(); g.fillStyle = INK; g.fillText(b.s, b.x + b.w / 2, WH / 2 + WPX * 0.04) }
    g.strokeStyle = PAPER; g.lineWidth = 3; g.strokeRect(B[0].x - 8, B[0].y - 8, B[1].x + B[1].w - B[0].x + 16, B[0].h + 16)
    // the mesh flickers over the slabs on some frames
    if (hash(f, 13) > 0.7) meshOver(g, t, 'rgba(12,12,12,0.5)', 1.4, 0, INK); return }
  if (st === 1) { // wire: the mesh only, filling in as it goes, and the letters' outlines
    meshOver(g, t, 'rgba(84,212,131,0.9)', 1.6, seg(t - CUTS[cutAt(t)][0], 0, 0.45) * 0.5, 'rgba(84,212,131,0.25)')
    g.strokeStyle = PAPER; g.lineWidth = 2.5; g.beginPath(); GL.forEach((_, k) => glyphPath(g, k, letterU(t, k))); g.stroke(); return }
  // the shape letters, solid; a few frames drop to the bare mesh; thin network lines over the discs
  if (hash(f, 17) > 0.82) { meshOver(g, t, st === 2 ? INK : PAPER, 1.6, 0.3, st === 2 ? INK : PAPER); return }
  GL.forEach((_, k) => { g.fillStyle = st === 2 ? INK : isAcc(k) ? GREEN : PAPER; g.beginPath(); glyphPath(g, k, letterU(t, k)); g.fill() })
  meshOver(g, t, st === 2 ? 'rgba(250,250,250,0.35)' : 'rgba(12,12,12,0.35)', 1.2, 0, INK)
  ;[0, 7].forEach((k) => { const r = CAP / 2, cx = GLX[k] + r, cy = GY + r; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.strokeStyle = st === 2 ? 'rgba(250,250,250,0.3)' : 'rgba(12,12,12,0.3)'; g.lineWidth = 1.5
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(cx - r + hash(i, 1) * r * 2, cy - r + hash(i, 2) * r * 2); g.lineTo(cx - r + hash(i, 3) * r * 2, cy - r + hash(i, 4) * r * 2); g.stroke() } g.restore() }) }
// the extrusion: outlines only, so the depth reads as wire
function side(g, t) { const st = styleAt(t); g.lineWidth = 3
  if (st === 3 || st === 4) { for (const b of boxes(g)) { g.strokeStyle = b.acc || st === 4 ? 'rgba(84,212,131,0.7)' : st === 2 ? 'rgba(12,12,12,0.5)' : 'rgba(250,250,250,0.5)'; g.strokeRect(b.x, b.y, b.w, b.h) } return }
  GL.forEach((_, k) => { g.strokeStyle = st === 2 ? 'rgba(12,12,12,0.45)' : isAcc(k) || st === 1 ? 'rgba(84,212,131,0.6)' : 'rgba(250,250,250,0.45)'; g.beginPath(); glyphPath(g, k, letterU(t, k)); g.stroke() }) }
// the space behind: the grid, a triangulated wire network with nodes (act 1's web), green squares; the white page for style 2
let NET = null
// the grainy drifting blocks of Part 2's backdrop (flat.js blobs()), coloured to the cut's style
const TINT = [[1, 1, 1], [0.38, 1, 0.6], null, [1, 1, 1], [0.55, 1.35, 0.85]]
function blobField(t, st) { if (!S.blo) { S.blo = document.createElement('canvas'); S.blo.width = 240; S.blo.height = 135; S.blg = S.blo.getContext('2d'); S.bli = S.blg.createImageData(240, 135) }
  const d = S.bli.data, k3 = TINT[st]
  for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) { const bx = Math.floor(x / 6) * 6, by = Math.floor(y / 6) * 6
    const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6
    const soft = Math.sin(x * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8, k = (y * 240 + x) * 4, grain = hash(x + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3)
    const lum = n > 0.35 ? 36 + Math.max(0, soft) * 14 + grain * 22 : 18 + grain * 6
    if (!k3) { const v = 255 - lum * 0.9; d[k] = d[k + 1] = d[k + 2] = v } else { d[k] = lum * k3[0]; d[k + 1] = lum * k3[1]; d[k + 2] = lum * k3[2] } d[k + 3] = 255 }
  S.blg.putImageData(S.bli, 0, 0); return S.blo }
function space(g, t) { const st = styleAt(t), BW = 4800, BH = 2700, ink = st === 2
  g.imageSmoothingEnabled = false; g.drawImage(blobField(t, st), 0, 0, BW, BH); g.imageSmoothingEnabled = true
  g.strokeStyle = ink ? 'rgba(12,12,12,0.08)' : 'rgba(255,255,255,0.05)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= BW; x += 120) { g.moveTo(x, 0); g.lineTo(x, BH) } for (let y = 0; y <= BH; y += 120) { g.moveTo(0, y); g.lineTo(BW, y) } g.stroke()
  if (!NET) { const P = [...Array(70)].map((_, i) => [hash(i, 201) * BW, hash(i, 202) * BH]); NET = { P, E: [] }; P.forEach((p, i) => P.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 620) NET.E.push([i, j]) })) }
  const wob = (i) => [NET.P[i][0] + Math.sin(t * 0.6 + i) * 30, NET.P[i][1] + Math.cos(t * 0.5 + i * 1.3) * 30]
  g.strokeStyle = ink ? 'rgba(12,12,12,0.25)' : st === 1 ? 'rgba(84,212,131,0.45)' : 'rgba(250,250,250,0.22)'; g.lineWidth = 2; g.beginPath(); NET.E.forEach(([i, j]) => { const a = wob(i), b = wob(j); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]) }); g.stroke()
  NET.P.forEach((_, i) => { const [x, y] = wob(i), hot = hash(i, Math.floor(t * 3)) > 0.85; g.strokeStyle = hot ? GREEN : ink ? INK : 'rgba(250,250,250,0.6)'; g.lineWidth = 3; g.strokeRect(x - 9, y - 9, 18, 18)
    if (hot) { g.fillStyle = GREEN; g.beginPath(); rr(g, x - 9, y - 9, 18, 18); g.fill() } })
  g.fillStyle = GREEN; for (let i = 0; i < 14; i++) { const f = Math.floor(t * 1.5 + i * 0.7); if (hash(i, f) < 0.4) continue; const s = 20 + hash(i, 3) * 50; g.beginPath(); rr(g, Math.floor(hash(i, f + 1) * 40) * 120 + 60 - s / 2, Math.floor(hash(i + 9, f) * 22) * 120 + 60 - s / 2, s, s); g.fill() } }
let stage = null
function buildStage(comp, Stage) { const mkC = (n, w, h, fn) => { const c = comp(n, w, h, T.DUR); const L = c.add('draw', n); L.draw = (g, lt) => fn(g, lt); return c }
  const FACE = mkC('title · face', WW, WH, face), SIDE = mkC('title · side', WW, WH, side), SPACE = mkC('title · space', 4800, 2700, space)
  const planes = [{ src: SPACE, res: 0.5, at: () => ({ pos: [960, 540, 900], scale: 1300 }) }]
  for (let k = DEPTH; k >= 1; k--) planes.push({ src: SIDE, res: 0.6, transparent: true, at: () => ({ pos: [960, 540, k * 14], scale: WS * 100 }) })
  planes.push({ src: FACE, res: 1, transparent: true, at: () => ({ pos: [960, 540, 0], scale: WS * 100 }) })
  stage = new Stage(planes, camAt) }

// the other styles a screen rectangle cuts out to (wordshapes' quadrant cuts)
function altStyle(g, ty, x, y, w, h, t) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const f = fr30(t)
  if (ty === 0 || ty === 1) { g.fillStyle = ty ? PAPER : GREEN; fr(g, x, y, w, h); g.translate(x + w / 2, y + h / 2); g.rotate(-Math.PI / 2); g.font = F(700, 200); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK
    const sw = g.measureText('CHEATINGKIT ').width, off = ((ty ? -1 : 1) * t * 1400) % sw; for (let n = -3; n < 3; n++) g.fillText('CHEATINGKIT ', n * sw + off, 0) }
  else if (ty === 2) { g.fillStyle = INK; fr(g, x, y, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = hash(i, f) > 0.8 ? GREEN : `rgba(255,255,255,${0.15 + hash(f, i) * 0.6})`; fr(g, x + hash(i + 3, f) * w * 0.7, y + hash(f + 2, i) * h, 30 + hash(i, f + 5) * w * 0.5, 2 + hash(f, i + 9) * 6) } }
  else { g.fillStyle = INK; fr(g, x, y, w, h); g.font = F(700, 180); g.textBaseline = 'middle'; g.textAlign = 'left'; g.strokeStyle = GREEN; g.lineWidth = 3
    const sw = g.measureText('CHEATINGKIT ').width, off = (t * 1800) % sw; for (let n = -1; n < 4; n++) g.strokeText('CHEATINGKIT ', x - sw + n * sw + off, y + h / 2) }
  g.restore() }

function frame(o, t, R) { o.setTransform(1, 0, 0, 1, 0, 0); o.fillStyle = '#000'; fr(o, 0, 0, W, H)
  if (stage.scene) stage.scene.background.set(styleAt(t) === 2 ? 0xfafafa : 0x121212)   // past the edge of the space, the same colour
  const SR = stage.render(R, t, W, H); dof(o, SR, t)
  trackers(o, t)
  const i = cutAt(t), lt = t - CUTS[i][0], f = fr30(t), busy = t < T.HERO || t >= T.FAST
  // the hold: the labels and the trackers on the front-on word
  if (t >= T.HERO && t < T.FAST && CUTS[cutAt(t)][8]) { const k = 1600 / camAt(t)[2], bw = (boxes(o).reduce((a, b) => a + b.w, 0) + 16) * WS * k, bh = (WPX * 1.08 + 16) * WS * k
    labelBox(o, 'introducing', 960, 540 - bh / 2 - 80, 40, T.INTRO, t, 'center')
    const u = seg(t, T.LOCK, T.LOCK + 0.35), m = 1 + 0.5 * (1 - ex(u)), BW = (bw + 70) * m, BH = (bh + 70) * m, lit = t >= T.LOCK + 0.6
    brackets(o, 960 - BW / 2, 540 - BH / 2, BW, BH, 44, u, lit ? GREEN : PAPER)
    if (u > 0) { o.globalAlpha = ex(u); o.font = F(400, 22); o.fillStyle = lit ? GREEN : MUTED; o.textAlign = 'left'; o.textBaseline = 'alphabetic'; o.fillText(lit ? 'cheatingkit  open source' : 'cheatingkit  checking', 960 - BW / 2, 540 - BH / 2 - 14); o.globalAlpha = 1 }
    labelBox(o, 'by the creators of ListeningKit', 960, 540 + bh / 2 + 90, 44, T.CREDIT, t, 'center')
    glitchTitle(o, 'cheatingkit.com', 960, 540 + bh / 2 + 190, 40, T.SITE, t, GREEN) }
  // screen rectangles cut out to the other styles: often in the cut phases, now and then in the hold
  const blk = Math.floor(t * 10), live = hash(blk, 101) > (busy ? 0.35 : 0.88), n = 1 + Math.floor(hash(blk, 102) * (busy ? 3 : 1))
  if (live) for (let j = 0; j < n; j++) { const w = (0.1 + hash(blk + j, 103) * 0.4) * W, h = (0.08 + hash(blk + j, 104) * 0.4) * H; altStyle(o, Math.floor(hash(blk + j, 107) * 4), hash(blk + j, 105) * (W - w), hash(blk + j, 106) * (H - h), w, h, t) }
  // the glitch: on the frames round each cut, and at random in the cut phases, bands slip sideways, some tinted green
  const gl = (i > 0 && lt < 0.1) || (busy && hash(f, 83) > 0.78)
  if (gl) { const A = S.cA || (S.cA = mk()), a = A.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.drawImage(o.canvas, 0, 0)
    for (let j = 0; j < 8; j++) { const y = hash(f, j + 20) * H, h = 6 + hash(j, f + 20) * 90, dx = (hash(f + j, 23) - 0.5) * 320; o.drawImage(A, 0, y, W, h, dx, y, W, h)
      if (hash(j, f + 25) > 0.55) { o.save(); o.globalCompositeOperation = 'multiply'; o.fillStyle = GREEN; fr(o, 0, y, W, h); o.restore() } } }
  // the flash: one frame of green on some cuts, a white drop-out on others
  if (i > 0 && lt < 1 / 30 && !CUTS[i][8]) { const h = hash(i, 61); if (h > 0.35) { o.fillStyle = h > 0.75 ? PAPER : GREEN; fr(o, 0, 0, W, H) } }
  bloom(o, t, lt) }
// depth of field: the whole frame blurred (drawn small and soft), and the sharp frame over it, faded out away from the point
// the camera is looking at; the hold keeps the whole word sharp
const half = () => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; return c }
function dof(o, SR, t) { const c = camAt(t), hold = t >= T.HERO && t < T.FAST, B = S.dofB || (S.dofB = half()), b = B.getContext('2d')
  b.filter = 'blur(3px)'; b.clearRect(0, 0, B.width, B.height); b.drawImage(SR, 0, 0, B.width, B.height); b.filter = 'none'; o.drawImage(B, 0, 0, W, H)
  const fp = project(c[0], c[1], 0) || [960, 540], r0 = hold ? 900 : 120 + 260 * (900 / c[2]), r1 = r0 + (hold ? 600 : 420)
  const X = S.dofS || (S.dofS = mk()), x = X.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(SR, 0, 0, W, H)
  const gr = x.createRadialGradient(fp[0], fp[1], r0, fp[0], fp[1], r1); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)')
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = gr; x.beginPath(); x.roundRect(0, 0, W, H, 0.01); x.fill(); x.globalCompositeOperation = 'source-over'; o.drawImage(X, 0, 0) }
// a point on the word plane (comp px, 2400 x 700 comp; or world x, y when raw) to the screen, through the stage camera
const V = new THREE.Vector3()
function project(x, y, z) { if (!stage || !stage.camera) return null; V.set(x - 960, 540 - y, -z).project(stage.camera); if (V.z > 1 || V.z < -1) return null; return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H] }
const onWord = (cx, cy) => project(960 + (cx - WW / 2) * WS, 540 + (cy - WH / 2) * WS, 0)
// act 1's trackers: anchors on the letters, projected each frame so they ride every cut; a square, a tick out, a mono label;
// hairlines between them with a few triangles flickering green; and loose trackers with ids drifting through the frame
const ANC = [[0, 1, 'C  0.98'], [3, 0, 'A  TRK_004'], [5, 1, 'I  0x3f2'], [7, 0, 'G  TRK_011'], [8, 1, 'KIT'], [10, 0, 'open source']]
function trackers(o, t) { const st = styleAt(t), ink = st === 2, line = ink ? 'rgba(12,12,12,0.6)' : 'rgba(250,250,250,0.6)', born = (j) => 0.25 + j * 0.08
  const P = ANC.map(([k, top, lab], j) => { if (t < born(j)) return null; const p = onWord(GLX[k] + GL[k][1] * CAP / 2, top ? GY : GY + CAP); return p && { p, lab, hot: k >= 8, j } }).filter(Boolean)
  o.lineWidth = 1.2; o.strokeStyle = line; o.beginPath(); P.forEach((a, n) => { const b = P[n + 1]; if (b) { o.moveTo(a.p[0], a.p[1]); o.lineTo(b.p[0], b.p[1]) } }); o.stroke()
  for (let n = 0; n + 2 < P.length; n++) if (hash(n, Math.floor(t * 8)) > 0.7) { o.fillStyle = 'rgba(84,212,131,0.25)'; o.beginPath(); o.moveTo(...P[n].p); o.lineTo(...P[n + 1].p); o.lineTo(...P[n + 2].p); o.closePath(); o.fill() }
  o.font = '22px "OpenTUI Mono"'; o.textBaseline = 'middle'; o.textAlign = 'left'
  P.forEach(({ p: [x, y], lab, hot, j }) => { const u = ex(seg(t, born(j), born(j) + 0.3)), s = 16 * (1.6 - 0.6 * u), col = hot ? GREEN : ink ? INK : PAPER
    o.strokeStyle = col; o.lineWidth = 2; o.strokeRect(x - s / 2, y - s / 2, s, s); const dx = j % 2 ? -1 : 1; o.beginPath(); o.moveTo(x + dx * s / 2, y - s / 2); o.lineTo(x + dx * 46, y - 34); o.lineTo(x + dx * 60, y - 34); o.stroke()
    o.fillStyle = col; o.textAlign = dx > 0 ? 'left' : 'right'; o.fillText(typed(lab, t, born(j) + 0.1, 40), x + dx * 66, y - 34) })
  // the loose ones, drifting
  for (let i = 0; i < 7; i++) { const x = ((hash(i, 301) * W + t * (40 + hash(i, 302) * 90) * (i % 2 ? 1 : -1)) % W + W) % W, y = 120 + hash(i, 303) * 840 + Math.sin(t * 1.3 + i) * 30, s = 22
    o.strokeStyle = ink ? 'rgba(12,12,12,0.5)' : 'rgba(250,250,250,0.45)'; o.lineWidth = 1.5; brackets(o, x - s, y - s, s * 2, s * 2, 8, 1, o.strokeStyle)
    o.fillStyle = o.strokeStyle; o.font = '16px "OpenTUI Mono"'; o.textAlign = 'left'; o.fillText('ID_' + String(Math.floor(hash(i, 304) * 900 + 100)) + '  ' + (hash(i, Math.floor(t * 6)) * 99).toFixed(1), x + s + 8, y) } }
// bloom and light: the bright parts glow (a soft, brightened copy screened over), a light sweeps across the frame, a flare
// bursts on each cut, the corners fall off
function bloom(o, t, lt) { const B = S.blm || (S.blm = half()), b = B.getContext('2d'); b.filter = 'contrast(3.2) brightness(0.85) blur(7px)'; b.clearRect(0, 0, B.width, B.height); b.drawImage(o.canvas, 0, 0, B.width, B.height); b.filter = 'none'
  o.save(); o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.7; o.drawImage(B, 0, 0, W, H)
  const lx = 960 + Math.sin(t * 0.9) * 900, ly = 300 + Math.cos(t * 0.7) * 200, L = o.createRadialGradient(lx, ly, 0, lx, ly, 900); L.addColorStop(0, 'rgba(255,255,255,0.09)'); L.addColorStop(1, 'rgba(255,255,255,0)')
  o.globalAlpha = 1; o.fillStyle = L; o.beginPath(); o.roundRect(0, 0, W, H, 0.01); o.fill()
  const fl = Math.max(0, 1 - lt / 0.25); if (fl > 0) { const F2 = o.createRadialGradient(960, 540, 0, 960, 540, 1100); F2.addColorStop(0, `rgba(160,255,200,${0.35 * fl})`); F2.addColorStop(1, 'rgba(84,212,131,0)'); o.fillStyle = F2; o.beginPath(); o.roundRect(0, 0, W, H, 0.01); o.fill() }
  o.globalCompositeOperation = 'source-over'; const vg = o.createRadialGradient(960, 540, 500, 960, 540, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)'); o.fillStyle = vg; o.beginPath(); o.roundRect(0, 0, W, H, 0.01); o.fill(); o.restore() }

export function drawTitle(g, t, R) { if (!stage) return; g.setTransform(1, 0, 0, 1, 0, 0)
  const C = S.cv || (S.cv = mk()), o = C.getContext('2d')
  if (t < T.END) { const i = cutAt(t), lt = t - CUTS[i][0], ty = trType(i)
    // a square transition in from the last frame of the cut before (flat.js / post.js: squares, snake, dither)
    if (ty && lt < TRD) { const A = S.trA || (S.trA = mk()); if (S.trI !== i) { frame(A.getContext('2d'), CUTS[i][0] - 0.001, R); S.trI = i }
      frame(o, t, R); const B = S.trB || (S.trB = mk()); B.getContext('2d').drawImage(C, 0, 0); o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(A, 0, 0); squaresIn(o, B, ty, lt / TRD) }
    else frame(o, t, R)
    g.drawImage(post(C, shade(t)), 0, 0); return }
  // the end: the flat end card, coming in through squares from the last 3D frame
  const le = t - T.END
  if (t >= T.WIPE) { // the wipe up into Part 2
    // the card keeps moving (the pull-out runs on) under the wipe: it is drawn and tiled afresh every frame
    const wc2 = S.wC || (S.wC = mk()), f3 = fr30(t); endCard(wc2.getContext('2d'), t)
    // (the sharp parts come straight from it; the coarse tiles' colours from one small readback a frame)
    if (!S.wA || S.wAf !== f3) { S.wA = fastPic(wc2, S.wA); S.wAf = f3 }
    // Matt, live: Part 2's first take, from the engine's own players at the frame Part 2 is showing (it starts at the wipe)
    const e0 = TK.p2_0, mv = S.mL || (S.mL = { id: 'p2title · matt live', kind: 'video', src: camVideo(e0[0]) }), v = R && R.media ? R.media.frame(mv, e0[1] - tkPre('p2_0') + (t - T.WIPE)) : null
    if (v && v.readyState >= 2) { const c = S.mvC || (S.mvC = mk()), x = c.getContext('2d'), w0 = v.videoWidth, h0 = v.videoHeight, k = Math.max(W / w0, H / h0)
      x.drawImage(v, -Math.max(0, Math.min(w0 * k - W, 0.5 * w0 * k - W / 2)), -Math.max(0, Math.min(h0 * k - H, 0.45 * h0 * k - H / 2)), w0 * k, h0 * k); S.wB = fastPic(c, S.wBl); S.wBl = S.wB }
    const w = t - T.WIPE; o.setTransform(1, 0, 0, 1, 0, 0); if (S.wB) wipeUp(o, S.wA, S.wB, Math.min(w, T.WDUR)); else endCard(o, t)
    const b = Math.max(0, 1 - Math.abs(w - T.WDUR / 2) / 0.7)
    g.drawImage(post(C, { time: t, frame: fr30(t), tear: b * 0.5, inv: 0, grain: 0.07, leak: 1, flare: b, pix: 0 }), 0, 0); return }
  if (le < TRD) { const A = S.trA || (S.trA = mk()); if (S.trI !== 'end') { frame(A.getContext('2d'), T.END - 0.001, R); S.trI = 'end' }
    const B = S.trB || (S.trB = mk()); endCard(B.getContext('2d'), t); o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(A, 0, 0); squaresIn(o, B, 1, le / TRD) }
  else endCard(o, t)
  g.drawImage(post(C, { time: t, frame: fr30(t), tear: le < 0.1 ? 1 : 0, inv: 0, grain: 0.07, leak: 1, flare: Math.max(0, 1 - le / 0.4), pix: 0 }), 0, 0) }
// the end card, after the opening of Part 2's shot 10 (flat.js flow(), reference/unkey/hero.webm): flat, front-on, centred on
// the grainy drifting blocks; the slab row lands and turns flat, the trackers lock on it, the credit types in its label box,
// a command pill types out, a line draws down from it with packets streaming along it, log lines slide in and tick, and the
// site pops in a white pill with a shimmer. The camera: unkey's quick push-in that eases out, a slow creep, the hold; then
// it pulls out and goes to black.
// square boxes, never rounded (Part 2 has no rounded corners)
function pill(g, w, cx, y, px, u, bg, line) { const s = back(u, 2.6), pw = w * s, h = px * 1.9 * s; if (u <= 0) return; g.fillStyle = bg; g.beginPath(); g.roundRect(cx - pw / 2, y - h / 2, pw, h, 0.01); g.fill()
  if (line) { g.strokeStyle = line; g.lineWidth = 1.5; g.stroke() } }
function endCard(o, t) { const a = t - T.END; o.setTransform(1, 0, 0, 1, 0, 0); backdrop(o, t); blobs(o, t)
  const pu = ease(seg(t, T.PULL, T.WIPE + T.WDUR)), z = (1 + 0.05 * (1 - Math.exp(-Math.max(0, a) / 0.2)) + 0.012 * Math.min(a, T.PULL - T.END)) * (1 - 0.42 * pu)
  o.setTransform(z, 0, 0, z, 960 * (1 - z), 540 * (1 - z) - 60 * pu)
  // the slab row and its trackers
  const r = kinetic(o, [['CHEATING'], ['KIT', true]], 960, 250, 140, T.END + 0.15, t)
  if (r) { const u = seg(t, T.END + 0.7, T.END + 1.05), m = 1 + 0.5 * (1 - ex(u)), cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, BW = (r.x1 - r.x0 + 60) * m, BH = (r.y1 - r.y0 + 50) * m, lit = t >= T.END + 1.3
    brackets(o, cx - BW / 2, cy - BH / 2, BW, BH, 34, u, lit ? GREEN : PAPER)
    if (u > 0) { o.font = '20px "OpenTUI Mono"'; o.fillStyle = lit ? GREEN : MUTED; o.textAlign = 'left'; o.textBaseline = 'alphabetic'; o.fillText(lit ? 'target locked' : 'checking', cx - BW / 2, cy - BH / 2 - 12)
      o.textAlign = 'right'; o.fillStyle = MUTED; o.fillText('open source · MIT', cx + BW / 2, cy - BH / 2 - 12) } }
  labelBox(o, 'by the creators of ListeningKit', 960, 400, 36, T.END + 0.9, t, 'center')
  // the command, typing out in its pill, with a caret
  const y0 = 520, cmd = '$ npx cheatingkit', ct = typed(cmd, t, T.END + 1.6, 30), pu2 = seg(t, T.END + 1.3, T.END + 1.75)
  o.font = F(400, 30); const cw = o.measureText(cmd).width + 60; pill(o, cw, 960, y0, 30, pu2, '#161616', '#2c2c2c')
  if (pu2 > 0.5) { text(o, ct, 960 - cw / 2 + 30, y0 + 1, 30, PAPER); const cx2 = 960 - cw / 2 + 30 + tw(o, ct, 30); if (ct.length < cmd.length || Math.floor(t * 4) % 2) { o.fillStyle = GREEN; o.beginPath(); o.roundRect(cx2 + 3, y0 - 15, 14, 30, 0.01); o.fill() } }
  // the line draws down with a packet at its head, then packets keep streaming down it
  const yA = y0 + 32, L = 300 * ease(seg(t, T.END + 2.3, T.END + 2.9)); o.strokeStyle = '#484848'; o.lineWidth = 2; o.beginPath(); o.moveTo(960, yA); o.lineTo(960, yA + L); o.stroke()
  if (L > 2) { o.fillStyle = PAPER; o.beginPath(); o.roundRect(956, yA + L - 4, 8, 8, 0.01); o.fill(); if (t > T.END + 2.9) for (let k = 0; k < 4; k++) { const yy = yA + ((t * 0.9 + k / 4) % 1) * L; o.fillStyle = k % 2 ? GREEN : PAPER; o.beginPath(); o.roundRect(957, yy - 3, 6, 6, 0.01); o.fill() } }
  // the log lines slide in beside it and tick when done
  const LOG = ['reads your local history', 'indexes it on your machine', 'finds what matters by meaning', 'gives your agent the context']
  LOG.forEach((s2, i) => { const t0 = T.END + 2.4 + i * 0.3, u = seg(t, t0, t0 + 0.3); if (u <= 0) return; const x = 994 - 18 * (1 - ex(u)), y = yA + 44 + i * 44, done = t > t0 + s2.length / 42 + 0.15
    o.globalAlpha = ex(u); text(o, typed(s2, t, t0, 42), x + 30, y, 26, i === LOG.length - 1 ? PAPER : '#aeaeae'); text(o, done ? '✓' : '›', x, y, 24, done ? GREEN : MUTED, 700); o.globalAlpha = 1 })
  // the site pops in a white pill, a shimmer running across it
  const su = seg(t, T.END + 4.0, T.END + 4.35), sy = yA + L + 70
  if (su > 0) { o.font = F(700, 30); const sw = o.measureText('cheatingkit.com').width + 90; pill(o, sw, 960, sy, 30, su, PAPER)
    if (su > 0.6) { text(o, 'cheatingkit.com', 960, sy + 1, 30, INK, 700, 'center')
      const sh = ((t - T.END - 4.4) * 0.8) % 1.4, gx = 960 - sw / 2 + sh * sw; if (t > T.END + 4.4) { const gr = o.createLinearGradient(gx - 50, 0, gx + 50, 0); gr.addColorStop(0, 'rgba(84,212,131,0)'); gr.addColorStop(0.5, 'rgba(84,212,131,0.55)'); gr.addColorStop(1, 'rgba(84,212,131,0)')
        o.save(); o.beginPath(); o.roundRect(960 - sw / 2, sy - 28, sw, 57, 0.01); o.clip(); o.fillStyle = gr; o.beginPath(); o.roundRect(960 - sw / 2, sy - 28, sw, 57, 0.01); o.fill(); o.restore() } } }
  o.setTransform(1, 0, 0, 1, 0, 0)
}
// which cuts get a square transition (0 = a hard cut): 1 squares on a diagonal, 2 snake (green head), 3 dither (green edge)
const TRD = 0.16, trType = (i) => (i === 0 || CUTS[i][8] && CUTS[i - 1][8] ? 0 : hash(i, 501) < 0.45 ? 0 : 1 + Math.floor(hash(i, 502) * 3))
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => v / 64)
function squaresIn(g, B, ty, p) { const edge = []; let head = null; g.save(); g.beginPath()
  if (ty === 1) { const SQ = 120; for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { const d = (x / 16) * 0.7 + (1 - y / 9) * 0.3, s2 = SQ * ease(clamp01((p * 1.8 - d * 0.8))); if (s2 > 0) g.roundRect(x * SQ + (SQ - s2) / 2, y * SQ + (SQ - s2) / 2, s2, s2, 0.01) } }
  else if (ty === 2) { const k = p * 144; for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { const o = y * 16 + (y % 2 ? 15 - x : x); if (o < Math.floor(k)) g.roundRect(x * 120, y * 120, 120, 120, 0.01); else if (o === Math.floor(k)) head = [x, y] } }
  else { const SQ = 24, cols = 80, rows = 45; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const th = BAYER[(y & 7) * 8 + (x & 7)] * 0.75 + (x / cols) * 0.25; if (th < p) { g.roundRect(x * SQ, y * SQ, SQ, SQ, 0.01); if (th > p - 0.04) edge.push([x, y]) } } }
  g.clip(); g.drawImage(B, 0, 0); g.restore(); g.fillStyle = GREEN; g.beginPath()
  if (head) g.roundRect(head[0] * 120, head[1] * 120, 120, 120, 0.01); edge.forEach(([x, y]) => g.roundRect(x * 24 + 6, y * 24 + 6, 12, 12, 0.01)); g.fill() }
// the shader's settings per frame: tears and the leak flare on the cuts, pixelize on some cuts, a one-frame inversion now and then
function shade(t) { const i = cutAt(t), lt = t - CUTS[i][0], f = fr30(t), busy = t < T.HERO || t >= T.FAST, near = i > 0 && lt < 0.12
  return { time: t, frame: f, tear: near ? 1 : busy && hash(f, 91) > 0.75 ? 0.6 : 0, inv: busy && hash(f, 89) > 0.95 ? 1 : 0, grain: 0.07, leak: 1, flare: i > 0 ? Math.max(0, 1 - lt / 0.3) : 0,
    pix: i > 0 && hash(i, 503) > 0.7 && lt < 0.14 ? Math.sin(Math.PI * (0.5 + lt / 0.28)) : 0 } }
// reveal.js drawWipe(), turned to run up the frame: a band of tiles sweeps from the bottom to the top; ahead of it (above)
// the end card coarsens into tiles, behind it (below) Matt resolves back to sharp; the hairlines and green cells ride the
// band, a bright hairline marks its front, and the last tiles clear into the sharp picture
function wipeUp(g, A, B, t) { const band = 380, front = H + band - (H + band * 2) * ease(seg(t, 0, T.WDUR)), rag = (x, y) => (hash(Math.floor(x / 60), Math.floor(y / 60)) - 0.5) * 1.4
  g.fillStyle = '#060606'; fr(g, 0, 0, W, H)
  g.save(); g.beginPath(); g.roundRect(0, Math.max(0, front), W, H, 0.01); g.clip(); tiles(g, B, (x, y) => (y - front) / band * 9 + rag(x, y) - 0.5, (1 - seg(t, 0.5 * T.WDUR, T.WDUR)) * 0.8, t, 1); g.restore()
  g.save(); g.beginPath(); g.roundRect(0, 0, W, Math.max(0, front), 0.01); g.clip(); tiles(g, A, (x, y) => (front - y) / band * 9 + rag(x, y) - 0.5, 0.8, t, 1); g.restore()
  const clear = ease(seg(t, 0.72 * T.WDUR, T.WDUR)); if (clear > 0) { g.globalAlpha = clear; g.drawImage(B.img, 0, 0, W, H); g.globalAlpha = 1 }
  if (front > 0 && front < H) { g.fillStyle = 'rgba(250,250,250,0.9)'; fr(g, 0, front - 1, W, 2) } }
// Part 2's first picture: the first frame of its first take (Matt on camera, takes.js p2_0), cover-fit, as tiles
function loadMatt() { const e = TK.p2_0, v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = '/@fs/C:/Users/0/Videos/launch/relate/claudeCode/' + PROXY(e[0])
  v.addEventListener('loadeddata', () => { v.currentTime = e[1] - tkPre('p2_0') }, { once: true })
  v.addEventListener('seeked', () => { const c = mk(), x = c.getContext('2d'), w = v.videoWidth, h = v.videoHeight, k = Math.max(W / w, H / h), fx = 0.5, fy = 0.45
    const sx = Math.max(0, Math.min(w * k - W, fx * w * k - W / 2)), sy = Math.max(0, Math.min(h * k - H, fy * h * k - H / 2)); x.drawImage(v, -sx, -sy, w * k, h * k)
    const P2 = pic(c); S.wB = { img: P2.img, L: P2.L.slice(0, 5) } }, { once: true }) }
export const TITLE_CUTS = CUTS.map((c) => [c[0], c[8]])
// the title's sounds, all Part 2's own (src/sfx.js recipes, rendered by synth.js), each on the event it belongs to:
// [time in the title, recipe, gain, pan]
export function titleSounds() { const L = [], add = (t, r, g = 1, pan = 0) => L.push([t, r, g, pan]), WP = ['squares', 'snake', 'dither']
  add(0, 'whoosh:0.45', 0.9); add(0.42, 'impact', 0.9)   // the whip in, and it landing
  CUTS.forEach((c, i) => { if (!i) return; const ty = trType(i), pix = hash(i, 503) > 0.7, pan = ((i * 37) % 9 - 4) / 6
    if (c[8] && !CUTS[i - 1][8] && c[0] === T.HERO) { add(c[0], 'impact', 1.2); add(c[0] + 0.02, 'land:good', 0.9); return }   // onto the hold
    if (ty) add(c[0], 'wipe:' + WP[ty - 1], 0.9, pan); else if (pix) add(c[0], 'wipe:pixelize', 0.9, pan); else add(c[0], 'impact', 0.75, pan) })
  // the glitch frames in the cut phases (a stutter on some of them)
  let last = -1; for (let f = 0; f < T.END * 30; f++) { const t = f / 30, busy = t < T.HERO || t >= T.FAST; if (busy && hash(f, 83) > 0.78 && t - last > 0.3) { add(t, 'glitch:0.15', 0.8, (hash(f, 84) - 0.5) * 1.2); last = t } }
  ANC.forEach((_, j) => add(0.25 + j * 0.08 + 0.3, 'pop', 0.5, (j / 5 - 0.5)))   // the trackers on the word
  add(T.INTRO + 0.15 + 'introducing'.length / 22, 'pop', 0.8); add(T.LOCK + 0.35, 'pop', 0.7); add(T.LOCK + 0.6, 'land:good', 0.8)
  add(T.CREDIT + 0.15 + 'by the creators of ListeningKit'.length / 22, 'pop', 0.8); add(T.SITE, 'glitch:0.3', 0.8)
  add(T.END - 0.8, 'riser:0.8', 1)   // the build into the end card
  // the end card
  const E = T.END; add(E, 'wipe:squares', 1); add(E + 0.15, 'impact', 1.1); add(E + 0.33, 'land:good', 0.9); add(E + 1.05, 'pop', 0.7); add(E + 1.3, 'land:good', 0.8)
  add(E + 0.9 + 0.15 + 'by the creators of ListeningKit'.length / 22, 'pop', 0.8); add(E + 1.3 + 0.35, 'pop', 0.7)
  for (let x = 0; x < '$ npx cheatingkit'.length / 30; x += 0.075) add(E + 1.6 + x, 'tick', 0.8)
  add(E + 2.3, 'whoosh:0.6', 0.5, 0)
  ;['reads your local history', 'indexes it on your machine', 'finds what matters by meaning', 'gives your agent the context'].forEach((s2, i) => { const t0 = E + 2.4 + i * 0.3; add(t0, 'tick', 0.6); add(t0 + s2.length / 42 + 0.15, 'land:neutral', 0.7, 0.3) })
  add(E + 4.0, 'pop', 1); add(E + 4.25, 'land:good', 1)
  add(T.PULL + 0.2, 'whoosh:1.2', 0.8)   // the pull-out
  add(T.WIPE, 'upwipe', 1); add(T.WIPE + 0.35, 'reveal', 0.9)   // the wipe up into Part 2: the speaker wipe and the talking-head reveal
  return L }
export function initTitle(comp, Stage) { if (!stage) { buildStage(comp, Stage); loadMatt() } }

// ---- Part 2's talking-head transitions for the merged timeline (player.js), drawn with the fast tiles above: one small
// readback a frame (p2Pic), tiles down to 15 px, details batched. A is the held frame before the cut, B the live take.
export const p2Pic = (c, prev) => fastPic(c, prev)
// reveal.js drawWipe(): a band of tiles sweeps left to right; ahead of it A coarsens, behind it B resolves back to sharp
export function p2Side(g, A, B, t, D = 1.5) { const band = 620, front = -band + (W + band * 2) * ease(seg(t, 0, D)), rag = (x, y) => (hash(Math.floor(x / 60), Math.floor(y / 60)) - 0.5) * 1.4
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#060606'; fr(g, 0, 0, W, H)
  g.save(); g.beginPath(); g.roundRect(0, 0, Math.max(0.01, front), H, 0.01); g.clip(); tiles(g, B, (x, y) => (front - x) / band * 9 + rag(x, y) - 0.5, (1 - seg(t, 0.5 * D, D)) * 0.8, t, 1); g.restore()
  g.save(); g.beginPath(); g.roundRect(Math.max(0, front), 0, W, H, 0.01); g.clip(); tiles(g, A, (x, y) => (x - front) / band * 9 + rag(x, y) - 0.5, 0.8, t, 1); g.restore()
  const clear = ease(seg(t, 0.72 * D, D)); if (clear > 0) { g.globalAlpha = clear; g.drawImage(B.img, 0, 0, W, H); g.globalAlpha = 1 }
  if (front > 0 && front < W) { g.fillStyle = 'rgba(250,250,250,0.9)'; fr(g, front - 1, 0, 2, H) } }
// reveal.js drawReveal(): A breaks up into tiles (edges first), all cells at MID, then B resolves face first, the camera
// punching in towards the middle and easing out onto the face
export function p2Reveal(g, A, B, t, face, D = 1.9) { const MID = 0.8, fx = face[0] * W, fy = face[1] * H, R = Math.hypot(W, H) * 0.62, rag = (x, y) => (hash(Math.floor(x / 60), Math.floor(y / 60)) - 0.5) * 0.9
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#060606'; fr(g, 0, 0, W, H)
  const z = 1 + 0.35 * Math.sin(Math.PI * seg(t, 0.15, 1.55)), k = ease(seg(t, MID - 0.2, MID + 0.2)), ox = W / 2 + (fx - W / 2) * k, oy = H / 2 + (fy - H / 2) * k
  g.setTransform(z, 0, 0, z, ox - ox * z, oy - oy * z); const lines = Math.max(0, 1 - Math.abs(t - MID) / 0.45)
  if (t < MID) { const u = ease(seg(t, 0.05, MID)); tiles(g, A, (x, y) => (1 - u) * 9 + 0.6 - Math.hypot(x - W / 2, (y - H / 2) * 1.15) / R * 3.5 * u + rag(x, y), lines, t, z) }
  else { const u = seg(t, MID, MID + 0.8); tiles(g, B, (x, y) => u * 10.5 - Math.hypot(x - fx, (y - fy) * 1.15) / R * 7 + rag(x, y), lines, t, z)
    const clear = ease(seg(t, MID + 0.75, D)); if (clear > 0) { g.globalAlpha = clear; g.drawImage(B.img, 0, 0, W, H); g.globalAlpha = 1 } }
  g.setTransform(1, 0, 0, 1, 0, 0) }
