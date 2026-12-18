// The talking-head transition, after TRON: Ares (reference/yt_ZCurZKMSwyU) and built the way shot 11 does it (src/rects.js):
// a full A -> B transition, not just a reveal. The outgoing shot de-resolves into bevelled tiles of its own colour (its edges
// coarsen first, its middle last), it becomes the wireframe quadtree cells of 0:44-0:45 with whole cells lit green while
// the bloom and green tint peak, then the talking head resolves in face first and spreads outward (0:18, 0:24-0:27), the
// glow and tint coming off as the picture lands clean.
//   lt.html?ui=reveal&who=matt | mandeep [&from=<still in /preview>]  (stills for now; a <video> works the same way)
import { PROFILES } from './profiler.js'
const W = 1920, H = 1080
const clamp01 = (u) => Math.max(0, Math.min(1, u)), seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
export const RDUR = 1.9
const MID = 0.8   // the moment it is all cells
// the glow, green tint and exposure flash the 3D shots carry on their cuts, peaking at the midpoint of the transition
export function revealFx(t) { const b = Math.max(0, 1 - Math.abs(t - MID) / 0.75); return { bloom: 1.7 * b * b, tint: 0.85 * Math.pow(Math.max(0, 1 - Math.abs(t - MID) / 0.85), 1.2), expo: 0.8 * Math.pow(Math.max(0, 1 - Math.abs(t - MID) / 0.3), 3) } }

const pics = {}
// a picture and its average colour at each cell size, read once
function loadPic(name) { if (pics[name]) return Promise.resolve(); return new Promise((res) => { const i = new Image(); i.onload = () => { const L = []
  for (const s of [240, 120, 60, 30, 15, 8]) { const c = document.createElement('canvas'); c.width = Math.ceil(W / s); c.height = Math.ceil(H / s); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, c.width, c.height); L.push({ s, w: c.width, d: g.getImageData(0, 0, c.width, c.height).data }) }
  pics[name] = { img: i, L }; res() }; i.onerror = res; i.src = `/preview/${name}.jpg` }) }
// a live picture (a canvas, e.g. the last frame of the shot before) as a reveal source, built the same way as a still
export function setPic(name, src) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src, 0, 0, W, H); c.naturalWidth = W; c.naturalHeight = H; const L = []
  for (const s of [240, 120, 60, 30, 15, 8]) { const k = document.createElement('canvas'); k.width = Math.ceil(W / s); k.height = Math.ceil(H / s); const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, k.width, k.height); L.push({ s, w: k.width, d: g.getImageData(0, 0, k.width, k.height).data }) }
  pics[name] = { img: c, L } }
export function loadReveal(who, from) { return Promise.all([loadPic(who), loadPic(from)]) }

// one picture as a quadtree of bevelled tiles: depthAt(x, y) says how fine it may be there (6.4+ = the real picture);
// lines = how strong the wireframe hairlines and green cells are
function tiles(g, pic, depthAt, lines, t, z) { const { img, L } = pic
  const sharp = L.length + 0.4, sx = img.naturalWidth / W, sy = img.naturalHeight / H
  const leaf = (x, y, s, k) => { const want = depthAt(x + s / 2, y + s / 2)
    // a block that is sharp all over (centre and corners) is drawn in one copy instead of split to its smallest squares
    if (want > sharp && depthAt(x, y) > sharp && depthAt(x + s, y) > sharp && depthAt(x, y + s) > sharp && depthAt(x + s, y + s) > sharp) { g.drawImage(img, x * sx, y * sy, s * sx, s * sy, x, y, s, s); return }
    if (k < L.length - 1 && want > k + 1) { const h = s / 2; leaf(x, y, h, k + 1); leaf(x + h, y, h, k + 1); leaf(x, y + h, h, k + 1); leaf(x + h, y + h, h, k + 1); return }
    if (want > L.length + 0.4) { g.drawImage(img, x / W * img.naturalWidth, y / H * img.naturalHeight, s / W * img.naturalWidth, s / H * img.naturalHeight, x, y, s, s); return }
    const fill = clamp01(want - k + 1.2)
    if (fill > 0) { const lv = L[k], i = (Math.min(lv.w - 1, Math.floor(x / lv.s)) + Math.floor(y / lv.s) * lv.w) * 4, gap = Math.max(1, s * 0.06), bv = Math.max(1, s * 0.08); g.globalAlpha = Math.min(1, fill * 1.5)
      g.fillStyle = `rgb(${lv.d[i]},${lv.d[i + 1]},${lv.d[i + 2]})`; g.fillRect(x + gap, y + gap, s - gap * 2, s - gap * 2)
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + gap, y + gap, s - gap * 2, bv); g.fillRect(x + gap, y + gap, bv, s - gap * 2)
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + gap, y + s - gap - bv, s - gap * 2, bv); g.fillRect(x + s - gap - bv, y + gap, bv, s - gap * 2); g.globalAlpha = 1 }
    if (lines > 0) { g.strokeStyle = `rgba(250,250,250,${0.55 * lines})`; g.lineWidth = 1 / z; g.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1)
      if (hash(x * 1.3, y * 0.7 + k + Math.floor(t * 8)) < 0.05 && fill < 0.5) { g.fillStyle = `rgba(84,212,131,${0.8 * lines})`; g.fillRect(x + 2, y + 2, s - 4, s - 4) } } }
  for (let y = 0; y < H; y += 240) for (let x = 0; x < W; x += 240) leaf(x, y, 240, 0) }

export function drawReveal(g, who, t, from) { const P = PROFILES[who], A = pics[from], B = pics[who]; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#060606'; g.fillRect(0, 0, W, H); if (!A || !B) return
  const fx = P.face[0] * W, fy = P.face[1] * H, R = Math.hypot(W, H) * 0.62, rag = (x, y) => (hash(Math.floor(x / 60), Math.floor(y / 60)) - 0.5) * 0.9
  // the camera punches in towards the middle as it breaks up and eases back out as the new picture lands
  const z = 1 + 0.35 * Math.sin(Math.PI * seg(t, 0.15, 1.55)), k = ease(seg(t, MID - 0.2, MID + 0.2)), ox = W / 2 + (fx - W / 2) * k, oy = H / 2 + (fy - H / 2) * k   // centred while the old shot breaks up, onto the face as the talking head lands
  g.setTransform(z, 0, 0, z, ox - ox * z, oy - oy * z)
  const lines = Math.max(0, 1 - Math.abs(t - MID) / 0.45)
  if (t < MID) { // out: the outgoing shot coarsens, its edges first, its middle last
    const u = ease(seg(t, 0.05, MID)); tiles(g, A, (x, y) => (1 - u) * 9 + 0.6 - Math.hypot(x - W / 2, (y - H / 2) * 1.15) / R * 3.5 * u + rag(x, y), lines, t, z)
  } else { // in: the talking head resolves face first, the edges last, then the last edge tiles clear
    const u = seg(t, MID, MID + 0.8); tiles(g, B, (x, y) => u * 10.5 - Math.hypot(x - fx, (y - fy) * 1.15) / R * 7 + rag(x, y), lines, t, z)
    const clear = ease(seg(t, MID + 0.75, RDUR)); if (clear > 0) { g.globalAlpha = clear; g.drawImage(B.img, 0, 0, W, H); g.globalAlpha = 1 } }
  g.setTransform(1, 0, 0, 1, 0, 0) }

// the wipe between two talking heads: a band of tiles sweeps across the frame left to right; ahead of it the outgoing
// picture coarsens into tiles, behind it the incoming one resolves back to sharp; the hairlines and green cells ride the
// band, and the bloom, tint and flash peak as it crosses the middle
export const WDUR = 1.5
export function wipeFx(t) { const b = Math.max(0, 1 - Math.abs(t - WDUR / 2) / 0.7); return { bloom: 1.5 * b * b, tint: 0.75 * b, expo: 0.6 * Math.pow(Math.max(0, 1 - Math.abs(t - WDUR / 2) / 0.25), 3) } }
export function drawWipe(g, from, to, t) { const A = pics[from], B = pics[to]; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#060606'; g.fillRect(0, 0, W, H); if (!A || !B) return
  const band = 620, front = -band + (W + band * 2) * ease(seg(t, 0, WDUR)), rag = (x, y) => (hash(Math.floor(x / 60), Math.floor(y / 60)) - 0.5) * 1.4
  const lines = (x) => Math.max(0, 1 - Math.abs(x - front) / band)
  // incoming, behind the front (left of it): sharp far behind, coarse right at the front
  g.save(); g.beginPath(); g.rect(0, 0, Math.max(0, front), H); g.clip()
  tiles(g, B, (x, y) => (front - x) / band * 9 + rag(x, y) - 0.5, (1 - seg(t, 0.5 * WDUR, WDUR)) * 0.8, t, 1); g.restore()
  // outgoing, ahead of the front: sharp far ahead, coarsening as the front reaches it
  g.save(); g.beginPath(); g.rect(Math.max(0, front), 0, W, H); g.clip()
  tiles(g, A, (x, y) => (x - front) / band * 9 + rag(x, y) - 0.5, 0.8, t, 1); g.restore()
  // the end: the last tiles and the hairlines clear into the sharp picture, so it never holds on the grid
  const clear = ease(seg(t, 0.72 * WDUR, WDUR)); if (clear > 0) { g.globalAlpha = clear; g.drawImage(B.img, 0, 0, W, H); g.globalAlpha = 1 }
  // the front itself: a bright hairline
  g.fillStyle = 'rgba(250,250,250,0.9)'; g.fillRect(front - 1, 0, 2, H) }
