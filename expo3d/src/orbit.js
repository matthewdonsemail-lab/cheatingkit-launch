// The orbit diagram (after GMUNK's TRON: Ares computer-vision reel, 0:38-0:43): nodes wrapped in rings, dotted arcs and
// orbits, joined by straight lines and wired to data panels on the left; rulers and a readout on the right; the layout
// shifts, then the whole plane tilts into perspective and glows. Site greens.
// Data from CyberKit data/cyberkit.db (2026-12-17): the six apps with the most secrets (54, 38, 32, 27, 19, 19 of 238),
// 20 of 54 apps with secrets. No names: every app is "name held back".
import * as THREE from 'three/webgpu'
import { FlatShot } from './flat.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', STEEL = '#484848'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
const lerp = (a, b, u) => a + (b - a) * u
const APPS = [54, 38, 32, 27, 19, 19], HIGH = [0, 17, 19, 6, 16, 1]
// two layouts the constellation moves between: [x, y] per app node, then the hub
const L1 = [[860, 250], [1010, 330], [890, 470], [1060, 560], [930, 700], [1130, 230], [960, 450]]
const L2 = [[900, 210], [1150, 300], [830, 520], [1110, 600], [980, 760], [1240, 420], [1000, 470]]

export class OrbitShot extends FlatShot {
  constructor() {
    super(); this.dur = 10.6
    // draw at 2x so text stays sharp in the close-ups
    this.cv.width = W * 2; this.cv.height = H * 2; this.tex.dispose(); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8
    // a perspective camera for the tilt: at this distance the plane exactly fills the frame
    const fov = 35; this.camera = new THREE.PerspectiveCamera(fov, W / H, 10, 20000); this.D = (H / 2) / Math.tan((fov / 2) * Math.PI / 180); this.camera.position.set(0, 0, this.D)
    this.plane = this.scene.children[0]; this.plane.material.map = this.tex; this.plane.material.needsUpdate = true
  }
  // a ring: solid or dotted, drawn on over u, rotating
  arc(x, y, r, u, dotted, t, col = GREEN, lw = 1.6, a = 0.9) { if (u <= 0) return; const g = this.g, st = hash(x, r) * 6.28 + t * (hash(r, y) - 0.5) * 0.8
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; if (dotted) g.setLineDash([2, 6]); g.beginPath(); g.arc(x, y, r, st, st + Math.PI * 2 * ease(u)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1 }
  line(x0, y0, x1, y1, u, col = GREEN, lw = 1.3, a = 0.8) { if (u <= 0) return; const g = this.g; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, u), lerp(y0, y1, u)); g.stroke(); g.globalAlpha = 1 }
  draw(t) {
    const g = this.g; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, W, H)
    const v = g.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, 1150); v.addColorStop(0, 'rgba(84,212,131,0.05)'); v.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = v; g.fillRect(0, 0, W, H)
    // the layout eases from L1 to L2 and back, the nodes also drift a little
    const m = ease(seg(t, 2.6, 3.6)) * (1 - ease(seg(t, 6.2, 7.2)))
    const P = L1.map((p, i) => [lerp(p[0], L2[i][0], m) + Math.sin(t * 0.7 + i) * 6, lerp(p[1], L2[i][1], m) + Math.cos(t * 0.6 + i * 2) * 5]), hub = P[6]; this.P = P
    // left: a tick strip and the data panels, one per app
    for (let k = 0; k < 60; k++) { const y = 120 + k * 14; g.fillStyle = k % 6 ? '#2e2e2e' : '#5c5c5c'; g.fillRect(96, y, k % 6 ? 8 : 16, 1.5) }
    g.fillStyle = '#1f3a2a'; g.fillRect(122, 150 + ((t * 40) % 700), 4, 60)
    const rows = APPS.map((n, i) => [190, 170 + i * 122])
    rows.forEach(([x, y], i) => { const t0 = 0.15 + i * 0.12, u = ex(seg(t, t0, t0 + 0.35)); if (u <= 0) return; const sx = x - 30 * (1 - u)
      g.globalAlpha = u; g.fillStyle = GREEN; g.fillRect(sx, y - 12, 210 * ex(seg(t, t0, t0 + 0.25)), 22); this.text(`app · secrets ${APPS[i]}`, sx + 8, y, 15, '#0c0c0c', 700)
      ;[`name held back`, `${HIGH[i]} high · ${APPS[i] - HIGH[i]} low`, `static analysis`].forEach((s, k) => { if (t > t0 + 0.2 + k * 0.08) { g.fillStyle = k ? STEEL : MUTED; g.fillRect(sx, y + 22 + k * 18, 6, 6); this.text(s.slice(0, Math.floor((t - t0 - 0.2 - k * 0.08) * 40)), sx + 14, y + 25 + k * 18, 13, k ? MUTED : SOFT) } })
      // the chevron connector
      g.strokeStyle = GREEN; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx - 34, y - 14); g.lineTo(sx - 18, y); g.lineTo(sx - 34, y + 14); g.stroke(); g.globalAlpha = 1 })
    // wires: each panel row to its node, each node to the hub
    P.slice(0, 6).forEach((p, i) => { const t0 = 0.7 + i * 0.15, [rx, ry] = rows[i]; this.line(rx + 214, ry, p[0], p[1], ease(seg(t, t0, t0 + 0.6)), GREEN, 1.2, 0.65)
      this.line(p[0], p[1], hub[0], hub[1], ease(seg(t, t0 + 0.4, t0 + 1.0)), PAPER, 1, 0.45)
      // a packet running in along each wire
      if (t > t0 + 0.6) { const q = (t * 0.6 + i * 0.17) % 1; g.fillStyle = GREEN; g.fillRect(lerp(rx + 214, p[0], q) - 2, lerp(ry, p[1], q) - 2, 4, 4) } })
    // node to node: the triangles between them
    ;[[0, 1], [1, 3], [0, 2], [2, 4], [3, 5], [1, 5], [2, 3]].forEach(([a, b], k) => this.line(P[a][0], P[a][1], P[b][0], P[b][1], ease(seg(t, 1.5 + k * 0.12, 2.1 + k * 0.12)), k % 2 ? GREEN : SOFT, 1, 0.5))
    // nodes: a core, rings (solid and dotted), orbits sized by the count, satellites
    P.slice(0, 6).forEach((p, i) => { const t0 = 1.0 + i * 0.15, u = seg(t, t0, t0 + 0.8); if (u <= 0) return; const [x, y] = p, n = APPS[i], R = 30 + n * 2.4
      const core = 7 * back(seg(t, t0, t0 + 0.3), 3); g.fillStyle = PAPER; g.beginPath(); g.arc(x, y, core, 0, 7); g.fill(); this.arc(x, y, 14, u, false, t, PAPER, 1.6, 0.9)
      this.arc(x, y, R, u, i % 2 === 1, t, GREEN, 1.6, 0.85); this.arc(x + Math.cos(i) * R * 0.35, y + Math.sin(i * 2) * R * 0.3, R * 0.55, seg(t, t0 + 0.2, t0 + 1.0), true, t, GREEN, 1.2, 0.6)
      if (i < 3) this.arc(x, y, R * 1.6, seg(t, t0 + 0.3, t0 + 1.2), true, t, SOFT, 1, 0.4)
      // a satellite riding its orbit, a ping on a beat
      const sa = t * (0.6 + i * 0.13) + i; g.fillStyle = GREEN; g.fillRect(x + Math.cos(sa) * R - 3, y + Math.sin(sa) * R - 3, 6, 6)
      const ph = (t * 0.9 + i * 0.31) % 1; this.ring(x, y, 10 + ph * R * 0.9, GREEN, (1 - ph) * 0.5 * u, 1.2)
      if (u > 0.4) this.text(String(n), x + 16, y - 16, 15, GREEN, 700) })
    // the hub: what they add up to
    if (t > 1.6) { const u = seg(t, 1.6, 2.4), [x, y] = hub; this.arc(x, y, 150, u, true, t, GREEN, 1.4, 0.6); this.arc(x, y, 112, u, false, t, PAPER, 1, 0.35); this.arc(x, y, 24, u, false, t, PAPER, 2, 0.9)
      g.fillStyle = GREEN; g.beginPath(); g.arc(x, y, 9 * back(seg(t, 1.6, 1.9), 3), 0, 7); g.fill(); if (u > 0.5) { this.text('238', x + 30, y - 12, 22, PAPER, 700); this.text('secrets', x + 30, y + 12, 14, MUTED) } }
    // tiny degree labels and dots strewn about
    for (let k = 0; k < 14; k++) { if (t < 1.2 + k * 0.1) continue; const x = 760 + hash(k, 1) * 640, y = 160 + hash(k, 2) * 700; g.fillStyle = k % 3 ? MUTED : GREEN; g.fillRect(x, y, 4, 4); if (k % 2) this.text(`${Math.floor(hash(k, 3) * 90)}°`, x + 8, y + 2, 11, MUTED) }
    // right: two rulers with moving ticks and markers
    ;[1560, 1720].forEach((rx, j) => { g.fillStyle = j ? STEEL : GREEN; g.fillRect(rx, 110, 2, 760 * ex(seg(t, 0.2 + j * 0.2, 0.8 + j * 0.2)))
      for (let k = 0; k < 40; k++) { const y = 110 + ((k * 19 + t * (j ? -40 : 55)) % 760 + 760) % 760; g.fillStyle = k % 5 ? '#3c3c3c' : SOFT; g.fillRect(rx - (j ? -6 : 14), y, k % 5 ? 6 : 12, 1.5) }
      for (let k = 0; k < 4; k++) { const y = 260 + k * 130 + Math.sin(t * 1.2 + k + j) * 16; g.save(); g.translate(rx + 26, y); g.rotate(Math.PI / 4); g.strokeStyle = GREEN; g.lineWidth = 1.5; g.strokeRect(-4, -4, 8, 8); g.restore() } })
    // the readout: apps with secrets, of all analysed
    const ru = ex(seg(t, 0.9, 1.4)); if (ru > 0) { const bx = 1250, by = 800; g.globalAlpha = ru; g.strokeStyle = GREEN; g.lineWidth = 1.5; g.strokeRect(bx, by, 290, 98)
      this.text('apps with secrets', bx + 12, by + 18, 15, GREEN, 700); g.fillStyle = GREEN; g.fillRect(bx + 10, by + 36, 168 * ex(seg(t, 1.1, 1.5)), 52)
      const n = Math.round(20 * ease(seg(t, 1.2, 2.2))); this.text(String(n).padStart(2, '0'), bx + 22, by + 63, 44, '#0c0c0c', 700); this.text('/ 54', bx + 194, by + 66, 26, PAPER, 700); g.globalAlpha = 1 }
  }
  // the cut list: a wide build, then tilted close-ups that read one thing each, then a wide tilt to finish.
  // target: a canvas point (or a node), rot: the plane's tilt, dir: the camera's offset direction (~50 deg off the plane)
  shotAt(t) { const S = [
      [0.0, null],
      [2.2, { at: () => [300, 196], rot: [-0.9, -0.35], dir: [0.25, -0.05], d: 0.2, label: 'panel' }],
      [3.4, { at: () => this.P[0], rot: [-0.85, 0.3], dir: [-0.2, -0.08], d: 0.17, label: '54' }],
      [4.5, { at: () => [this.P[6][0] + 40, this.P[6][1]], rot: [-0.95, -0.25], dir: [0.15, -0.1], d: 0.16, label: 'hub' }],
      [5.7, { at: () => [1395, 849], rot: [-0.8, 0.35], dir: [-0.22, -0.06], d: 0.2, label: 'readout' }],
      [6.9, { at: () => this.P[2], rot: [-0.9, -0.4], dir: [0.25, -0.04], d: 0.18, label: '32' }],
      [8.0, { at: () => [960, 470], rot: [-0.8, -0.38], dir: [0.18, -0.06], d: 0.64, wide: true }]]
    let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k][0]) i = k; return [S[i][1], t - S[i][0], i, (S[i + 1] ? S[i + 1][0] : this.dur) - S[i][0]] }
  update(t) {
    this.draw(t); this.tex.needsUpdate = true
    const [c, since, ci, len] = this.shotAt(t), u = since / len
    if (!c) { // the wide build: flat and front on, with the measured drift
      this.plane.rotation.set(0, 0, 0); this.camera.position.set(Math.sin(t * 0.37) * 6, Math.sin(t * 0.29) * 5, this.D * (1 - 0.05 * (1 - Math.exp(-t / 0.25)) - 0.012 * t)); this.camera.lookAt(0, 0, 0)
      return { focus: 10, range: 1e6, bokeh: 0, flare: 0, cutAge: since, cutIndex: 0, invert: 0, tear: 0, final: false, expo: 0, block: 0 } }
    this.plane.rotation.set(c.rot[0], 0, c.rot[1]); this.plane.updateMatrixWorld()
    // track the target, drift along a little and push in slowly through the cut (punch on the cut, then creep)
    const [cx, cy] = c.at(), tgt = this.plane.localToWorld(new THREE.Vector3(cx - W / 2 + 40 * u, H / 2 - cy, 0))
    const dist = this.D * c.d * (1 - 0.06 * (1 - Math.exp(-since / 0.2)) - 0.1 * u), dir = new THREE.Vector3(c.dir[0], c.dir[1], 1).normalize()
    this.camera.position.copy(tgt).addScaledVector(dir, dist).add(new THREE.Vector3(Math.sin(t * 0.37) * 3, Math.sin(t * 0.29) * 2, 0)); this.camera.lookAt(tgt)
    const hit = Math.max(0, 1 - since / 0.12)
    if (window.__sfxLive && window.__sfx && (this._oc ?? 0) !== ci) { window.__sfx.whoosh(0.3, -0.4, 0.4, 0.6); window.__sfx.impact(0.45) } this._oc = ci
    return { focus: dist, range: c.wide ? 650 : 160, bokeh: c.wide ? 0.55 : 0.8, flare: hit * 0.4, cutAge: since, cutIndex: ci, invert: 0, tear: hit * 0.45, final: false, expo: 0, block: clamp01((t - (this.dur - 0.8)) / 0.7) }
  }
}
