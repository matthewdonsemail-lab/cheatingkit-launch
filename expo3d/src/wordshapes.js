// The shapes scene (after the Watch Dogs ctOS introduction, 1:51-2:00, reference/yt_Qs4OcQNOM34): a word built letter by
// letter from flat geometric primitives (half-discs, a disc with a wedge, stripe stacks, bars, slabs with a halftone fill),
// each piece first seen huge and close carrying a label, the camera whipping from piece to piece while each one draws in,
// then a pull back to the whole word on white, the word shrinking to a card, and a giant second word wiping through.
// Our word is SECRETS; each letter carries a platform the exposed keys were for, with its key count, from CyberKit
// data/cyberkit.db (2026-12-18): MongoDB 30, Box 18, Google Gemini 11, CircleCI 5, GitHub 4, GitLab 2, Docker Hub 2.
import { FlatShot } from './flat.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, INK = '#0c0c0c', PAPER = '#fafafa', GREEN = '#54d483'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const lerp = (a, b, u) => a + (b - a) * u
const CAP = 420, GAP = 46
// letters: [glyph, width, label line 1, line 2]
const L = [['S', 300, 'MongoDB', '30 keys'], ['E', 250, 'Box', '18 keys'], ['C', 380, 'Google Gemini', '11 keys'], ['R', 320, 'CircleCI', '5 keys'],
  ['E', 250, 'GitHub', '4 keys'], ['T', 300, 'GitLab', '2 keys'], ['S', 300, 'Docker Hub', '2 keys']]
const X0 = (() => { let x = 0; return L.map(([, w]) => { const s = x; x += w + GAP; return s }) })(), TOTAL = X0[6] + L[6][1]
const T0 = 0.15, STEP = 0.92, BUILD = T0 + STEP * 7

export class ShapesShot extends FlatShot {
  constructor() { super(); this.dur = 11.2 }
  // one letter's pieces, drawn in word space (letter at x, baseline at CAP), u = how far it has drawn in
  glyph(k, x, u, t) { const g = this.g, [ch, w, l1, l2] = L[k], H2 = CAP / 2
    g.fillStyle = INK; g.strokeStyle = INK
    const label = (lx, ly, col = PAPER, px = 30) => { if (u < 0.35) return; const a = seg(u, 0.35, 0.7); g.globalAlpha = a; this.text(l1, lx, ly, px, col, 700); this.text(l2, lx, ly + px * 1.05, px * 0.8, col === PAPER ? '#9a9a9a' : '#4a4a4a', 700); g.globalAlpha = 1 }
    if (ch === 'S') { // top: a half-disc on the left with a bar; bottom: a bar with a half-disc on the right; each grows in from its side
      const a = ease(seg(u, 0, 0.45)), b = ease(seg(u, 0.2, 0.65)), r = H2 / 2
      g.beginPath(); g.arc(x + r, r, r * a, Math.PI / 2, Math.PI * 1.5); g.rect(x + r, 0, (w - r) * a, H2); g.fill()
      g.beginPath(); g.rect(x + w - r - (w - r) * b, H2, (w - r) * b, H2); g.arc(x + w - r, H2 + r, r * b, -Math.PI / 2, Math.PI / 2); g.fill()
      label(x + r * 0.55, H2 * 0.38) }
    else if (ch === 'E') { // a stack of thin stripes; the arms are the stripes that run full width, the rest only the spine
      const n = 21, sh = CAP / n
      for (let i = 0; i < n; i++) { const d = seg(u, i * 0.025, i * 0.025 + 0.3), arm = i < 4 || (i > 8 && i < 12) || i > 16, len = (arm ? (i > 8 && i < 12 ? w * 0.82 : w) : w * 0.3) * ease(d)
        g.fillRect(x, i * sh + sh * 0.22, len, sh * 0.56) }
      label(x + w * 0.38, CAP * 0.62, INK, 22) }
    else if (ch === 'C') { // a disc whose wedge sweeps shut to leave the C's mouth
      const r = CAP / 2, cx = x + w / 2, cy = r, open = lerp(Math.PI * 1.6, Math.PI * 0.42, ease(seg(u, 0, 0.55)))
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, open / 2, Math.PI * 2 - open / 2); g.closePath(); g.fill()
      // thin network lines over the disc, as in the reference
      g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.strokeStyle = 'rgba(250,250,250,0.18)'; g.lineWidth = 1
      for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(cx - r + hash(i, 1) * r * 2, cy - r + hash(i, 2) * r * 2); g.lineTo(cx - r + hash(i, 3) * r * 2, cy - r + hash(i, 4) * r * 2); g.stroke() } g.restore()
      label(cx - r * 0.62, cy - 8) }
    else if (ch === 'R') { // a stem and bowl (a D), and a leg slab filled with halftone stripes
      const a = ease(seg(u, 0, 0.45)), b = ease(seg(u, 0.25, 0.7)), r = CAP * 0.27
      g.beginPath(); g.rect(x, 0, (w - r * 1.1) * a, r * 2); g.arc(x + (w - r * 1.1) * a, r, r * a, -Math.PI / 2, Math.PI / 2); g.rect(x, 0, w * 0.32, CAP * a); g.fill()
      g.save(); g.beginPath(); g.moveTo(x + w * 0.32, r * 2); g.lineTo(x + w * 0.32 + (w * 0.68) * b, CAP); g.lineTo(x + w * 0.32, CAP); g.closePath(); g.clip()
      for (let y = r * 2; y < CAP; y += 7) g.fillRect(x + w * 0.32, y, w * 0.7, 3.4 + 2.2 * Math.sin(y * 0.05 + t * 2)); g.restore()
      label(x + w * 0.05 + 10, r * 0.72) }
    else if (ch === 'T') { // a top bar, a stem and the small square, like the reference's T and I
      const a = ease(seg(u, 0, 0.4)), b = ease(seg(u, 0.2, 0.6)), sw = w * 0.3
      g.fillRect(x + w / 2 - (w / 2) * a, 0, w * a, CAP * 0.2); g.fillRect(x + w / 2 - sw / 2, CAP * 0.2, sw, (CAP * 0.8) * b)
      g.fillRect(x + w - CAP * 0.1, CAP * 0.24, CAP * 0.1 * b, CAP * 0.1 * b)
      label(x + w / 2 - sw / 2 + 10, CAP * 0.78, PAPER, 20) }
  }
  // camera: close on each letter as it builds, whipping between them, then pulling back to the word
  cam(t) { const cx = (k) => -TOTAL / 2 + X0[k] + L[k][1] / 2
    if (t < BUILD) { const k = Math.max(0, Math.min(6, Math.floor((t - T0) / STEP))), u = Math.max(0, (t - T0 - k * STEP) / STEP), whip = ease(seg(u, 0.78, 1))
      const k2 = Math.min(6, k + 1), x = lerp(cx(k), cx(k2), k < 6 ? whip : 0), z = 2.5 + 0.12 * u - (k < 6 ? 0.35 * Math.sin(Math.PI * whip) : 0)
      return [x, CAP / 2 - 10, z, Math.min(1, (t - T0 - k * STEP) / (STEP * 0.75))] }
    const p = ease(seg(t, BUILD, BUILD + 1.0)), z = lerp(2.5, 0.72, p) * (1 - 0.03 * seg(t, BUILD + 1, BUILD + 2.4))
    return [lerp(cx(6), 0, p), CAP / 2, z, 1] }
  update(t) {
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0)
    const [camX, camY, z] = this.cam(t), card = ease(seg(t, BUILD + 2.1, BUILD + 2.7)), wipe = seg(t, BUILD + 2.6, BUILD + 3.8)
    // background: white while building, the word becomes a white card on black
    g.fillStyle = INK; g.fillRect(0, 0, W, H); const cs = lerp(1, 0.62, card), cw = W * cs, ch = H * cs
    g.save(); g.translate(W / 2, H / 2); g.rotate(-0.04 * card); g.fillStyle = PAPER; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.beginPath(); g.rect(-cw / 2, -ch / 2, cw, ch); g.clip()
    g.scale(z * cs, z * cs); g.translate(-camX, -camY)
    for (let k = 0; k < 7; k++) { const t0 = T0 + k * STEP - 0.12, u = seg(t, t0, t0 + STEP * 0.8); if (u > 0) this.glyph(k, -TOTAL / 2 + X0[k], u, t) }
    g.restore()
    // the second word wipes through: giant HELD BACK sliding across
    if (wipe > 0 && wipe < 1) { const x = lerp(W * 1.1, -W * 2.6, ease(wipe)); g.fillStyle = INK; g.font = `700 860px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left'
      g.fillStyle = PAPER; g.fillRect(x - 60, 120, W * 3.4, 840); g.fillStyle = INK; g.fillText('HELD BACK', x, 560) }
    if (wipe >= 1) { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); this.text('HELD BACK', 960, 500, 170, INK, 700, 'center'); this.text('keys, names and methods stay private', 960, 640, 34, '#4a4a4a', 400, 'center'); const ul = 900 * ex(seg(t, BUILD + 3.9, BUILD + 4.4)); g.fillStyle = GREEN; g.fillRect(960 - ul / 2, 595, ul, 6) }
    this.tex.needsUpdate = true
    return { focus: 10, range: 1e6, bokeh: 0, flare: 0, cutAge: 9, cutIndex: 0, invert: 0, tear: 0, final: false, expo: 0, block: clamp01((t - (this.dur - 0.6)) / 0.5) }
  }
}
