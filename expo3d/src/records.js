// The records scene (after Territory Studio's Blade Runner 2049 screen graphics: slanted record screens, glyph walls,
// "RECORD INCOMPLETE"): a wall of record cards, one per app, filling in field by field, cut as tilted close-ups that read
// one field at a time, then a wide tilt. Uses the orbit scene's tilt camera and cut list.
// Data from CyberKit data/cyberkit.db (2026-12-18), the twelve apps with the most secrets, no names:
// [secrets, of them high severity, known CVEs, installer MB]; all Windows installers.
import { OrbitShot } from './orbit.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', STEEL = '#484848'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const REC = [[54, 0, 21, 347.5], [38, 17, 22, 358.0], [32, 19, 0, 315.7], [27, 6, 2, 340.9], [19, 16, 398, 254.3], [19, 1, 21, 124.2],
  [10, 1, 21, 166.7], [8, 4, 111, 276.6], [8, 0, 65, 313.3], [6, 6, 0, 66.9], [4, 4, 21, 169.6], [2, 2, 22, 178.1]]
const card = (i) => [100 + (i % 3) * 590, 104 + Math.floor(i / 3) * 236, 550, 212]

export class RecordsShot extends OrbitShot {
  constructor() { super(); this.dur = 10.4 }
  shotAt(t) { const S = [
      [0.0, null],
      [2.1, { at: () => [card(0)[0] + 270, card(0)[1] + 100], rot: [-0.9, -0.3], dir: [0.22, -0.05], d: 0.2 }],          // the blocked photo, the held-back name
      [3.2, { at: () => [card(0)[0] + 400, card(0)[1] + 120], rot: [-0.85, 0.32], dir: [-0.2, -0.06], d: 0.17 }],       // secrets 54
      [4.3, { at: () => [card(4)[0] + 400, card(4)[1] + 150], rot: [-0.95, -0.25], dir: [0.16, -0.08], d: 0.17 }],      // known CVEs 398
      [5.4, { at: () => [card(1)[0] + 400, card(1)[1] + 120], rot: [-0.82, 0.36], dir: [-0.22, -0.05], d: 0.18 }],      // 38, 17 high
      [6.5, { at: () => [card(0)[0] + 290, card(0)[1] + 190], rot: [-0.9, -0.38], dir: [0.24, -0.04], d: 0.16 }],       // the status: record incomplete -> name held back
      [7.7, { at: () => [960, 520], rot: [-0.8, -0.36], dir: [0.18, -0.06], d: 0.66, wide: true }]]
    let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k][0]) i = k; return [S[i][1], t - S[i][0], i, (S[i + 1] ? S[i + 1][0] : this.dur) - S[i][0]] }
  draw(t) {
    const g = this.g; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, W, H)
    // the glyph wall behind: dim columns of tiny marks, scrolling
    g.font = '400 9px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textBaseline = 'top'
    for (let c = 0; c < 96; c++) { const x = c * 20 + 4, off = (t * (8 + hash(c, 2) * 20)) % 12
      for (let r = -1; r < 92; r++) { const k = hash(c, r + Math.floor(t * (1 + hash(c, 1) * 3))); if (k < 0.45) continue; g.fillStyle = k > 0.97 ? 'rgba(84,212,131,0.5)' : 'rgba(120,120,120,0.16)'; g.fillText(k > 0.8 ? '·' : String.fromCharCode(48 + Math.floor(k * 42)), x, r * 12 + off) } }
    REC.forEach(([sec, hi, cve, mb], i) => {
      const [x, y, w, h] = card(i), t0 = 0.15 + i * 0.09, u = ex(seg(t, t0, t0 + 0.35)); if (u <= 0) return
      const fl = t < t0 + 0.4 && hash(i, Math.floor(t * 30)) < 0.4 ? 0.4 : 1, yy = y + 18 * (1 - u); g.globalAlpha = u * fl
      g.fillStyle = 'rgba(14,16,15,0.92)'; g.fillRect(x, yy, w, h); g.strokeStyle = i === 0 ? GREEN : STEEL; g.lineWidth = 1.5; g.strokeRect(x, yy, w, h)
      g.fillStyle = i === 0 ? GREEN : '#2a2a2a'; g.fillRect(x, yy, w, 26); this.text(`RECORD ${String(i + 1).padStart(2, '0')} / 54`, x + 10, yy + 13, 14, i === 0 ? '#0c0c0c' : SOFT, 700)
      this.text('static analysis', x + w - 10, yy + 13, 12, i === 0 ? '#0c0c0c' : MUTED, 400, 'right')
      // the "photo": the app's window, de-resolved to flat blocks
      const px = x + 14, py = yy + 40, ps = 150; for (let by = 0; by < 6; by++) for (let bx = 0; bx < 6; bx++) { const v = 30 + hash(i * 37 + bx, by) * 70; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(px + bx * 25, py + by * 25, 24, 24) }
      g.strokeStyle = GREEN; g.lineWidth = 1; g.strokeRect(px, py, ps, ps); if (t > t0 + 0.5) { const sy = py + ((t * 120 + i * 30) % ps); g.fillStyle = 'rgba(84,212,131,0.5)'; g.fillRect(px, sy, ps, 2) }
      // the fields type on one after another
      const F = [['name', '██████████', MUTED], ['platform', 'windows', SOFT], ['installer', `${mb} mb`, SOFT], ['secrets', `${sec}`, PAPER], ['high severity', `${hi}`, hi ? GREEN : SOFT], ['known CVEs', `${cve}`, cve > 100 ? GREEN : SOFT]]
      F.forEach(([k, v, col], j) => { const tf = t0 + 0.45 + j * 0.13; if (t < tf) return; const fy = yy + 50 + j * 22, n = Math.floor((t - tf) * 40)
        this.text(k, px + ps + 18, fy, 13, MUTED); const vs = v.slice(0, n); this.text(vs, px + ps + 150, fy, j >= 3 ? 17 : 14, col, j >= 3 ? 700 : 400)
        if (vs.length < v.length) { g.fillStyle = GREEN; g.fillRect(px + ps + 150 + this.tw(vs, j >= 3 ? 17 : 14, j >= 3 ? 700 : 400) + 2, fy - 7, 8, 14) } })
      // status chip: record incomplete (blinking), then name held back
      const ts = t0 + 1.4, held = t > ts + 1.6 + i * 0.05; if (t > ts) { const blink = held || Math.floor(t * 3) % 2 === 0, s = held ? 'NAME HELD BACK' : 'RECORD INCOMPLETE'
        g.strokeStyle = held ? GREEN : SOFT; g.lineWidth = 1.5; g.strokeRect(px + ps + 18, yy + h - 34, 196, 24); if (held) { g.fillStyle = 'rgba(84,212,131,0.14)'; g.fillRect(px + ps + 18, yy + h - 34, 196, 24) }
        if (blink) this.text(s, px + ps + 28, yy + h - 22, 13, held ? GREEN : PAPER, 700) }
      g.globalAlpha = 1 })
    // a frame readout along the bottom edge
    this.text(`records ${String(Math.min(12, Math.floor(seg(t, 0.15, 1.3) * 12))).padStart(2, '0')} of 20 with secrets · names held back`, 100, 1062, 14, MUTED)
  }
}
