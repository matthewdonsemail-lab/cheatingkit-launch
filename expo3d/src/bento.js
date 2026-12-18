// The site's Bento ("What a review involves.") as a huge backdrop: five tiles drawn each frame on canvases with the
// site's own drawing code (Bento.jsx: drawBits, drawDots, the route, the checklist, the pages). No words.
import * as THREE from 'three/webgpu'
import { C, hash, clamp01, outCubic } from './look.js'

const GREEN = '#54d483'
function lock(x, y) {
  if (y > -0.08) { if (Math.abs(x) > 0.62 || y > 0.82) return 0; const k = Math.hypot(x, y - 0.27) < 0.15 || (Math.abs(x) < 0.06 && y > 0.27 && y < 0.58); return k ? 2 : 1 }
  const r = Math.hypot(x, Math.max(0, -(y + 0.4)) || 0); return r > 0.27 && r < 0.46 && y > -0.88 ? 1 : 0
}
// Bento.jsx drawBits: digits, a padlock forming out of the noise
function drawBits(g, w, h, t) {
  const cw = 22, ch = 26, cols = Math.floor(w / cw), rows = Math.floor(h / ch), size = Math.min(w, h) * 0.5, beat = Math.floor(t * 9), cycle = (t + 3) % 9
  const formed = clamp01((cycle - 0.5) / 2) * clamp01((9 - cycle) / 0.9)
  g.font = '700 20px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x = (col + 0.5) * cw + (w - cols * cw) / 2, y = (row + 0.5) * ch, part = hash(col, row) < formed ? lock((x - w / 2) / size, (y - h / 2) / size) : 0
    const flip = hash(col + beat * 3.1, row) > 0.965; if (part === 2) continue
    g.fillStyle = part ? (flip ? '#fafafa' : GREEN) : flip ? '#8c8c8c' : '#3a3a3a'; g.fillText(part ? '1' : flip ? '1' : '0', x, y)
  }
}
// Bento.jsx drawDots: runs of green along the rows, the odd one marked
function drawDots(g, w, h, t) {
  const gap = 26, cols = Math.floor(w / gap), rows = Math.floor(h / gap), left = (w - (cols - 1) * gap) / 2, top = (h - (rows - 1) * gap) / 2
  g.lineWidth = 2
  for (let row = 0; row < rows; row++) {
    const speed = 5 + hash(row, 3) * 9, active = hash(row, 7) > 0.45, head = active ? ((t * speed + hash(row, 1) * 60) % (cols + 22)) - 8 : -99, length = 4 + Math.floor(hash(row, 5) * 6)
    for (let col = 0; col < cols; col++) { const behind = head - col, on = behind >= 0 && behind < length, marked = hash(col, row + 40) > 0.972, x = left + col * gap, y = top + row * gap
      if (on || marked) { g.fillStyle = on ? GREEN : '#fafafa'; g.fillRect(x - 7, y - 7, 14, 14) } else { g.strokeStyle = '#484848'; g.strokeRect(x - 5, y - 5, 10, 10) } }
  }
}
// Bento.jsx Route: a file's trip, company -> build server -> update server -> customer (drawn, no labels)
function drawRoute(g, w, h, t) {
  const s = Math.min(w / 400, h / 680), ox = (w - 400 * s) / 2, oy = (h - 680 * s) / 2, P = (x, y) => [ox + x * s, oy + y * s]
  const stops = [[100, 590], [72, 330], [280, 190], [318, 430]]
  g.strokeStyle = '#242424'; g.lineWidth = 2
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { g.beginPath(); g.moveTo(...P(...stops[i])); g.lineTo(...P(...stops[j])); g.stroke() }
  const tt = t % 8.5
  for (let i = 0; i < 3; i++) { const a = stops[i], b = stops[i + 1], p = outCubic((tt - 0.7 - i * 1.5) / 1.1); if (p <= 0) continue
    g.strokeStyle = GREEN; g.lineWidth = 4; g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p)); g.stroke() }
  stops.forEach(([x, y], i) => { const reached = tt > (i ? 0.7 + (i - 1) * 1.5 + 0.8 : 0.3), [px, py] = P(x, y)
    g.fillStyle = reached ? GREEN : '#484848'; g.fillRect(px - 9, py - 9, 18, 18)
    if (reached) { g.strokeStyle = '#fafafa'; g.lineWidth = 3; const b = 22; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(px + sx * b, py + sy * (b - 10)); g.lineTo(px + sx * b, py + sy * b); g.lineTo(px + sx * (b - 10), py + sy * b); g.stroke() } } })
}
// the checklist: rows sliding up, most quiet, a few lit (the site's .checks, no words)
function drawChecks(g, w, h, t) {
  const rowH = 54, n = Math.floor(t / 0.95), shift = ((t / 0.95) % 1) * rowH
  for (let s = -1; s < Math.ceil(h / rowH) + 1; s++) { const i = n + s, lit = hash(i, 9) > 0.72, y = s * rowH - shift + 20
    g.fillStyle = '#303030'; g.fillRect(24, y + rowH - 2, w - 48, 2)
    g.fillStyle = lit ? '#fafafa' : '#484848'; g.fillRect(24, y + 18, 90 + hash(i, 2) * 140, 14)
    g.fillStyle = lit ? GREEN : '#6b6b6b'; g.fillRect(w - 24 - 120, y + 18, lit ? 120 : 70, 14) }
}
// the pages: a stack of write-ups sliding by, the middle one lit with a covered line
function drawPages(g, w, h, t) {
  const n = Math.floor(t / 2.1), f = (t / 2.1) % 1, pw = w * 0.34, ph = h * 0.7
  for (let place = -2; place <= 2; place++) { const i = n + place, x = w / 2 + (place - f) * pw * 0.62 - pw / 2, y = (h - ph) / 2 + Math.abs(place - f) * 18, lit = place === 0
    g.fillStyle = lit ? '#8c8c8c' : '#1f1f1f'; g.fillRect(x, y, pw, ph); g.fillStyle = lit ? '#0c0c0c' : '#383838'; g.fillRect(x + 18, y + 18, pw * 0.4, 16)
    for (let l = 0; l < 5; l++) { const lw = (0.48 + hash(i, l) * 0.5) * (pw - 36), ly = y + 60 + l * 34
      if (l === (Math.abs(i) % 4) + 1) { for (let cx = 0; cx < lw; cx += 8) for (let cy = 0; cy < 12; cy += 8) g.fillRect(x + 18 + cx + ((cy / 8) % 2) * 4, ly + cy, 4, 4) }
      else { g.fillStyle = lit ? '#aeaeae' : '#303030'; g.fillRect(x + 18, ly, lw, 10) } } }
}

export class Bento {
  constructor() {
    // 3 columns x 2 rows; the route tile spans both rows of the first column (as on the site)
    const TW = 1100, TH = 900, G = 26, W = 3 * TW + 2 * G, H = 2 * TH + G
    this.group = new THREE.Group(); this.tiles = []
    const spec = [['route', 0, 0, 1, 2, drawRoute], ['bits', 1, 0, 1, 1, drawBits], ['dots', 2, 0, 1, 1, drawDots], ['checks', 1, 1, 1, 1, drawChecks], ['pages', 2, 1, 1, 1, drawPages]]
    for (const [name, cx, cy, sw, sh, draw] of spec) {
      const w = sw * TW + (sw - 1) * G, h = sh * TH + (sh - 1) * G, cv = document.createElement('canvas'); cv.width = Math.round(w / 2); cv.height = Math.round(h / 2)
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }))
      const x = -W / 2 + cx * (TW + G) + w / 2, y = H / 2 - cy * (TH + G) - h / 2
      mesh.position.set(x, y, 0); this.group.add(mesh)
      this.tiles.push({ name, mesh, cv, g: cv.getContext('2d'), tex, draw, center: new THREE.Vector3(x, y, 0), w, h })
    }
  }
  update(t, reveal) {
    this.tiles.forEach((tl, i) => {
      const { g, cv } = tl, a = reveal(i)
      tl.mesh.visible = a > 0; if (!a) return
      tl.mesh.material.opacity = a
      g.fillStyle = '#101010'; g.fillRect(0, 0, cv.width, cv.height)
      g.save(); g.scale(0.5, 0.5); tl.draw(g, cv.width * 2, cv.height * 2, t); g.restore()
      g.strokeStyle = '#303030'; g.lineWidth = 2; g.strokeRect(1, 1, cv.width - 2, cv.height - 2)
      tl.tex.needsUpdate = true
    })
  }
}
