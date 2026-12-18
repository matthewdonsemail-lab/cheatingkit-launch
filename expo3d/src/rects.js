// The rectangle scene (after GMUNK's TRON: Ares computer-vision reel, 0:19-0:24): the picture breaks up and the whole
// frame becomes a packed field of glowing rectangles, each one coloured by the picture underneath; they flicker, the
// colour drains and every rectangle turns into a dark cell of tiny data lines; then the glow sweeps back.
// The "picture" is the generic app window from flat.js (not any real company's UI). Site greens instead of the reel's red.
import { FlatShot } from './flat.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', MUTED = '#8c8c8c'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
// luma 0..1 to the glow ramp: ink, deep green, site green, near white
const RAMP = [[12, 12, 12], [16, 58, 34], [84, 212, 131], [222, 255, 232]]
const ramp = (v) => { v = Math.pow(clamp01(v), 1.5) * 3; const i = Math.min(2, Math.floor(v)), f = v - i, a = RAMP[i], b = RAMP[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f] }

export class RectShot extends FlatShot {
  constructor() {
    super(); this.dur = 10.6; this.appWindow()
    // the picture at 2 px resolution, as integral images of luma and luma squared, for the wireframe quadtree
    { const fw = 960, fh = 540, c2 = document.createElement('canvas'); c2.width = fw; c2.height = fh; const x2 = c2.getContext('2d'); x2.fillStyle = '#0c0c0c'; x2.fillRect(0, 0, fw, fh)
      x2.drawImage(this.app, -16, -24, 992, 592); const d2 = x2.getImageData(0, 0, fw, fh).data, A = new Float64Array((fw + 1) * (fh + 1)), B = new Float64Array((fw + 1) * (fh + 1))
      for (let y = 1; y <= fh; y++) for (let x = 1; x <= fw; x++) { const k = ((y - 1) * fw + x - 1) * 4, L = (d2[k] * 0.3 + d2[k + 1] * 0.6 + d2[k + 2] * 0.1) / 255, o = y * (fw + 1) + x
        A[o] = L + A[o - 1] + A[o - fw - 1] - A[o - fw - 2]; B[o] = L * L + B[o - 1] + B[o - fw - 1] - B[o - fw - 2] }
      this.fine = { A, B, fw, fh } }
    // the picture's luma on a 240x135 grid, the app window scaled to cover the frame
    const c = document.createElement('canvas'); c.width = 240; c.height = 135; const x = c.getContext('2d'); x.fillStyle = '#0c0c0c'; x.fillRect(0, 0, 240, 135)
    x.drawImage(this.app, -4, -6, 248, 148); const d = x.getImageData(0, 0, 240, 135).data; this.lum = new Float32Array(240 * 135)
    for (let i = 0; i < this.lum.length; i++) this.lum[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1) / 255
    // pack the frame with rectangles: random binary splits, smaller where the picture has detail
    this.rects = []; const split = (rx, ry, rw, rh, depth) => {
      const st = this.stat(rx, ry, rw, rh), min = 8 + hash(rx, ry) * 10, k = hash(rx * 3 + depth, ry * 7)
      if ((rw > min * 2 || rh > min * 2) && (depth < 3 || st[1] > 0.004 || k < 0.55) && rw * rh > 180) {
        if (rw > rh * (0.8 + k * 0.6)) { const s = Math.round(rw * (0.3 + 0.4 * hash(ry, rx + depth))); split(rx, ry, s, rh, depth + 1); split(rx + s, ry, rw - s, rh, depth + 1) }
        else { const s = Math.round(rh * (0.3 + 0.4 * hash(rx + depth, ry))); split(rx, ry, rw, s, depth + 1); split(rx, ry + s, rw, rh - s, depth + 1) } }
      else this.rects.push({ x: rx, y: ry, w: rw, h: rh, l: st[0], id: this.rects.length }) }
    for (let gy = 0; gy < H; gy += 180) for (let gx = 0; gx < W; gx += 160) split(gx, gy, 160, 180, 0)
  }
  stat(rx, ry, rw, rh) { let s = 0, s2 = 0, n = 0; for (let y = Math.floor(ry / 8); y < Math.min(135, Math.ceil((ry + rh) / 8)); y++) for (let x = Math.floor(rx / 8); x < Math.min(240, Math.ceil((rx + rw) / 8)); x++) { const v = this.lum[y * 240 + x]; s += v; s2 += v * v; n++ }
    n = Math.max(1, n); return [s / n, Math.max(0, s2 / n - (s / n) * (s / n))] }
  // spread of the picture's luma inside a block (frame px)
  spread(x, y, s) { const { A, B, fw, fh } = this.fine, X0 = Math.max(0, x >> 1), Y0 = Math.max(0, y >> 1), X1 = Math.min(fw, (x + s) >> 1), Y1 = Math.min(fh, (y + s) >> 1), n = (X1 - X0) * (Y1 - Y0)
    if (n <= 0) return 0; const S = (M) => M[Y1 * (fw + 1) + X1] - M[Y0 * (fw + 1) + X1] - M[Y1 * (fw + 1) + X0] + M[Y0 * (fw + 1) + X0], m = S(A) / n; return Math.max(0, S(B) / n - m * m) }
  // the wireframe quadtree (the reel at 0:44): thin lines only; blocks split where the picture has detail, so its edges
  // become dense bands of tiny squares; big empty blocks, a few crossed out. minS shrinks over time: it builds coarse to fine
  wire(g, minS, alpha, t) { const lines = [], xs = [], tiny = []
    const q = (x, y, s) => { if (x >= W || y >= H) return; const v = this.spread(x, y, s); if (s > minS && (v > 0.0009 * (s > 60 ? 0.3 : 1) || s > 240)) { const h = s / 2; q(x, y, h); q(x + h, y, h); q(x, y + h, h); q(x + h, y + h, h) }
      else { lines.push([x, y, s]); if (s <= 4 && v > 0.004) tiny.push([x, y, s]); if (s >= 8 && s <= 120 && hash(x * 3 + s + Math.floor(t * 6) * 0, y) < 0.07 && hash(x + Math.floor(t * 5 + hash(x, y) * 3), y + s) < 0.5) xs.push([x, y, s]) } }
    for (let y = 0; y < H; y += 480) for (let x = 0; x < W; x += 480) q(x, y, 480)
    g.globalAlpha = alpha; g.lineWidth = 1; g.strokeStyle = 'rgba(190,190,190,0.55)'; g.beginPath(); for (const [x, y, s] of lines) g.rect(x + 0.5, y + 0.5, s, s); g.stroke()
    g.fillStyle = 'rgba(205,205,205,0.75)'; for (const [x, y, s] of tiny) g.fillRect(x + 1, y + 1, s - 1, s - 1)
    g.fillStyle = 'rgba(84,212,131,0.9)'; for (const [x, y, s] of xs) g.fillRect(x + 1, y + 1, s - 1, s - 1); g.globalAlpha = 1 }
  update(t) {
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, W, H)
    this.sfxOnce('rx1', t > 0.7, (S) => { S.glitch(0.4, 1); S.whoosh(0.5) }); this.sfxOnce('rx2', t > 2.9, (S) => S.glitch(0.6, 0.7)); this.sfxOnce('rx3', t > 3.6, (S) => S.impact(0.5)); this.sfxOnce('rx4', t > 6.0, (S) => { S.whoosh(0.8, 0.8, -0.8, 0.7); S.riser(0.6) })
    if (window.__sfxLive && window.__sfx && Math.floor(t * 8) !== this._rq && t > 0.8) { this._rq = Math.floor(t * 8); if (Math.random() < 0.5) window.__sfx.pop(0.35, Math.random() - 0.5) }   // the field of rectangles flickering
    // camera: the measured drift (slow push, steady drift, a punch at the start)
    const z = 1 + 0.05 * (1 - Math.exp(-t / 0.25)) + 0.012 * t, dx = Math.sin(t * 0.37) * 8 - 18 * t, dy = -10 * t + Math.sin(t * 0.29) * 5
    g.setTransform(z, 0, 0, z, W / 2 * (1 - z) + dx + 60, H / 2 * (1 - z) + dy + 40)
    // 0-1.7 s: the picture sits in the frame, then breaks into rectangles that pop in from the middle out
    const pic = 1 - seg(t, 0.8, 1.5); if (pic > 0) { g.globalAlpha = pic; g.drawImage(this.app, -4 * 8, -6 * 8, 248 * 8, 148 * 8); g.globalAlpha = 1 }
    // 0.7-3.3 s: the wireframe quadtree builds over it, coarse to fine, then hands over to the glow cells
    if (t > 0.7 && t < 3.6) this.wire(g, Math.max(4, Math.round(240 / Math.pow(2, seg(t, 0.7, 2.2) * 6))), ex(seg(t, 0.7, 1.0)) * (1 - seg(t, 2.9, 3.6)), t)
    const drain = (r) => { const o = 0.6 * hash(r.id, 3) + 0.4 * (r.y / H); return ease(seg(t, 6.0 + o * 1.4, 6.5 + o * 1.4)) * (1 - ease(seg(t, 8.2 + (1 - o) * 1.2, 8.7 + (1 - o) * 1.2))) }
    for (const r of this.rects) {
      const dc = Math.hypot(r.x + r.w / 2 - 960, r.y + r.h / 2 - 540) / 1100, t0 = 2.5 + dc * 0.8 + hash(r.id, 1) * 0.35, pu = seg(t, t0, t0 + 0.3); if (pu <= 0) continue
      const sc = back(pu, 2.4), cx = r.x + r.w / 2, cy = r.y + r.h / 2, w = r.w * sc, h = r.h * sc, x = cx - w / 2, y = cy - h / 2
      const fl = hash(r.id, 9) < 0.18 ? 0.55 + 0.9 * hash(r.id, Math.floor(t * 12)) : 1, breath = 0.85 + 0.15 * Math.sin(t * 1.7 + r.x * 0.004 - r.y * 0.003)
      const wave = 0.22 * Math.max(0, Math.sin((r.x + r.y * 0.6) * 0.004 - t * 1.6)), v = Math.min(1, (0.01 + r.l * 1.7 + 0.1 * hash(r.id, 5) + wave) * fl * breath), [cr, cg, cb] = ramp(v), dr = drain(r)
      // glow cell, blending to a dark data cell as it drains
      const mix = (a, b) => Math.round(a + (b - a) * dr), fill = `rgb(${mix(cr, 17)},${mix(cg, 19)},${mix(cb, 18)})`
      g.fillStyle = fill; g.fillRect(x, y, w, h)
      if (w > 9 && h > 9 && dr < 0.9) { const [hr, hg, hb] = ramp(Math.min(1, v + 0.18)); g.fillStyle = `rgba(${hr | 0},${hg | 0},${hb | 0},${0.55 * (1 - dr)})`; g.fillRect(x + 2, y + 2, w - 4, Math.max(1, h * 0.35)) }
      g.strokeStyle = dr > 0.5 ? 'rgba(60,60,60,0.9)' : 'rgba(6,6,6,0.85)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
      // the data lines inside a drained cell
      if (dr > 0.35 && w > 12 && h > 8) { const n = Math.floor((h - 6) / 5), al = (dr - 0.35) / 0.65
        for (let k = 0; k < n; k++) { const lw = (w - 8) * (0.25 + 0.7 * hash(r.id * 13 + k, Math.floor(t * 3 + r.id) % 5)); g.fillStyle = hash(r.id, k) > 0.93 ? `rgba(84,212,131,${al})` : `rgba(200,200,200,${0.55 * al})`; g.fillRect(x + 4, y + 4 + k * 5, lw, 1.5) } }
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    // HUD: ruler with moving ticks down the right edge, the cell count, the readout
    const rx = 1830; g.fillStyle = GREEN; g.fillRect(rx, 150, 2, 780 * ex(seg(t, 0.2, 0.8)))
    for (let k = 0; k < 46; k++) { const y = 150 + ((k * 17 + t * 60) % 780); g.fillStyle = k % 5 ? '#4a4a4a' : '#aeaeae'; g.fillRect(rx - 14, y, k % 5 ? 6 : 12, 1.5) }
    const shown = this.rects.filter((r) => t > 2.5 + Math.hypot(r.x + r.w / 2 - 960, r.y + r.h / 2 - 540) / 1100 * 0.8 + hash(r.id, 1) * 0.35).length
    g.fillStyle = 'rgba(12,12,12,0.8)'; g.fillRect(rx - 330, 112, 300, 86)
    this.text(t < 2.5 ? 'quadtree' : t < 6.0 ? 'de-resolution' : t < 8.2 ? 'cells, data only' : 'de-resolution', rx - 44, 134, 16, t < 6.0 || t > 8.2 ? GREEN : MUTED, 400, 'right')
    this.text(String(shown).padStart(4, '0'), rx - 96, 172, 44, PAPER, 700, 'right'); this.text(String(Math.floor(t * 30) % 30).padStart(2, '0'), rx - 44, 178, 18, GREEN, 700, 'right')
    this.labelBox('app 07 / 54 · name held back', 120, 980, 26, 3.6, t, 'left', 400)
    this.tex.needsUpdate = true
    return { focus: 10, range: 1e6, bokeh: 0, flare: 0, cutAge: t, cutIndex: 0, invert: 0, tear: 0, final: false, expo: 0, block: clamp01((t - (this.dur - 0.8)) / 0.7) }
  }
}
