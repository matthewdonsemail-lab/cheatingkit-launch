// Flat 2D motion graphics (after reference/unkey/hero.webm, stepped at 0.5 s): front-on, centred, crisp mono type,
// typed labels, dot-matrix grids, flow pills, token mosaics, a list with an arrow, a network map; hard cuts with a
// scramble. Every element moves: things grow open, slide in, pulse, ping, stream, glide and nudge; nothing just appears.
// Drawn each frame on a 1920x1080 canvas (a pure function of t) and shown through the same post chain.
// The background is a lifted dark grey (never pure black) so the grain reads everywhere, as in the reference.
// The demonstration beat, facts from CyberKit data/cyberkit.db (2026-12-17): 54 apps analysed, secrets in 20 of them,
// 238 in total. No company names, keys, paths or methods: every "held back" row is just that.
import * as THREE from 'three/webgpu'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', STEEL = '#484848', BG = '#121212'
const SECRETS = [54, 38, 32, 27, 19, 19, 10, 8, 8, 6, 4, 2, 2, 2, 2, 1, 1, 1, 1, 1]
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
const BAYER8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((n) => (n + 0.5) / 64)
const SCR = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/\\[]{}'
const typed = (s, t, t0, cps = 26) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - t0) * cps))))
const scramble = (s, p, seed, f) => s.split('').map((ch, i) => (ch === ' ' || i / s.length < p ? ch : SCR[Math.floor(hash(i + seed, f) * SCR.length)])).join('')
export const CUTS = [0, 3.2, 6.6, 10.6, 13.4, 16.8, 19.8, 23.4]

export class FlatShot {
  constructor() {
    this.dur = 23.4
    this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = H; this.g = this.cv.getContext('2d')
    this.cA = this.mk(); this.cB = this.mk(); this.small = document.createElement('canvas')
    this.lo = document.createElement('canvas'); this.lo.width = 240; this.lo.height = 135; this.lg = this.lo.getContext('2d'); this.img = this.lg.createImageData(240, 135)
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.minFilter = THREE.LinearFilter
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(BG)
    this.camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 100); this.camera.position.z = 10
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: this.tex })))
    // official fund logos (reference/fundlogos), drawn single-colour; no per-fund figures anywhere
    this.funds = [['yc.svg', 'Y Combinator', 1], ['transpose.svg', 'Transpose Platform', 1], ['finc.png', 'Founders, Inc.', 1], ['fundersclub.svg', 'FundersClub', 1], ['collab.svg', 'Collab+Currency', 1], ['hummingbird.svg', 'Hummingbird', 1]]
    this.ready = Promise.all(this.funds.map((f, i) => new Promise((res) => { const im = new Image(); im.onload = () => { this.funds[i].push(this.tint(im, f[0] !== 'yc.svg')); res() }; im.onerror = res; im.src = '/logos/' + f[0] })))
    const order = Array.from({ length: 54 }, (_, i) => i).sort((a, b) => hash(a, 77) - hash(b, 77)); this.find = order.slice(0, 20)
  }
  mk() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c }
  tint(im, white) { const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height)
    if (white) { x.globalCompositeOperation = 'source-in'; x.fillStyle = PAPER; x.fillRect(0, 0, c.width, c.height) } return c }
  // ---- drawing helpers --------------------------------------------------------------------------------------
  font(px, w = 400) { this.g.font = `${w} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif` }
  tw(s, px, w = 400) { this.font(px, w); return this.g.measureText(s).width }
  // text on screen is never grey (it's barely legible): any mid grey is drawn white; black stays black (on white slabs)
  text(s, x, y, px, col, w = 400, align = 'left', alpha = 1) { if (window.__sfxLive && window.__sfx && s) { const tm = this._tx || (this._tx = new Map()), tk = Math.round(x) + '|' + Math.round(y) + '|' + px, pv = tm.get(tk); if (pv !== undefined && s.length > pv.length && s.startsWith(pv)) window.__sfx.tick(); tm.set(tk, s) }   // typed text ticks as it grows
    const m = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(col || ''); if (m) { const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1], r = parseInt(h.slice(0, 2), 16), gg = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); if (Math.abs(r - gg) < 12 && Math.abs(gg - b) < 12 && r > 0x30 && r < 0xe8) col = '#fafafa' }
    const g = this.g; this.font(px, w); g.globalAlpha = alpha; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.globalAlpha = 1 }
  caret(x, y, px, t, col = GREEN) { if (Math.floor(t * 4) % 2) return; this.g.fillStyle = col; this.g.fillRect(x + 3, y - px * 0.5, px * 0.55, px) }
  // sound on an element's own animation: fires once when `on` first turns true (only from the shot on screen)
  sfxCount(key, n) { if (!window.__sfxLive || !window.__sfx) return; const m = this._sc || (this._sc = new Map()), pv = m.get(key); if (pv !== undefined && pv !== n) window.__sfx.tick(0.8); m.set(key, n) }
  sfxOnce(key, on, fn) { if (!window.__sfxLive || !window.__sfx) return; const m = this._sx || (this._sx = new Set()); if (on && !m.has(key)) { m.add(key); fn(window.__sfx) } else if (!on) m.delete(key) }
  // a pill that grows open from its centre (u 0..1), then shows its text
  pill(s, x, y, px, u, bg, fg, w = 400) { this.sfxOnce('pill|' + s + '|' + Math.round(x) + '|' + Math.round(y), u > 0, (S) => S.pop(1, (x - 960) / 1400)); const g = this.g, full = this.tw(s, px, w) + px * 1.6, pw = Math.max(px * 1.9, full * ex(u)), h = px * 1.9
    if (u <= 0) return 0; g.fillStyle = bg; g.beginPath(); g.roundRect(x - pw / 2, y - h / 2, pw, h, h / 2); g.fill(); if (bg !== PAPER) { g.strokeStyle = STEEL; g.lineWidth = 1.5; g.stroke() }
    if (u > 0.5) this.text(s, x, y + 1, px, fg, w, 'center', seg(u, 0.5, 0.8)); return pw }
  ring(x, y, r, col, a, lw = 1.5) { const g = this.g; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1 }
  brackets(x, y, w, h, L, u, col = PAPER) { this.sfxOnce('br|' + Math.round((x + w / 2) / 20) + '|' + Math.round((y + h / 2) / 20), u >= 1, (S) => S.pop(0.7, (x + w / 2 - 960) / 1400)); const g = this.g, l = L * ex(u); if (u <= 0) return; g.strokeStyle = col; g.lineWidth = 2
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const cx = x + sx * w, cy = y + sy * h, dx = sx ? -1 : 1, dy = sy ? -1 : 1; g.beginPath(); g.moveTo(cx + dx * l, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * l); g.stroke() } }
  // the backdrop: lifted grey, faint drifting dot field, soft vignette (never pure black)
  backdrop(t, dots = true) { const g = this.g; g.fillStyle = BG; g.fillRect(-700, -700, W + 1400, H + 1400)
    const v = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1200); v.addColorStop(0, 'rgba(255,255,255,0.035)'); v.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = v; g.fillRect(-700, -700, W + 1400, H + 1400)
    if (dots) { g.fillStyle = '#242424'; const off = (t * 9) % 37; for (let y = -37 * 12; y < H + 37 * 12; y += 37) for (let x = -37 * 14; x < W + 37 * 14; x += 37) g.fillRect(x + off - 1.5, y - 1.5, 3, 3) } }
  // grainy blocky blobs, drifting (the reference's noise shapes)
  blobs(t, accent) {
    const d = this.img.data
    for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) {
      const bx = Math.floor(x / 6) * 6, by = Math.floor(y / 6) * 6
      const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6
      const soft = Math.sin(x * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8
      const k = (y * 240 + x) * 4, grain = hash(x + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3), inside = n > 0.35
      const lum = inside ? 36 + Math.max(0, soft) * 14 + grain * 22 : 18 + grain * 6; d[k] = d[k + 1] = d[k + 2] = lum; d[k + 3] = 255 }
    this.lg.putImageData(this.img, 0, 0); const g = this.g; g.imageSmoothingEnabled = false; g.drawImage(this.lo, -500, -300, W + 1000, H + 600); g.imageSmoothingEnabled = true
    if (accent) for (let i = 0; i < 6; i++) { const f = Math.floor(t * 1.5 + i * 0.7), life = (t * 1.5 + i * 0.7) % 1; if (hash(i, f) < 0.35) continue
      const s = (10 + hash(i, 3) * 22) * back(life * 4, 3) * (life > 0.85 ? 0 : 1), x = hash(i, f + 1) * W + Math.sin(t + i) * 20, y = hash(i + 9, f) * H; g.fillStyle = GREEN; g.fillRect(x - s / 2, y - s / 2, s, s) }
  }
  // ---- sections -----------------------------------------------------------------------------------------------
  flow(t) {
    this.blobs(t, true); const cx = 960, y0 = 260, g = this.g
    const pu = seg(t, 0.15, 0.6), cmd = '$ ck scan ./installers', ct = typed(cmd, t, 0.45, 34)
    const pw = this.pill(' '.repeat(cmd.length), cx, y0, 30, pu, '#161616', PAPER); if (pu > 0.5) { this.text(ct, cx - pw / 2 + 24, y0 + 1, 30, PAPER); if (ct.length < cmd.length) this.caret(cx - pw / 2 + 24 + this.tw(ct, 30), y0, 30, t) }
    // the line draws down with a packet at its head, then packets keep streaming down it
    const L = 400 * ease(seg(t, 1.05, 1.7)), yA = y0 + 30; g.strokeStyle = STEEL; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, yA); g.lineTo(cx, yA + L); g.stroke()
    if (L > 2) { g.fillStyle = PAPER; g.fillRect(cx - 4, yA + L - 4, 8, 8); for (let k = 0; k < 4; k++) { const p = ((t * 0.9 + k / 4) % 1), yy = yA + p * L; if (t > 1.7) { g.fillStyle = k % 2 ? GREEN : PAPER; g.fillRect(cx - 3, yy - 3, 6, 6) } } }
    // log lines slide in, tick when done
    const log = ['54 apps queued', 'static analysis only', 'nothing executed', 'matching known CVEs', 'looking for exposed secrets']
    log.forEach((s, i) => { const t0 = 1.15 + i * 0.26, a = seg(t, t0, t0 + 0.3), x = cx + 34 - 18 * (1 - ex(a)), y = yA + 44 + i * 36
      if (a <= 0) return; const done = t > t0 + s.length / 42 + 0.15; this.text(typed(s, t, t0, 42), x + 26, y, 24, i === log.length - 1 ? PAPER : SOFT, 400, 'left', ex(a))
      this.text(done ? '✓' : '›', x, y, 22, done ? GREEN : MUTED, 700, 'left', ex(a)) })
    // the result pill pops in, label with animated dots, a shimmer runs across it
    const su = seg(t, 2.25, 2.6), sy = yA + 400 + 50
    if (t > 2.1) this.text(typed('scan', t, 2.1, 20), cx, sy - 48, 22, MUTED, 400, 'center')
    if (su > 0) { const s = back(su, 2.6), pw2 = 280 * s, h = 58 * s; g.fillStyle = PAPER; g.beginPath(); g.roundRect(cx - pw2 / 2, sy - h / 2, pw2, h, h / 2); g.fill()
      const sh = ((t - 2.6) * 0.8) % 1.4, gx = cx - pw2 / 2 + sh * pw2; if (t > 2.6) { const gr = g.createLinearGradient(gx - 40, 0, gx + 40, 0); gr.addColorStop(0, 'rgba(84,212,131,0)'); gr.addColorStop(0.5, 'rgba(84,212,131,0.55)'); gr.addColorStop(1, 'rgba(84,212,131,0)'); g.save(); g.beginPath(); g.roundRect(cx - pw2 / 2, sy - h / 2, pw2, h, h / 2); g.clip(); g.fillStyle = gr; g.fillRect(gx - 40, sy - h, 80, h * 2); g.restore() }
      if (su > 0.6) { const dots = '.'.repeat(Math.floor(t * 4) % 4); this.text('Scanning' + dots, cx - 70, sy + 1, 28, '#0c0c0c', 700, 'left') } }
  }
  grid(t) {
    this.backdrop(t); const g = this.g, a = t - CUTS[1], cols = 9, rows = 6, gap = 96, ox = 960 - (cols - 1) * gap / 2, oy = 560 - (rows - 1) * gap / 2
    this.brackets(ox - 70, oy - 70, (cols - 1) * gap + 140, (rows - 1) * gap + 140, 40, seg(a, 0.1, 0.6))
    if (a > 0.3) { this.text(typed('54 apps', t, CUTS[1] + 0.3, 20), ox - 70, oy - 100, 26, SOFT); this.caret(ox - 70 + this.tw(typed('54 apps', t, CUTS[1] + 0.3, 20), 26), oy - 100, 26, t) }
    const scanX = ox - 90 + (cols * gap + 180) * ease(seg(a, 0.7, 2.6))
    if (a > 0.7 && a < 2.7) { const gr = g.createLinearGradient(scanX - 140, 0, scanX, 0); gr.addColorStop(0, 'rgba(84,212,131,0)'); gr.addColorStop(1, 'rgba(84,212,131,0.16)'); g.fillStyle = gr; g.fillRect(scanX - 140, oy - 60, 140, rows * gap + 30); g.fillStyle = GREEN; g.fillRect(scanX - 1, oy - 60, 2.5, rows * gap + 30) }
    const lit = []
    for (let i = 0; i < 54; i++) { const c = i % 9, r = Math.floor(i / 9), x = ox + c * gap, y = oy + r * gap, isF = this.find.includes(i), d = Math.hypot(c - 4, r - 2.5) / 5
      const pop = back(seg(a, d * 0.5, d * 0.5 + 0.35), 2.5); if (pop <= 0) continue
      const passed = x < scanX, near = Math.abs(x - scanX) < 30 ? 1.6 : 1, pulse = passed && isF ? 1 + 0.18 * Math.sin(t * 6 + i) : 1
      const s = (passed && isF ? 20 : 12) * pop * near * pulse; g.fillStyle = passed ? (isF ? GREEN : '#5a5a5a') : PAPER; g.fillRect(x - s / 2, y - s / 2, s, s)
      this.sfxOnce('gl|' + i, passed && isF, (S) => S.land('good', (x - 960) / 1400)); if (passed && isF) { lit.push([x, y, i]); const ph = ((t * 1.2 + hash(i, 4)) % 1); this.ring(x, y, 12 + ph * 46, GREEN, (1 - ph) * 0.6) } }
    // lines grow out of lit nodes, particles run along them
    lit.forEach(([x, y, i]) => { for (let j = 0; j < 4; j++) { const ang = hash(i, j) * Math.PI * 2, len = (70 + hash(j, i) * 110) * ex(seg(t, 0, 1) * 0 + 1), dx = Math.cos(ang), dy = Math.sin(ang)
      g.strokeStyle = 'rgba(250,250,250,0.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * len, y + dy * len); g.stroke()
      const p = (t * 0.8 + hash(i, j + 5)) % 1; g.fillStyle = PAPER; g.fillRect(x + dx * len * p - 2, y + dy * len * p - 2, 4, 4) } })
    // labels on the two biggest: leader line draws out, label types, number counts up
    ;[this.find[0], this.find[1]].forEach((i, k) => { const p = lit.find((q) => q[2] === i); if (!p) return; const t0 = CUTS[1] + 1.1 + k * 0.55, u = ex(seg(t, t0, t0 + 0.3)), lx = p[0] + 24 + 70 * u
      g.strokeStyle = PAPER; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0] + 14, p[1]); g.lineTo(lx, p[1] - 24 * u); g.stroke(); if (u < 0.6) return
      const n = Math.round(SECRETS[k] * ex(seg(t, t0 + 0.2, t0 + 0.9))); g.fillStyle = '#0f0f0f'; g.fillRect(lx, p[1] - 46, 250, 64)
      this.text(`secrets ${n}`, lx + 12, p[1] - 28, 26, PAPER, 700); this.text(typed('name held back', t, t0 + 0.4, 30), lx + 12, p[1] + 2, 19, MUTED) })
  }
  // ---- the company scene (after GMUNK's TRON: Ares computer-vision reel): an app is scanned, findings ping on it, the
  // target locks on where its name would be, then it de-resolves into a quadtree of flat blocks so it can't be told apart.
  // The app is a generic window drawn here, not any real company's UI.
  appWindow() { if (this.app) return; const c = this.app = document.createElement('canvas'); c.width = 1040; c.height = 620; const x = c.getContext('2d')
    x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, 1040, 620); x.fillStyle = '#262626'; x.fillRect(0, 0, 1040, 44); ['#5a5a5a', '#5a5a5a', '#5a5a5a'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(24 + i * 22, 22, 6, 0, 7); x.fill() })
    x.fillStyle = '#d9d9d9'; x.fillRect(120, 14, 190, 16); x.fillStyle = '#6a6a6a'; x.fillRect(320, 16, 90, 12)                 // the name, as bars
    x.fillStyle = '#202020'; x.fillRect(0, 44, 220, 576); for (let i = 0; i < 11; i++) { x.fillStyle = i === 2 ? GREEN : i % 3 ? '#4a4a4a' : '#7a7a7a'; x.fillRect(24, 76 + i * 44, 40 + hash(i, 1) * 120, 12) }
    for (let k = 0; k < 3; k++) { const cx = 248 + k * 262; x.fillStyle = '#232323'; x.fillRect(cx, 72, 242, 170); x.fillStyle = '#8a8a8a'; x.fillRect(cx + 18, 92, 90, 10); x.fillStyle = PAPER; x.fillRect(cx + 18, 116, 60 + k * 30, 30)
      for (let b = 0; b < 9; b++) { const h = 20 + hash(b, k) * 50; x.fillStyle = b === 6 && k === 1 ? GREEN : '#5c5c5c'; x.fillRect(cx + 18 + b * 23, 226 - h, 14, h) } }
    x.fillStyle = '#232323'; x.fillRect(248, 262, 766, 330); for (let r = 0; r < 9; r++) { x.fillStyle = '#2c2c2c'; x.fillRect(268, 290 + r * 33, 726, 1); for (let c2 = 0; c2 < 4; c2++) { x.fillStyle = c2 ? '#6f6f6f' : '#a8a8a8'; x.fillRect(272 + c2 * 180, 300 + r * 33, 50 + hash(r, c2) * 90, 10) } }
    // integral images (at half res) of r, g, b and luma squared, so any block's mean and spread is O(1)
    const w = 520, h = 310, sm = document.createElement('canvas'); sm.width = w; sm.height = h; const sx = sm.getContext('2d'); sx.drawImage(c, 0, 0, w, h); const d = sx.getImageData(0, 0, w, h).data
    const I = [0, 1, 2, 3].map(() => new Float64Array((w + 1) * (h + 1)))
    for (let y = 1; y <= h; y++) for (let x2 = 1; x2 <= w; x2++) { const k = ((y - 1) * w + x2 - 1) * 4, L = (d[k] + d[k + 1] + d[k + 2]) / 3, v = [d[k], d[k + 1], d[k + 2], L * L], o = y * (w + 1) + x2
      for (let q = 0; q < 4; q++) I[q][o] = v[q] + I[q][o - 1] + I[q][o - w - 1] - I[q][o - w - 2] }
    this.appI = { I, w, h } }
  blockStat(x, y, bw, bh) { const { I, w } = this.appI, X0 = x >> 1, Y0 = y >> 1, X1 = (x + bw) >> 1, Y1 = (y + bh) >> 1, n = Math.max(1, (X1 - X0) * (Y1 - Y0))
    const S = (q) => I[q][Y1 * (w + 1) + X1] - I[q][Y0 * (w + 1) + X1] - I[q][Y1 * (w + 1) + X0] + I[q][Y0 * (w + 1) + X0], r = S(0) / n, g = S(1) / n, b = S(2) / n, L = (r + g + b) / 3
    return [r, g, b, Math.max(0, S(3) / n - L * L)] }
  // quadtree: a block splits while its colours spread more than thr(x, y), down to 8 px
  quad(x, y, s, thr, out) { const st = this.blockStat(x, y, s, s), t0 = thr(x + s / 2, y + s / 2); if (s > 8 && (st[3] > t0 || s > 160)) { const h = s / 2; this.quad(x, y, h, thr, out); this.quad(x + h, y, h, thr, out); this.quad(x, y + h, h, thr, out); this.quad(x + h, y + h, h, thr, out) } else out.push([x, y, s, st]) }
  company(t) {
    this.backdrop(t); this.appWindow(); const g = this.g, a = t - CUTS[2], ox = 380, oy = 230, AW = 1040, AH = 620
    const pop = back(seg(a, 0, 0.45), 1.6), sc = 0.92 + 0.08 * pop; g.save(); g.translate(ox + AW / 2, oy + AH / 2); g.scale(sc, sc); g.translate(-AW / 2, -AH / 2); g.globalAlpha = ex(seg(a, 0, 0.3))
    // de-resolution: the threshold climbs from sharp to coarse, the name area first
    const dr = seg(a, 1.9, 3.3), nameT = seg(a, 1.5, 2.1)
    if (dr <= 0 && nameT <= 0) g.drawImage(this.app, 0, 0)
    else { const thr = (x, y) => { const nm = x < 440 && y < 64 ? nameT : 0, v = Math.max(dr, nm); if (nm >= 1) return 1e9; return v <= 0 ? -1 : 4 + Math.pow(v, 2.2) * 1400 }, out = []
      for (let y = 0; y < AH; y += 128) for (let x = 0; x < AW; x += 128) this.quad(x, y, 128, thr, out)
      g.drawImage(this.app, 0, 0); g.lineWidth = 1
      out.forEach(([x, y, s, st]) => { if (s <= 8 && thr(x, y) < 0) return; const bh = Math.min(s, AH - y), bw = Math.min(s, AW - x); g.fillStyle = `rgb(${st[0] | 0},${st[1] | 0},${st[2] | 0})`; g.fillRect(x, y, bw, bh)
        g.strokeStyle = 'rgba(12,12,12,0.55)'; g.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1)
        if (s >= 32 && hash(x + y * 7, s) < 0.12 * dr) { g.strokeStyle = 'rgba(84,212,131,0.6)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw, y + bh); g.moveTo(x + bw, y); g.lineTo(x, y + bh); g.stroke() } }) }
    // the scan line, and findings pinging on the app (no paths, no names)
    const sy = AH * ease(seg(a, 0.4, 1.6)); if (a > 0.4 && a < 1.7) { g.fillStyle = 'rgba(84,212,131,0.14)'; g.fillRect(0, sy - 60, AW, 60); g.fillStyle = GREEN; g.fillRect(0, sy - 1, AW, 2) }
    g.globalAlpha = 1; g.restore()
    const pts = [[ox + 640, oy + 130, 'secret found', 'sev high'], [ox + 120, oy + 166, 'secret found', 'uri credential'], [ox + 560, oy + 420, 'known CVE', 'dependency']], lab = [[1520, 330], [330, 600], [1520, 780]]
    pts.forEach(([px, py, l1, l2], i) => { const t0 = 0.55 + i * 0.35; if (a < t0) return; const ph = (a - t0) % 1; this.ring(px, py, 8 + ph * 40, GREEN, (1 - ph) * 0.8, 2); g.fillStyle = GREEN; g.fillRect(px - 5, py - 5, 10, 10)
      const u = ease(seg(a, t0, t0 + 0.4)), [lx, ly] = lab[i]; g.strokeStyle = 'rgba(84,212,131,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (lx - px) * u, py + (ly - py) * u); g.stroke()
      if (u >= 1) { const al = lx > 960 ? 'left' : 'right', tx = lx + (lx > 960 ? 12 : -12); this.text(typed(l1, t, CUTS[2] + t0 + 0.4, 34), tx, ly - 10, 18, GREEN, 400, al); this.text(typed(l2, t, CUTS[2] + t0 + 0.55, 34), tx, ly + 12, 15, MUTED, 400, al) } })
    // target lock on the name: brackets close in, a crosshair, the readout
    const tu = ex(seg(a, 1.1, 1.5)), nx = ox + 215, ny = oy + 22, bw = 360 + 500 * (1 - tu), bh = 40 + 260 * (1 - tu)
    if (a > 1.1) { this.brackets(nx - bw / 2, ny - bh / 2, bw, bh, 16, 1, tu >= 1 ? GREEN : PAPER); g.strokeStyle = tu >= 1 ? GREEN : PAPER; g.lineWidth = 1.2; g.beginPath(); g.moveTo(nx - 26, ny); g.lineTo(nx + 26, ny); g.moveTo(nx, ny - 26); g.lineTo(nx, ny + 26); g.stroke()
      if (tu >= 1) { this.text(typed('target locked', t, CUTS[2] + 1.5, 30), nx - bw / 2, ny - bh / 2 - 18, 15, GREEN); this.text('app 07 / 54', nx + bw / 2, ny - bh / 2 - 18, 15, MUTED, 400, 'right') } }
    // the HUD: a ruler down the right edge with moving ticks and markers, the de-resolution clock
    const rx = 1790; g.fillStyle = GREEN; g.fillRect(rx, 210, 2, 660 * ex(seg(a, 0.1, 0.6)))
    for (let k = 0; k < 40; k++) { const y = 210 + ((k * 17 + a * 60) % 660); g.fillStyle = k % 5 ? '#4a4a4a' : SOFT; g.fillRect(rx + 8, y, k % 5 ? 6 : 12, 1.5) }
    for (let k = 0; k < 4; k++) { const y = 300 + k * 140 + Math.sin(t * 1.3 + k) * 20; g.save(); g.translate(rx + 34, y); g.rotate(Math.PI / 4); g.strokeStyle = GREEN; g.lineWidth = 1.5; g.strokeRect(-4, -4, 8, 8); g.restore() }
    const left = Math.max(0, 3.3 - Math.max(a, 0)), sec = Math.floor(left), fr = Math.floor((left % 1) * 30), done = a > 3.3
    this.text(done ? 'name held back' : 'time to de-resolution', rx - 14, 180, 15, done ? GREEN : SOFT, 400, 'right')
    this.text(done ? '00:00' : `00:0${sec}`, rx - 60, 228, 54, done ? GREEN : PAPER, 700, 'right'); this.text(String(fr).padStart(2, '0'), rx - 14, 236, 20, GREEN, 700, 'right')
    if (a > 3.2) this.labelBox('name held back', nx - 180, ny + 70, 30, CUTS[2] + 3.2, t, 'left', 700)
  }
  // a white label box that types on, with a hatched box running ahead of the text (the ctOS label)
  labelBox(str, x, y, px, t0, t, align = 'left', w = 700, cps = 22) { const g = this.g, full = this.tw(str, px, w), pad = px * 0.28, bw = full + pad * 2, bh = px * 1.25, u = ex(seg(t, t0, t0 + 0.3)); if (u <= 0) return
    const x0 = align === 'center' ? x - bw / 2 : x, sh = typed(str, t, t0 + 0.15, cps), tw = sh.length ? this.tw(sh, px, w) + pad * 2 : 0, hw = bw * u
    g.save(); g.beginPath(); g.rect(x0 + tw, y - bh / 2, Math.max(0, hw - tw), bh); g.clip(); g.strokeStyle = 'rgba(250,250,250,0.55)'; g.lineWidth = 1.5
    for (let k = -bh; k < bw; k += 9) { g.beginPath(); g.moveTo(x0 + k, y + bh / 2); g.lineTo(x0 + k + bh, y - bh / 2); g.stroke() } g.restore()
    g.strokeStyle = 'rgba(250,250,250,0.7)'; g.lineWidth = 1.5; g.strokeRect(x0 + tw, y - bh / 2, Math.max(0, hw - tw), bh)
    if (tw) { g.fillStyle = PAPER; g.fillRect(x0, y - bh / 2, tw, bh); this.text(sh, x0 + pad, y + px * 0.04, px, '#0c0c0c', w) }
    if (window.__sfxLive && window.__sfx) { const m = this._lb || (this._lb = new Map()), k = str, pv = m.get(k) || 0; if (sh.length > pv && sh.length === str.length) window.__sfx.pop(0.8); m.set(k, sh.length) } }
  // big type built out of stacks of tiny text (the ctOS data letterforms), revealed column by column
  dataWord(str, cx, cy, px, a, t) {
    if (!this.dw) { this.dw = this.mk(); this.mask = this.mk() }
    if (this.maskStr !== str) { const m = this.mask.getContext('2d'); m.clearRect(0, 0, W, H); m.font = `700 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = '#fff'; m.fillText(str, cx, cy); this.maskStr = str }
    const d = this.dw.getContext('2d'), bw = this.tw(str, px, 700), x0 = cx - bw / 2 - 10, y0 = cy - px * 0.42, y1 = cy + px * 0.42
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.font = '700 10px "Helvetica Neue", Helvetica, Arial, sans-serif'; d.textBaseline = 'top'
    const WORDS = ['held back', '••••••••••', 'redacted', 'sev high', 'sev low', 'uri cred', 'app ••', 'key ••••', '0x••••••', 'static', 'match', 'masked']
    for (let x = x0, c = 0; x < x0 + bw + 20; x += 44, c++) { const rows = Math.floor((y1 - y0) / 10.5), shown = Math.floor((a - 0.15 - hash(c, 5) * 0.5) * 70)
      for (let r = 0; r < Math.min(rows, shown); r++) { const k = hash(c * 7 + r, 3), live = Math.floor(t * 8 + c * 0.37 + r * 0.11) % 23 === 0
        const sstr = live ? scramble(WORDS[Math.floor(k * WORDS.length)], 0, r, Math.floor(t * 20)) : WORDS[Math.floor(k * WORDS.length)] + (k > 0.6 ? ' ' + String(Math.floor(hash(r, c) * 99)).padStart(2, '0') : '')
        d.fillStyle = r === shown - 1 ? GREEN : k > 0.6 ? PAPER : k > 0.25 ? '#cfcfcf' : '#8f8f8f'; d.fillText(sstr, x, y0 + r * 10.5) } }
    d.globalCompositeOperation = 'destination-in'; d.drawImage(this.mask, 0, 0); d.globalCompositeOperation = 'source-over'
    const g = this.g; g.drawImage(this.dw, 0, 0)
    // a faint dotted outline of the letters
    g.save(); g.font = `700 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.setLineDash([2, 7]); g.lineDashOffset = -t * 20; g.strokeStyle = `rgba(250,250,250,${0.35 * ex(seg(a, 0.1, 0.5))})`; g.lineWidth = 1.2; g.strokeText(str, cx, cy); g.restore() }
  mosaic(t) {
    this.backdrop(t, false); const g = this.g, a = t - CUTS[3]
    g.globalAlpha = 0.32
    for (let r = 0; r < 44; r++) { const y = 10 + r * 25, dir = r % 2 ? 1 : -1, speed = (30 + hash(r, 2) * 90) * dir, off = ((t * speed) % 1200 + 1200) % 1200
      let x = -1200 + off + hash(r, 1) * 60
      while (x < W + 40) { const w = 30 + hash(r, Math.floor(x - off)) * 120, k = hash(Math.floor(x - off), r), show = hash(r * 3 + Math.floor((x - off) / 97), 5) < ex(a / 0.7) * 1.25
        if (show) { g.fillStyle = k > 0.6 ? '#363636' : k > 0.3 ? '#292929' : '#202020'; g.beginPath(); g.roundRect(x, y, w, 17, 8.5); g.fill() }
        x += w + 8 } }
    g.globalAlpha = 1
    const cx = 960, cy = 450; this.dataWord('238', cx, cy, 470, a, t)
    // the annotation web: small labels with ring nodes, leader lines drawing in to the number (all figures from cyberkit.db)
    const notes = [['84 high severity', 'secrets'], ['154 low severity', 'uri credentials'], ['20 apps affected', 'of 54 analysed'], ['static analysis', 'nothing executed'], ['keys', 'held back'], ['names', 'held back']]
    const spots = [[300, 190], [1560, 230], [1620, 640], [260, 700], [520, 880], [1400, 880]], hubs = [[800, 380], [1120, 330], [1150, 560], [780, 560], [880, 520], [1060, 520]]
    notes.forEach(([l1, l2], i) => { const t0 = 0.5 + i * 0.18, u = ease(seg(a, t0, t0 + 0.5)); if (u <= 0) return; const [nx, ny] = spots[i], [hx, hy] = hubs[i]
      g.strokeStyle = 'rgba(84,212,131,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + (hx - nx) * u, ny + (hy - ny) * u); g.stroke()
      const pr = (t * 0.7 + i * 0.3) % 1; if (u >= 1) { g.fillStyle = GREEN; g.fillRect(nx + (hx - nx) * pr - 2, ny + (hy - ny) * pr - 2, 4, 4) }
      this.sfxOnce('mn|' + i, u > 0, (S) => S.pop(0.8, (nx - 960) / 1400)); this.ring(nx, ny, 6 * back(seg(a, t0, t0 + 0.25), 3), GREEN, 0.9, 1.6); this.ring(hx, hy, 3, GREEN, u, 1.2)
      const lx = nx + (nx < 960 ? -14 : 14), al = nx < 960 ? 'right' : 'left'
      this.text(typed(l1, t, CUTS[3] + t0, 34), lx, ny - 10, 16, GREEN, 400, al); this.text(typed(l2, t, CUTS[3] + t0 + 0.2, 34), lx, ny + 10, 14, MUTED, 400, al) })
    this.labelBox('exposed secrets', 960, 760, 56, CUTS[3] + 0.9, t, 'center')
  }
  fundsBeat(t) {
    this.backdrop(t); const g = this.g, a = t - CUTS[4], cw = 520, ch = 250, ox = 960 - cw * 1.5, oy = 590 - ch
    this.labelBox('49 of the 54 apps came from these portfolios', 960, oy - 90, 30, CUTS[4] + 0.05, t, 'center', 400)
    // the grid's hairlines grow out from the centre
    g.strokeStyle = '#363636'; g.lineWidth = 1.5; const lu = ex(seg(a, 0.05, 0.6))
    for (let r = 0; r <= 2; r++) { const y = oy + r * ch, hw = cw * 1.5 * lu; g.beginPath(); g.moveTo(960 - hw, y); g.lineTo(960 + hw, y); g.stroke() }
    for (let c = 0; c <= 3; c++) { const x = ox + c * cw, hh = ch * lu; g.beginPath(); g.moveTo(x, oy + ch - hh); g.lineTo(x, oy + ch + hh); g.stroke() }
    this.funds.forEach(([file, name, , img], i) => { const c = i % 3, r = Math.floor(i / 3), x = ox + c * cw, y = oy + r * ch, t0 = 0.35 + i * 0.2, u = seg(a, t0, t0 + 0.55)
      this.sfxOnce('fd|' + i, u > 0, (S) => S.pop(1, (x + cw / 2 - 960) / 1400)); this.sfxOnce('fdl|' + i, u >= 1, (S) => S.tick())
      if (u <= 0) return
      this.brackets(x + 14, y + 14, cw - 28, ch - 28, 18, seg(a, t0, t0 + 0.3), u < 1 ? GREEN : STEEL)
      this.text(String(i + 1).padStart(2, '0'), x + 30, y + 36, 15, MUTED, 400, 'left', ex(u))
      this.text(typed(name, t, CUTS[4] + t0 + 0.3, 36), x + cw / 2, y + ch - 36, 17, MUTED, 400, 'center')
      if (!img) return
      const sq = img.width === img.height, bw = sq ? 120 : 380, bh = sq ? 120 : Math.min(110, 380 * img.height / img.width), fw = sq ? bw : Math.min(bw, bh * img.width / img.height), fh = fw * img.height / img.width
      const lx = x + cw / 2 - fw / 2, ly = y + ch / 2 - fh / 2 - 12 + Math.sin(t * 1.6 + i) * 3 + (1 - ex(u)) * 14
      // a block reveal: the logo comes through 12 px blocks in a random order, the newest blocks flash green
      const B = 12, nx = Math.ceil(fw / B), ny = Math.ceil(fh / B); g.save(); g.beginPath(); const edge = []
      for (let by = 0; by < ny; by++) for (let bx = 0; bx < nx; bx++) { const k = hash(bx + i * 31, by + 7) * 0.8 + (bx / nx) * 0.2; if (k < u) { g.rect(lx + bx * B, ly + by * B, B, B); if (k > u - 0.12 && u < 1) edge.push([bx, by]) } }
      g.clip(); g.drawImage(img, lx, ly, fw, fh); g.restore(); g.fillStyle = GREEN; edge.forEach(([bx, by]) => g.fillRect(lx + bx * B, ly + by * B, B, B)) })
    if (a > 1.2) this.text(typed('names of the apps held back', t, CUTS[4] + 1.2, 30), 960, oy + ch * 2 + 70, 22, MUTED, 400, 'center')
  }
  list(t) {
    this.backdrop(t); const rows = [['company', 'held back'], ['the key', 'held back'], ['how', 'held back'], ['the lesson', 'shared']], a = t - CUTS[5], x0 = 620, y0 = 330, gap = 112, g = this.g
    const stepT = (i) => 0.45 + i * 0.62, cur = Math.max(0, Math.min(3, Math.floor((a - 0.45) / 0.62)))
    rows.forEach(([k, v], i) => { const y = y0 + i * gap, inA = ex(seg(a, i * 0.08, i * 0.08 + 0.4)), sel = a >= stepT(i), active = i === cur && a >= stepT(i)
      const shift = active ? 26 * ex(seg(a, stepT(i), stepT(i) + 0.25)) : sel ? 26 * (1 - ex(seg(a, stepT(i + 1), stepT(i + 1) + 0.25))) : 0, x = x0 - 40 * (1 - inA) + shift
      if (active) { const hw = 1100 * ex(seg(a, stepT(i), stepT(i) + 0.3)); g.fillStyle = '#1b1b1b'; g.fillRect(x0 - 30, y - 44, hw, 88) }
      this.text(k.toUpperCase(), x, y, 64, active ? PAPER : sel ? SOFT : '#5a5a5a', 700, 'left', inA)
      if (sel) { const p = seg(a, stepT(i), stepT(i) + 0.4), s = scramble(v.toUpperCase(), p, i, Math.floor(t * 24)); this.text(s, x0 + 520 + shift, y, 64, v === 'shared' ? GREEN : MUTED, 700)
        if (p < 1) { g.fillStyle = GREEN; g.fillRect(x0 + 520 + shift + this.tw(s.slice(0, Math.floor(p * s.length)), 64, 700), y - 32, 34, 64) }
        if (v === 'shared' && p >= 1) { const c = ex(seg(a, stepT(i) + 0.45, stepT(i) + 0.75)); g.strokeStyle = GREEN; g.lineWidth = 6; g.beginPath(); const bx = x0 + 520 + this.tw('SHARED', 64, 700) + 50; g.moveTo(bx, y); g.lineTo(bx + 16 * Math.min(1, c * 2), y + 16 * Math.min(1, c * 2)); if (c > 0.5) g.lineTo(bx + 16 + 30 * (c - 0.5) * 2, y + 16 - 36 * (c - 0.5) * 2); g.stroke() } } })
    // the arrow: draws itself, glides between rows with a slight overshoot, nudges while resting
    if (a > 0.3) { const from = Math.max(0, cur - 1), mv = back(seg(a, stepT(cur), stepT(cur) + 0.3), 1.6), ay = y0 + (cur === 0 ? 0 : (from + (cur - from) * mv) * gap)
      const nudge = Math.sin(t * 7) * 6, draw = ex(seg(a, 0.3, 0.6)), ax = x0 - 60 + nudge; g.strokeStyle = GREEN; g.lineWidth = 6; g.lineCap = 'square'
      g.beginPath(); g.moveTo(ax - 80 * draw, ay); g.lineTo(ax, ay); if (draw > 0.6) { g.moveTo(ax - 26, ay - 24); g.lineTo(ax, ay); g.lineTo(ax - 26, ay + 24) } g.stroke(); g.lineCap = 'butt' }
  }
  network(t) {
    this.backdrop(t); const g = this.g, a = t - CUTS[6], cx = 1100, cy = 560
    for (let k = 0; k < 4; k++) { const ph = ((t * 0.7 + k / 4) % 1); this.ring(cx, cy, 20 + ph * 260, GREEN, (1 - ph) * 0.35 * ex(seg(a, 0.6, 1.0))) }
    const R = (200 + Math.sin(t * 1.4) * 10) * ex(seg(a, 0, 0.6)), rot = t * 0.6; g.strokeStyle = SOFT; g.lineWidth = 3; g.setLineDash([3, 7]); g.lineDashOffset = -rot * 60; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke(); g.setLineDash([])
    const cs = 14 * back(seg(a, 0.2, 0.5), 3); g.fillStyle = PAPER; g.fillRect(cx - cs / 2, cy - cs / 2, cs, cs)
    if (a > 0.5) { const s1 = typed('the company’s team', t, CUTS[6] + 0.5, 26); this.text(s1, cx + 30, cy - 10, 28, PAPER); this.caret(cx + 30 + this.tw(s1, 28), cy - 10, 28, t); this.text(typed('told privately', t, CUTS[6] + 1.2, 26), cx + 30, cy + 26, 22, MUTED) }
    for (let k = 0; k < 7; k++) { const ang = hash(k, 31) * Math.PI * 2, d = 420 + hash(k, 32) * 260, nx = cx + Math.cos(ang) * d * 1.3 - 160, ny = cy + Math.sin(ang) * d * 0.6
      const t0 = 0.3 + k * 0.2; if (a < t0) continue; const pop = back(seg(a, t0, t0 + 0.3), 2.6); g.fillStyle = k === 0 ? GREEN : MUTED; g.fillRect(nx - 5 * pop, ny - 5 * pop, 10 * pop, 10 * pop)
      const ph = seg(a, t0, t0 + 0.6); this.ring(nx, ny, 8 + ph * 30, k === 0 ? GREEN : SOFT, (1 - ph) * 0.6); this.text(typed(`finding ${String(k + 1).padStart(2, '0')}`, t, CUTS[6] + t0, 30), nx + 18, ny, 19, MUTED)
      const mx = (nx + cx) / 2, my = Math.min(ny, cy) - 150, bez = (u) => [(1 - u) * (1 - u) * nx + 2 * (1 - u) * u * mx + u * u * cx, (1 - u) * (1 - u) * ny + 2 * (1 - u) * u * my + u * u * cy]
      const p = ease(seg(a, t0 + 0.2, t0 + 1.1)); g.strokeStyle = k === 0 ? GREEN : 'rgba(174,174,174,0.55)'; g.lineWidth = 1.6; g.beginPath(); for (let s = 0; s <= 32 * p; s++) { const [x, y] = bez(s / 32); s ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke()
      if (p > 0 && p < 1) { const [x, y] = bez(p); g.fillStyle = PAPER; g.fillRect(x - 4, y - 4, 8, 8) }
      if (p >= 1) for (let q = 0; q < 3; q++) { const u = ((t * 0.5 + q / 3 + k * 0.13) % 1), [x, y] = bez(u); g.fillStyle = k === 0 ? GREEN : PAPER; g.fillRect(x - 2.5, y - 2.5, 5, 5) } }
  }
  // draw section i at time t into canvas c, with the slow push of that section
  // the camera, measured off reference/unkey/hero.webm frame to frame: after each cut a quick push-in that eases out
  // (~0.3 s), then a slow creep and a steady drift; into the cut the drift accelerates hard (ease-in) and the next
  // shot arrives still moving the same way and settles. EXIT[i] = [dx, dy, zoom] direction section i leaves in.
  cam(i, t) { const EXIT = [[0, -1, 0], [1, 0, 0], [0, 0, 1], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, 0.4]], start = CUTS[i], end = CUTS[i + 1] ?? this.dur
    const since = t - start, toEnd = end - t, v = EXIT[i], pv = i ? EXIT[i - 1] : [0, 0, 0]
    const ein = Math.exp(-Math.min(Math.max(since, -0.3), 9) / 0.22), eout = Math.min(1.8, Math.pow(Math.max(0, 0.55 - toEnd) / 0.55, 3))
    let z = 1 + 0.05 * (1 - Math.exp(-Math.max(0, since) / 0.2)) + 0.012 * Math.max(0, since)
    z *= (1 + 0.28 * v[2] * eout) * (1 - 0.2 * pv[2] * ein)
    const dx = v[0] * (26 * since + 150 * eout) - pv[0] * 110 * ein + Math.sin(t * 0.37 + i) * 5, dy = v[1] * (26 * since + 150 * eout) - pv[1] * 110 * ein + Math.sin(t * 0.29 + i * 2) * 4
    return [z, dx, dy] }
  // draw section i at time t into canvas c, through its camera
  section(c, i, t) { const g0 = this.g; this.g = c.getContext('2d'); const g = this.g, [z, dx, dy] = this.cam(i, t)
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, W, H); g.setTransform(z, 0, 0, z, W / 2 * (1 - z) + dx, H / 2 * (1 - z) + dy); g.globalAlpha = 1
    ;[this.flow, this.grid, this.company, this.mosaic, this.fundsBeat, this.list, this.network][i].call(this, t); g.setTransform(1, 0, 0, 1, 0, 0); this.g = g0 }
  // shot 10's own sound schedule, section by section (the section on screen only), mirroring the timelines above
  sounds(ci, a) { const K = (k) => ci + '|' + k, P = (x) => (x - 960) / 1400, E = ease
    if (ci === 0) { this.sfxOnce(K('line'), a > 1.05, (S) => S.whoosh(0.6, 0, 0, 0.5)); [1.633, 2.036, 2.201, 2.532, 2.983].forEach((d, i) => this.sfxOnce(K('ok' + i), a > d, (S) => S.land('good', P(994))))
      this.sfxOnce(K('res'), a > 2.25, (S) => { S.pop(1); S.impact(0.35) }) }
    if (ci === 1) { this.sfxOnce(K('nodes'), a > 0.05, (S) => S.riser(0.45)); this.sfxOnce(K('scan'), a > 0.7, (S) => S.whoosh(1.9, -0.6, 0.6, 0.6)); if (a > 0.7 && a < 2.6) this.sfxCount(K('col'), Math.floor((486 + 1044 * E(seg(a, 0.7, 2.6)) - 576) / 96))
      ;[1.1, 1.65].forEach((d, k) => { this.sfxOnce(K('ld' + k), a > d, (S) => S.whoosh(0.3, 0, 0.4, 0.5)); this.sfxCount(K('n' + k), Math.round([54, 38][k] * ex(seg(a, d + 0.2, d + 0.9)))); this.sfxOnce(K('nd' + k), a > d + 0.9, (S) => S.land('bad')) }) }
    if (ci === 2) { this.sfxOnce(K('win'), a > 0, (S) => { S.pop(1, P(900)); S.impact(0.4) }); this.sfxOnce(K('sl'), a > 0.4, (S) => S.whoosh(1.2, 0, 0, 0.4))
      ;[[0.55, 1020], [0.9, 500], [1.25, 940]].forEach(([d, x], k) => { this.sfxOnce(K('f' + k), a > d, (S) => S.land('bad', P(x))); this.sfxOnce(K('fl' + k), a > d, (S) => S.whoosh(0.4, P(x), P(k === 1 ? 330 : 1520), 0.4)) })
      this.sfxOnce(K('lockin'), a > 1.1, (S) => S.riser(0.4)); this.sfxOnce(K('lock'), a > 1.5, (S) => { S.pop(1, P(595)); S.land('good', P(595)) }); this.sfxOnce(K('deres'), a > 1.9, (S) => S.glitch(0.5, 0.8))
      if (a < 3.3) this.sfxCount(K('sec'), Math.floor(3.3 - a)); this.sfxOnce(K('done'), a > 3.3, (S) => S.impact(0.5)) }
    if (ci === 3) { this.sfxOnce(K('fill'), a > 0, (S) => S.riser(0.7)); if (a > 0.15 && a < 1.2) this.sfxCount(K('dw'), Math.floor(a * 14))
      ;[[0.5, 300], [0.68, 1560], [0.86, 1620], [1.04, 260], [1.22, 520], [1.4, 1400]].forEach(([d, x], i) => this.sfxOnce(K('nh' + i), a > d + 0.5, (S) => S.land('neutral', P(x)))) }
    if (ci === 4) this.sfxOnce(K('hair'), a > 0.05, (S) => S.whoosh(0.6, -0.8, 0.8, 0.5))
    if (ci === 5) { [0, 1, 2, 3].forEach((i) => { const st = 0.45 + i * 0.62; this.sfxOnce(K('in' + i), a > i * 0.08, (S) => S.tick()); this.sfxOnce(K('hl' + i), a > st, (S) => { S.whoosh(0.3, -0.4, 0.6, 0.4); S.glitch(0.25, 0.5) }); this.sfxOnce(K('v' + i), a > st + 0.4, (S) => S.land(i === 3 ? 'good' : 'bad')) }) }
    if (ci === 6) { this.sfxOnce(K('orb'), a > 0, (S) => S.whoosh(0.6, 0, 0, 0.5)); this.sfxOnce(K('ctr'), a > 0.2, (S) => S.pop(1, P(1100)))
      for (let k = 0; k < 7; k++) { const t0 = 0.3 + k * 0.2; this.sfxOnce(K('nd' + k), a > t0, (S) => S.pop(0.7)); this.sfxOnce(K('ar' + k), a > t0 + 1.1, (S) => S.land(k === 0 ? 'good' : 'neutral', P(1100))) } } }
  // ---- pixel transitions: A outgoing, B incoming, p 0..1 --------------------------------------------------
  pixelize(A, B, p) { const g = this.g, d = Math.min(p, 1 - p), st = Math.ceil(d * 12) / 12, sq = Math.max(1, Math.round(st * 2 * 110))
    const w = Math.max(1, Math.round(W / sq)), h = Math.max(1, Math.round(H / sq)), sm = this.small; sm.width = w; sm.height = h; const x = sm.getContext('2d')
    x.globalAlpha = 1; x.drawImage(A, 0, 0, w, h); x.globalAlpha = p; x.drawImage(B, 0, 0, w, h); g.imageSmoothingEnabled = false; g.drawImage(sm, 0, 0, W, H); g.imageSmoothingEnabled = true }
  dither(A, B, p) { const g = this.g, S = 24, cols = Math.ceil(W / S), rows = Math.ceil(H / S), edge = []; g.drawImage(A, 0, 0); g.save(); g.beginPath()
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const th = BAYER8[(y & 7) * 8 + (x & 7)] * 0.75 + (x / cols) * 0.25; if (th < p) { g.rect(x * S, y * S, S, S); if (th > p - 0.025) edge.push([x, y]) } }
    g.clip(); g.drawImage(B, 0, 0); g.restore(); g.fillStyle = GREEN; edge.forEach(([x, y]) => g.fillRect(x * S + 7, y * S + 7, S - 14, S - 14)) }
  squares(A, B, p) { const g = this.g, S = 120, cols = 16, rows = 9; g.drawImage(A, 0, 0); g.save(); g.beginPath()
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const dgl = (x / cols) * 0.7 + (1 - y / rows) * 0.3, pr = clamp01((p * 1.8 - dgl * 0.8) / 1.0), s = S * ease(pr); if (s > 0) g.rect(x * S + (S - s) / 2, y * S + (S - s) / 2, s, s) }
    g.clip(); g.drawImage(B, 0, 0); g.restore() }
  snake(A, B, p) { const g = this.g, cols = 16, rows = 9, S = 120, n = cols * rows, k = p * n; g.drawImage(A, 0, 0); g.save(); g.beginPath(); let cur = null
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const pos = y % 2 ? cols - 1 - x : x, o = y * cols + pos; if (o < Math.floor(k)) g.rect(x * S, y * S, S, S); else if (o === Math.floor(k)) cur = [x, y] }
    g.clip(); g.drawImage(B, 0, 0); g.restore(); if (cur && p < 1) { g.fillStyle = GREEN; g.fillRect(cur[0] * S, cur[1] * S, S, S) } }
  stretch(A, B, p) { const g = this.g, lx = -40 + (W + 80) * ease(p), amp = Math.sin(Math.PI * p); g.drawImage(A, 0, 0)
    g.save(); g.beginPath(); g.rect(0, 0, Math.max(0, lx), H); g.clip(); g.drawImage(B, 0, 0); g.restore()
    if (lx > 0 && lx < W) for (let y = 0; y < H; y += 6) { const len = (40 + hash(y, 17) * 0.6 * 900 + hash(Math.floor(y / 54), 3) * 0.4 * 900) * amp, sx = Math.min(W - 2, Math.max(0, lx + hash(Math.floor(y / 18), 9) * 260))
      g.drawImage(A, sx, y, 2, 6, sx - len, y, len, 6) }
    g.fillStyle = PAPER; g.fillRect(lx - 1, 0, 2, H) }
  update(t) {
    const g = this.g; let ci = 0; for (let i = 0; i < CUTS.length - 1; i++) if (t >= CUTS[i]) ci = i
    this.sounds(ci, t - CUTS[ci])
    const TR = [null, 'pixelize', 'squares', 'dither', 'snake', 'pixelize', 'stretch'], PRE = 0.22, POST = 0.28
    let tr = -1; for (let i = 1; i < CUTS.length - 1; i++) if (t > CUTS[i] - PRE && t < CUTS[i] + POST) tr = i
    g.setTransform(1, 0, 0, 1, 0, 0)
    if (window.__sfxLive && window.__sfx) { if (tr > 0 && this._trF !== tr) window.__sfx.wipe(TR[tr]); this._trF = tr > 0 ? tr : -1 }
    if (tr > 0) { this.section(this.cA, tr - 1, t); this.section(this.cB, tr, t); this[TR[tr]](this.cA, this.cB, seg(t, CUTS[tr] - PRE, CUTS[tr] + POST)) }
    else { this.section(this.cA, ci, t); g.drawImage(this.cA, 0, 0) }
    this.tex.needsUpdate = true
    const since = t - CUTS[ci]
    return { focus: 10, range: 1e6, bokeh: 0, flare: 0, cutAge: since, cutIndex: ci, invert: 0, tear: 0, final: false, expo: 0, block: clamp01((t - (this.dur - 0.8)) / 0.7) }
  }
}
