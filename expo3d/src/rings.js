// The rings scene (after Territory Studio's Blade Runner 2049 screen graphics, the concentric rings and triangle lock, and
// Cantina Creative's Endgame graphics, the spiralling ribbon of panels): rings ripple out, a triangle locks on, a ring of
// 54 ticks lights the 20 apps with secrets, those 20 ride a twisting ribbon in perspective, and a readout gives the CVEs.
// Cut as tilted close-ups that read one thing each (the orbit scene's camera), then a wide tilt.
// Data from CyberKit data/cyberkit.db: 54 apps analysed, secrets in 20 (counts below), 1,168 known CVEs across 32 apps,
// 583 critical or high. No names.
import { OrbitShot } from './orbit.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', STEEL = '#484848'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
const SECRETS = [54, 38, 32, 27, 19, 19, 10, 8, 8, 6, 4, 2, 2, 2, 2, 1, 1, 1, 1, 1]
const CX = 900, CY = 540

export class RingsShot extends OrbitShot {
  constructor() { super(); this.dur = 9.8; this.front = [CX, CY]; const o = Array.from({ length: 54 }, (_, i) => i).sort((a, b) => hash(a, 13) - hash(b, 13)); this.lit = new Set(o.slice(0, 20)) }
  shotAt(t) { const S = [
      [0.0, null],
      [2.2, { at: () => [CX + 60, CY - 30], rot: [-0.9, -0.3], dir: [0.22, -0.05], d: 0.19 }],          // the lock: triangle and readout
      [3.3, { at: () => [CX + 250, CY - 250], rot: [-0.85, 0.34], dir: [-0.2, -0.06], d: 0.2 }],      // the tick ring: 20 of 54
      [4.4, { at: () => this.front, rot: [-0.95, -0.25], dir: [0.16, -0.08], d: 0.17 }],              // the ribbon's front panel
      [5.6, { at: () => [1590, 850], rot: [-0.82, 0.36], dir: [-0.22, -0.05], d: 0.19 }],            // the CVE readout
      [6.8, { at: () => [CX, CY], rot: [-0.8, -0.36], dir: [0.18, -0.06], d: 0.66, wide: true }]]
    let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k][0]) i = k; return [S[i][1], t - S[i][0], i, (S[i + 1] ? S[i + 1][0] : this.dur) - S[i][0]] }
  // sound, mirroring the timeline below
  sounds(t) { const E = (u) => { u = Math.min(1, Math.max(0, u)); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }, P = (x) => (x - 960) / 1400
    this.sfxOnce('rip', t > 0.05, (S) => S.whoosh(1.0, -0.2, 0.2, 0.5)); this.sfxOnce('rul', t > 0.1, (S) => S.tick())
    for (let i = 0; i < 54; i++) { const a = -Math.PI / 2 + i / 54 * Math.PI * 2, x = 900 + Math.cos(a) * 330; this.sfxOnce('tk' + i, t > 0.6 + i * 0.012, (S) => S.tick(0.6)); if (this.lit.has(i)) this.sfxOnce('lit' + i, t > 1.0 + i * 0.02, (S) => S.land('bad', P(x))) }
    this.sfxOnce('tri', t > 0.8, (S) => S.riser(1.0)); this.sfxOnce('lock', t >= 1.8, (S) => { S.impact(0.6); S.pop(1) })
    if (t > 1.8) this.sfxCount('ping', Math.floor(t * 1.2))
    this.sfxOnce('rib', t > 1.6, (S) => S.whoosh(0.8, -0.7, 0.7, 0.7)); this.sfxOnce('cvb', t > 1.4, (S) => S.pop(0.9, P(1645)))
    this.sfxCount('cve', Math.round(60 * E((t - 1.5) / 1.3))); this.sfxOnce('cvd', t >= 2.8, (S) => S.land('bad', P(1645))) }
  draw(t) { this.sounds(t);
    const g = this.g; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, W, H)
    // concentric rings ripple out from the middle, each its own dash and spin
    for (let k = 0; k < 30; k++) { const r = 46 + k * 17, u = seg(t, 0.05 + k * 0.025, 0.4 + k * 0.025); if (u <= 0) continue; const d = hash(k, 3)
      g.strokeStyle = k % 7 === 3 ? 'rgba(84,212,131,0.6)' : `rgba(200,200,200,${0.1 + 0.2 * d})`; g.lineWidth = k % 7 === 3 ? 1.6 : 1
      if (d > 0.55) g.setLineDash([2 + d * 6, 4 + d * 10]); g.lineDashOffset = t * (d - 0.5) * 60; g.beginPath(); g.arc(CX, CY, r * ex(u), 0, Math.PI * 2); g.stroke(); g.setLineDash([]) }
    // the tick ring: 54 apps, the 20 with secrets lit, a sweep passing over them
    const TR = 330, sw = (t * 0.9) % (Math.PI * 2)
    for (let i = 0; i < 54; i++) { const a = -Math.PI / 2 + i / 54 * Math.PI * 2, on = this.lit.has(i) && t > 1.0 + i * 0.02, near = Math.abs(((a - sw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) > Math.PI - 0.15
      const L = on ? 26 : 12, c = Math.cos(a), s = Math.sin(a); g.strokeStyle = on ? GREEN : near ? PAPER : STEEL; g.lineWidth = on ? 4 : 2
      if (t > 0.6 + i * 0.012) { g.beginPath(); g.moveTo(CX + c * TR, CY + s * TR); g.lineTo(CX + c * (TR + L), CY + s * (TR + L)); g.stroke() } }
    g.strokeStyle = 'rgba(84,212,131,0.35)'; g.lineWidth = 30; g.beginPath(); g.arc(CX, CY, TR + 14, sw - 0.15, sw); g.stroke()
    if (t > 1.2) { this.text(typed2('20 of 54 apps', t, 1.2), CX + 255, CY - 285, 22, GREEN, 700); this.text(typed2('had secrets', t, 1.5), CX + 255, CY - 258, 16, MUTED) }
    // the triangle comes down, spins and locks on the middle; crosshair ticks close in
    const lu = ease(seg(t, 0.8, 1.8)), tri = 70 + 160 * (1 - lu), rot = (1 - lu) * 2.4 + Math.sin(t * 1.3) * 0.02
    g.save(); g.translate(CX, CY - 120 * (1 - lu)); g.rotate(rot); g.strokeStyle = lu >= 1 ? GREEN : PAPER; g.lineWidth = 2.5; g.beginPath()
    for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 3; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * tri, Math.sin(a) * tri) } g.closePath(); g.stroke(); g.restore()
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, r0 = 110 + 140 * (1 - lu); g.strokeStyle = PAPER; g.lineWidth = 2; g.beginPath(); g.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0); g.lineTo(CX + Math.cos(a) * (r0 + 26), CY + Math.sin(a) * (r0 + 26)); g.stroke() }
    if (lu >= 1) { const p = (t * 1.2) % 1; this.ring(CX, CY, 20 + p * 120, GREEN, (1 - p) * 0.6, 1.5); this.text('locked', CX + 110, CY - 46, 18, GREEN, 700); this.text(typed2('app 05 / 54 · name held back', t, 1.9), CX + 110, CY - 22, 15, SOFT) }
    // the ribbon: the 20 apps on a twisting band in perspective, sorted back to front
    const ru = ex(seg(t, 1.6, 2.6)), P = []
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2 + t * 0.35, R = 560, z = Math.sin(a), y = Math.sin(a) * 395 * ru + Math.cos(a * 3 + t * 0.6) * 18, x = Math.cos(a) * R * ru, sc = 0.72 + 0.4 * (z + 1) / 2
      P.push({ i, x: CX + x, y: CY + y, z, sc, tw: Math.sin(a * 2 + t) * 0.5 }) }
    P.sort((a, b) => a.z - b.z); let best = null
    for (const p of P) { if (ru <= 0) break; const w = 150 * p.sc, h = 64 * p.sc, al = 0.35 + 0.65 * (p.z + 1) / 2; g.save(); g.translate(p.x, p.y); g.transform(1, p.tw * 0.25, 0, 1 - Math.abs(p.tw) * 0.3, 0, 0); g.globalAlpha = al * ru
      g.fillStyle = 'rgba(14,18,16,0.95)'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = p.z > 0.6 ? GREEN : STEEL; g.lineWidth = 1.5; g.strokeRect(-w / 2, -h / 2, w, h)
      g.fillStyle = p.z > 0.6 ? GREEN : '#2c2c2c'; g.fillRect(-w / 2, -h / 2, w, 14 * p.sc); this.text(`secrets ${SECRETS[p.i]}`, -w / 2 + 8 * p.sc, 4 * p.sc, 17 * p.sc, PAPER, 700); this.text('name held back', -w / 2 + 8 * p.sc, 22 * p.sc, 11 * p.sc, MUTED)
      g.restore(); g.globalAlpha = 1; if (!best || p.z > best.z) best = p }
    if (best) this.front = [best.x, best.y]
    // the readout, bottom right
    const bu = ex(seg(t, 1.4, 1.9)); if (bu > 0) { const bx = 1480, by = 790; g.globalAlpha = bu; g.strokeStyle = GREEN; g.lineWidth = 1.5; g.strokeRect(bx, by, 330, 120)
      this.text('known CVEs', bx + 14, by + 20, 16, GREEN, 700); const n = Math.round(1168 * ease(seg(t, 1.5, 2.8))); this.text(n.toLocaleString('en-US'), bx + 14, by + 64, 46, PAPER, 700)
      this.text('across 32 apps · 583 critical or high', bx + 14, by + 102, 13, MUTED); g.globalAlpha = 1 }
    // rulers, left edge
    for (let k = 0; k < 50; k++) { const y = 120 + ((k * 17 + t * 50) % 850); g.fillStyle = k % 5 ? '#333' : SOFT; g.fillRect(70, y, k % 5 ? 8 : 16, 1.5) } g.fillStyle = GREEN; g.fillRect(96, 120, 2, 850 * ex(seg(t, 0.1, 0.7)))
  }
}
function typed2(s, t, t0, cps = 30) { return s.slice(0, Math.max(0, Math.floor((t - t0) * cps))) }
