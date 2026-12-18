// CheatingKit site tokens (src/site.css) and the shared helpers: easing, hashing, the 1-bit glyph atlas.
import * as THREE from 'three/webgpu'

export const C = {
  ink: 0x0c0c0c, paper: 0xfafafa, soft: 0xaeaeae, muted: 0x8c8c8c, grey: 0xd3d3d3, panel: 0x171717, panel2: 0x1f1f1f,
  line: 0x303030, line2: 0x383838, steel: 0x484848, mid: 0x6b6b6b, green: 0x54d483, greenbg: 0x143322, dark: 0x1a1a1a,
}
export const clamp01 = (n) => Math.max(0, Math.min(1, n))
export const outCubic = (u) => 1 - Math.pow(1 - clamp01(u), 3)
export const outQuart = (u) => 1 - Math.pow(1 - clamp01(u), 4)
export const smooth = (u) => { u = clamp01(u); return u * u * (3 - 2 * u) }
export const outBack = (u, c1 = 2.2) => { u = clamp01(u); const c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2) }
export const inOutCubic = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
// the site's hash (dither.js)
export const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }
// time held in steps, like the site's steps(n) CSS
export const stepped = (t, fps) => Math.floor(t * fps) / fps

// glyphs: 0 none, 1 dot, 2 outline, 3 slash, 4 cross-box, 5 checker (dither), 6 solid
export const GLYPHS = 7
export function glyphAtlas(px = 64) {
  const cv = document.createElement('canvas'); cv.width = px * GLYPHS; cv.height = px
  const g = cv.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'
  const lw = Math.round(px * 0.09), m = Math.round(px * 0.12), s = px - 2 * m
  for (let i = 1; i < GLYPHS; i++) {
    const x = i * px + m, y = m
    g.lineWidth = lw; g.lineCap = 'square'
    if (i === 1) { const d = Math.round(px * 0.24); g.fillRect(i * px + (px - d) / 2, (px - d) / 2, d, d) }
    if (i >= 2 && i <= 4) g.strokeRect(x + lw / 2, y + lw / 2, s - lw, s - lw)
    if (i === 3 || i === 4) { g.beginPath(); g.moveTo(x + lw, y + s - lw); g.lineTo(x + s - lw, y + lw); g.stroke() }
    if (i === 4) { g.beginPath(); g.moveTo(x + lw, y + lw); g.lineTo(x + s - lw, y + s - lw); g.stroke() }
    if (i === 5) { const q = s / 4; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2 === 0) g.fillRect(x + a * q, y + b * q, Math.ceil(q), Math.ceil(q)) }
    if (i === 6) g.fillRect(x, y, s, s)
  }
  const tex = new THREE.CanvasTexture(cv)
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
// light level -> glyph (same thresholds as the Effectcraft grid generator)
export const pickGlyph = (l) => (l > 0.86 ? 6 : l > 0.72 ? 5 : l > 0.58 ? 4 : l > 0.44 ? 3 : l > 0.3 ? 2 : l > 0.16 ? 1 : 0)
