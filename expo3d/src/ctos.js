// The demonstration beat, told as events (after the reference reference/yt_scyA9cnbja4: things get tagged, build
// themselves, transform into the next idea, and the camera cuts to look at each event). White line work on black,
// green only for findings. Facts from CyberKit data/cyberkit.db (2026-12-17): 54 installers analysed; secrets in 20 of
// them, 238 in total, per app = SECRETS. No company names, keys, paths or methods anywhere.
//   S1 0-3      "54" slams in on slats
//   S2 3-8.6    the grid draws itself; the 54 apps rise as wireframe buildings, each gets a catalogue mark
//   S3 8.6-     a scan line runs across; a tracker flicks onto each app: "clean" (grey) or "secrets N" (green, beam);
//               the camera cuts in on the two biggest findings and tracks their labels word by word
//   S4          the clean apps sink; the 20 findings slide into a row and become the bar chart; "238" counts up
//   S5          a pixel card flies out of each bar toward the camera; each is covered: names held back
//   S6          block reveal out
// (the previous fly-through version is kept as ctos_v1_flythrough.js.txt)
import * as THREE from 'three/webgpu'
import { C, hash, clamp01, outCubic, inOutCubic, outBack } from './look.js'
import { Tracker } from './trackers.js'
import { WorldFill } from './worldfill.js'
import { Atmos } from './atmos.js'
import { FieldFX } from './fieldfx.js'

const SECRETS = [54, 38, 32, 27, 19, 19, 10, 8, 8, 6, 4, 2, 2, 2, 2, 1, 1, 1, 1, 1]
const FOV = 30, D0 = 540 / Math.tan((FOV / 2) * Math.PI / 180)
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const lerp = (a, b, u) => a + (b - a) * u
const v3 = (x, y, z) => new THREE.Vector3(x, y, z)
const CITY = v3(0, 0, -20000)

function textTex(str, px, { weight = 700, color = '#fafafa', pad = 16 } = {}) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); g.font = `${weight} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  const w = Math.ceil(g.measureText(str).width) + pad * 2, h = Math.ceil(px * 1.25) + pad * 2; cv.width = w; cv.height = h
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const T = { tex: t, w, h, cv, g, px, weight, color, pad }
  drawText(T, str); return T
}
function drawText(T, str, color) { const { g, cv, px, weight, pad } = T; g.clearRect(0, 0, cv.width, cv.height); g.font = `${weight} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.fillStyle = color || T.color; g.textBaseline = 'middle'; g.fillText(str, pad, cv.height / 2); T.tex.needsUpdate = true }
const flat = (w, h, hex, o = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: o, depthTest: false, depthWrite: false, fog: false }))
class LiveText { constructor(maxStr, px, opts = {}) { this.T = textTex(maxStr, px, opts); this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(this.T.w, this.T.h), new THREE.MeshBasicMaterial({ map: this.T.tex, transparent: true, depthTest: false, depthWrite: false, fog: false })); this.mesh.renderOrder = 50; this.cur = null; this.col = null }
  set(str, color) { if (str === this.cur && color === this.col) return; this.cur = str; this.col = color; drawText(this.T, str, color) } }
class SlatText {
  constructor(str, px, n = 12) { const T = textTex(str, px); this.group = new THREE.Group(); this.slices = []
    for (let i = 0; i < n; i++) { const tx = T.tex.clone(); tx.repeat.set(1, 1 / n); tx.offset.set(0, i / n); tx.needsUpdate = true
      const m = new THREE.Mesh(new THREE.PlaneGeometry(T.w, T.h / n), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false })); m.position.y = -T.h / 2 + (i + 0.5) * (T.h / n); m.renderOrder = 50; this.group.add(m); this.slices.push(m) } }
  update(t, inAt, outAt) { this.group.visible = t >= inAt && t < outAt + 0.3
    this.slices.forEach((m, i) => { const di = (hash(i, 3) - 0.5) * 2, a = ex(seg(t, inAt + hash(i, 4) * 0.12, inAt + 0.45 + hash(i, 4) * 0.12)), b = seg(t, outAt, outAt + 0.25)
      m.position.x = di * 1400 * (1 - Math.floor(a * 6) / 6) + (b > 0 ? Math.sign(di || 1) * 2200 * b * b : 0) }) }
}
// a small catalogue mark: four corner ticks + a short mono tag, always facing the camera, constant screen size
class Mark {
  constructor(text) { this.group = new THREE.Group(); this.br = new THREE.Group(); const s = 60, L = 16
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h = flat(L, 2.5, C.paper), v = flat(2.5, L, C.paper); h.position.set(sx * (s / 2 - L / 2), sy * s / 2, 0); v.position.set(sx * s / 2, sy * (s / 2 - L / 2), 0); this.br.add(h, v) }
    this.group.add(this.br); this.tag = new LiveText('secrets 000', 22, { weight: 400 }); this.tag.mesh.position.set(s / 2 + 70, s / 2 - 10, 0); this.group.add(this.tag.mesh); this.tag.set(text)
    this.group.traverse((o) => (o.renderOrder = 45)) }
  setColor(hex) { this.br.children.forEach((q) => q.material.color.set(hex)) }
}

export class CtosShot {
  constructor(atlas, cfg) {
    this.cfg = cfg
    const S = (this.scene = new THREE.Scene()); S.background = new THREE.Color(C.ink); S.fog = new THREE.FogExp2(0x070c09, 0.00011)
    this.camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 10, 40000); S.add(this.camera)
    const line = (hex, o = 1) => new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: o })
    // S1
    this.big54 = new SlatText('54', 520); S.add(this.big54.group); this.big54.group.position.set(0, 60, 0)
    this.cap1 = new LiveText('desktop apps, taken apart', 46, { weight: 400, color: '#aeaeae' }); this.cap1.mesh.position.set(0, -260, 0); S.add(this.cap1.mesh)
    // S2: grid floor (lines draw outward from the centre)
    this.city = new THREE.Group(); this.city.position.copy(CITY); S.add(this.city)
    // the world never ends: far grid, background city, data panels in the sky; plus the shared atmosphere and hairline field
    this.fill = new WorldFill(); this.city.add(this.fill.group)
    this.atmos = new Atmos(S, this.camera, atlas)
    this.atmos.beams.forEach((b) => { b.m.position.add(CITY).add(v3(0, 300, 600)); b.x += CITY.x; b.y += 300 }); this.atmos.motes.position.copy(CITY).add(v3(0, 400, 900))
    this.fx = new FieldFX(26); this.fxg = new THREE.Group(); this.fxg.add(this.fx.mesh); this.fxg.position.set(0, 700, -2600); this.fxg.scale.setScalar(1.6); this.city.add(this.fxg)
    this.grid = []; for (let i = -20; i <= 20; i++) for (const ax of [0, 1]) { const g = new THREE.BufferGeometry().setFromPoints([v3(0, 0, 0), v3(0, 0, 0)]), l = new THREE.Line(g, line(0x3a3a3a)); this.city.add(l); this.grid.push({ l, i, ax }) }
    // the 54 apps
    const order = Array.from({ length: 54 }, (_, i) => i).sort((a, b) => hash(a, 77) - hash(b, 77)); const greenIdx = order.slice(0, 20)
    this.blds = Array.from({ length: 54 }, (_, i) => {
      const c = i % 9, r = Math.floor(i / 9), x = (c - 4) * 290 + (hash(i, 1) - 0.5) * 60, z = (r - 2.5) * 300 + (hash(i, 2) - 0.5) * 60
      const gi = greenIdx.indexOf(i), h = 120 + hash(i, 3) * 300, w = 110 + hash(i, 4) * 50
      const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0)
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), line(C.paper, 0.8)); edges.position.set(x, 0, z); edges.scale.set(w, 0.001, w); this.city.add(edges)
      const beam = flat(1.6, 1, C.green); beam.material.depthTest = true; beam.material.fog = true; this.city.add(beam)
      const node = new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), new THREE.MeshBasicMaterial({ color: C.green })); this.city.add(node)
      const mark = new Mark(`app ${String(i + 1).padStart(2, '0')}`); S.add(mark.group)
      return { i, x, z, h, w, gi, edges, beam, node, mark, rise: 3.5 + Math.hypot(c - 4, r - 2.5) * 0.28 + hash(i, 5) * 0.3 }
    })
    this.find = greenIdx.map((i) => this.blds[i])
    this.scanA = 8.8; this.scanB = 15.2
    this.blds.forEach((b) => (b.scanAt = lerp(this.scanA, this.scanB, (b.x + 1450) / 2900)))
    // the two close-ups: the biggest findings whose scans are far enough apart
    const big = [...this.find].sort((a, b) => a.gi - b.gi); this.cu = [big[0]]; for (const b of big.slice(1)) if (Math.abs(b.scanAt - this.cu[0].scanAt) > 2.9) { this.cu.push(b); break }
    this.cu.sort((a, b) => a.scanAt - b.scanAt)
    this.heroT = this.cu.map((b) => { const pos = v3(b.x - 60, b.h + 190, b.z).add(CITY); const tr = new Tracker({ pos, size: 150, name: 'secrets', value: String(SECRETS[b.gi]), lit: true, at: b.scanAt + 0.05 }); S.add(tr.group); return tr })
    // the scan line (floor line along z + two faint uprights)
    this.scan = new THREE.Group(); const sl = flat(4, 2200, C.paper); sl.rotation.x = -Math.PI / 2; sl.material.depthTest = true; sl.material.fog = true; this.scan.add(sl)
    for (const z of [-1100, 1100]) { const u = flat(2, 900, C.paper, 0.5); u.position.set(0, 450, z); u.material.depthTest = true; this.scan.add(u) }
    this.city.add(this.scan)
    // S4: the chart (the findings become bars) + count
    this.rowAt = 17.0; this.find.forEach((b) => { const rank = b.gi; b.rowX = -1330 + rank * 140; b.rowH = 40 + SECRETS[b.gi] * 14 })
    this.count = new LiveText('000', 200); this.count.mesh.position.set(-260, 1150, 0); this.city.add(this.count.mesh)
    this.capC = new LiveText('exposed secrets across 20 apps', 34, { weight: 400, color: '#aeaeae' }); this.capC.mesh.position.set(-140, 1010, 0); this.city.add(this.capC.mesh)
    const top = this.find.find((b) => b.gi === 0); this.topT = new Tracker({ pos: v3(top.rowX - 40, top.rowH + 140, 0).add(CITY), size: 130, name: 'most', value: '54 in one app', lit: false, at: this.rowAt + 2.0 }); S.add(this.topT.group)
    // S5: pixel cards (abstract mosaics, no faces, no names) that fly out of the bars
    this.cardAt = 21.6
    this.cards = SECRETS.map((n, k) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d')
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = Math.floor(40 + hash(k * 31 + x, y) * 150); g.fillStyle = hash(k, x + y * 16) > 0.93 ? '#54d483' : `rgb(${v},${v},${v})`; g.fillRect(x, y, 1, 1) }
      const tx = new THREE.CanvasTexture(cv); tx.magFilter = THREE.NearestFilter; tx.colorSpace = THREE.SRGBColorSpace
      const card = new THREE.Group(); card.add(new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ map: tx })))
      card.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(214, 214)), line(C.paper)))
      const cov = new THREE.Group(); for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) if ((a + b) % 2 === 0) { const q = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 12.5), new THREE.MeshBasicMaterial({ color: C.mid })); q.position.set(-100 + a * 12.5 + 6.25, -100 + b * 12.5 + 6.25, 1); cov.add(q) }
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: C.dark })); bg.position.z = 0.5; cov.add(bg); card.add(cov)
      const to = v3((hash(k, 21) - 0.5) * 1700, 380 + (hash(k, 22) - 0.5) * 760, 1100 + hash(k, 23) * 900)
      this.city.add(card); return { card, cov, to, k, rot: v3((hash(k, 24) - 0.5) * 0.6, (hash(k, 25) - 0.5) * 0.9, (hash(k, 26) - 0.5) * 0.5) }
    })
    const mid = this.cards[7]; this.cardT = new Tracker({ pos: mid.to.clone().add(CITY).add(v3(-60, 170, 0)), size: 140, name: 'names', value: 'held back', lit: true, at: this.cardAt + 2.4 }); S.add(this.cardT.group)
    this.dur = this.cardAt + 5.0
    this.cutList = this.makeCuts()
  }

  makeCuts() {
    const cuts = [[0, 'title'], [3.0, 'build'], [this.scanA - 0.2, 'track']]
    this.cu.forEach((b, k) => { cuts.push([b.scanAt - 0.12, 'hero', k]); cuts.push([b.scanAt + 2.6, 'track']) })
    cuts.push([this.rowAt - 0.4, 'chart'], [this.cardAt - 0.2, 'cards'])
    return cuts.sort((a, b) => a[0] - b[0]).filter((c, i, A) => !(i && A[i - 1][1] === 'track' && c[1] === 'track' && c[0] - A[i - 1][0] < 0.5))
  }

  shoot(t) {
    let ci = 0; for (let i = 0; i < this.cutList.length; i++) if (t >= this.cutList[i][0]) ci = i
    const [start, kind, arg] = this.cutList[ci], end = ci + 1 < this.cutList.length ? this.cutList[ci + 1][0] : this.dur, u = seg(t, start, end), into = t - start + 0.17
    let p, look, roll = 0
    const float = (k) => v3(k * (17 * Math.sin(t * 0.8) + 9 * Math.sin(t * 1.9 + 0.7)), k * (12 * Math.sin(t * 1.1) + 5 * Math.sin(t * 2.3 + 1.3)), 0)
    if (kind === 'title') { const e = inOutCubic(u); p = v3(0, 40, 2300 - 140 * e); look = v3(0, 20, 0) }
    else if (kind === 'build') { const e = inOutCubic(u), yaw = lerp(30, 8, e) * Math.PI / 180, dist = lerp(4200, 3000, e), hgt = lerp(2600, 900, e)
      p = v3(Math.sin(yaw) * dist, hgt, Math.cos(yaw) * dist).add(CITY); look = v3(0, lerp(0, 120, e), 0).add(CITY); roll = lerp(-6, -2, e) }
    else if (kind === 'track') { const sx = this.scanX(t); p = v3(sx - 900, 330, 1500).add(CITY); look = v3(sx + 150, 150, -100).add(CITY); roll = 4 }
    else if (kind === 'hero') { const tr = this.heroT[arg], f = tr.wordFocus(t), scale = Math.min(4.6, (0.5 * 1920) / (f.w + 70)) * (0.72 + 0.28 * ex(into / 0.4)) * (1 + 0.1 * f.push), d = D0 / scale
      p = v3(f.x + 30, f.y + 40, f.z + d); look = v3(f.x, f.y, f.z); roll = -5 + 2 * u }
    else if (kind === 'chart') { const e = inOutCubic(u); p = v3(lerp(-300, 200, e), lerp(1300, 1050, e), lerp(3300, 2900, e)).add(CITY); look = v3(-150, lerp(500, 560, e), 0).add(CITY); roll = lerp(3, 1, e)
      if (t > this.topT.at - 0.15) { const f = this.topT.wordFocus(t), sc = Math.min(3.2, (0.5 * 1920) / (f.w + 160)) * (0.7 + 0.3 * ex((t - this.topT.at + 0.15) / 0.5)), d = D0 / sc; p = v3(f.x + 40, f.y + 60, f.z + d); look = v3(f.x, f.y, f.z) } }
    else if (kind === 'cards') { const e = inOutCubic(u); p = v3(lerp(-100, 60, e), lerp(420, 380, e), lerp(3600, 2700, e)).add(CITY); look = v3(0, 380, 1000).add(CITY); roll = lerp(-7, -4, e)
      if (t > this.cardT.at - 0.15) { const f = this.cardT.wordFocus(t), sc = Math.min(3.4, (0.5 * 1920) / (f.w + 160)) * (0.7 + 0.3 * ex((t - this.cardT.at + 0.15) / 0.5)), d = D0 / sc; p = v3(f.x + 30, f.y + 40, f.z + d); look = v3(f.x, f.y, f.z) } }
    p.add(float(kind === 'hero' ? 0.15 : 0.4)); this.camera.position.copy(p); this.camera.up.set(0, 1, 0); this.camera.lookAt(look); this.camera.rotateZ(roll * Math.PI / 180)
    return { start, ci, p, look }
  }
  scanX(t) { return lerp(-1550, 1550, seg(t, this.scanA, this.scanB)) }

  update(t) {
    // anchor the near-lens foreground to this cut's opening pose, then shoot t
    let c0 = 0; for (const c of this.cutList) if (t >= c[0]) c0 = c[0]
    this.shoot(c0 + 1e-4); this.camera.updateMatrixWorld(true); this.atmos.anchor(this.camera.matrixWorld)
    const sh = this.shoot(t), cam = this.camera
    this.fill.update(t, cam); this.fx.update(t); this.atmos.update(t, sh.ci)
    // S1
    this.big54.update(t, 0.15, 2.75); const c1 = 'desktop apps, taken apart', n1 = Math.floor(seg(t, 0.9, 0.9 + c1.length / 24) * c1.length)
    this.cap1.set(c1.slice(0, n1)); this.cap1.mesh.visible = t > 0.9 && t < 2.95
    // S2: grid lines draw outward, apps rise, catalogue marks flick on then dim
    this.grid.forEach(({ l, i, ax }) => { const u = ex(seg(t, 3.05 + Math.abs(i) * 0.03, 3.85 + Math.abs(i) * 0.03)), L = 2900 * u, c = i * 145, pos = l.geometry.attributes.position
      if (ax) { pos.setXYZ(0, c, 0, -L); pos.setXYZ(1, c, 0, L) } else { pos.setXYZ(0, -L, 0, c); pos.setXYZ(1, L, 0, c) } pos.needsUpdate = true; l.visible = u > 0 })
    const sx = this.scanX(t), sinking = seg(t, this.rowAt - 0.2, this.rowAt + 0.6), toRow = inOutCubic(seg(t, this.rowAt + 0.1, this.rowAt + 1.5))
    for (const b of this.blds) {
      const r = outBack(seg(t, b.rise, b.rise + 0.55), 1.8), isG = b.gi >= 0, scanned = t >= b.scanAt, since = t - b.scanAt
      let x = b.x, z = b.z, h = b.h * r, w = b.w
      if (isG) { x = lerp(b.x, b.rowX, toRow); z = lerp(b.z, 0, toRow); h = lerp(b.h * r, b.rowH, toRow); w = lerp(b.w, 90, toRow) }
      else h *= 1 - outCubic(sinking)
      b.edges.position.set(x, 0, z); b.edges.scale.set(w, Math.max(0.001, h), w); b.edges.visible = r > 0 && h > 1
      b.edges.material.color.set(scanned && since < 0.2 ? C.paper : isG && scanned ? C.green : scanned ? C.mid : C.paper)
      b.edges.material.opacity = scanned && !isG ? 0.55 : 0.85
      // findings: a beam up from the roof and a node, once scanned
      const beamL = isG && scanned ? ex(since / 0.5) * (t < this.rowAt ? 520 : 260) : 0
      b.beam.visible = beamL > 1; b.beam.scale.y = Math.max(1, beamL); b.beam.position.set(x, h + beamL / 2, z); b.beam.lookAt(cam.position.clone().sub(CITY).setY(h + beamL / 2))
      b.node.visible = isG && scanned && since > 0.15; b.node.position.set(x, h + 26, z); b.node.rotation.y = t
      // the catalogue mark: on when the app lands, re-tagged when scanned, hidden for the chart
      const M = b.mark, landed = t > b.rise + 0.4 && t < this.rowAt - 0.3, flick = landed && (t - b.rise - 0.4 < 0.25 || (scanned && since < 0.25))
      M.group.visible = landed && !(this.cu.includes(b) && scanned && since < 2.7)
      if (M.group.visible) { M.group.position.copy(v3(x, h + 70, z).add(CITY)); M.group.quaternion.copy(cam.quaternion); const d = cam.position.distanceTo(M.group.position); M.group.scale.setScalar(d / 1900)
        const st = flick ? 1.5 - 0.125 * Math.min(4, Math.floor(((scanned ? since : t - b.rise - 0.4)) / 0.06)) : 1; M.br.scale.setScalar(st)
        M.tag.set(scanned ? (isG ? `secrets ${SECRETS[b.gi]}` : 'clean') : `app ${String(b.i + 1).padStart(2, '0')}`, scanned ? (isG ? '#54d483' : '#8c8c8c') : '#d3d3d3')
        M.setColor(scanned ? (isG ? C.green : C.mid) : C.paper); M.tag.mesh.material.opacity = scanned || flick ? 1 : 0.55 }
    }
    this.scan.visible = t > this.scanA - 0.1 && t < this.scanB + 0.2; this.scan.position.x = sx
    // S4: count + caption
    const cnt = Math.round(238 * outCubic(seg(t, this.rowAt + 0.6, this.rowAt + 2.4))); this.count.set(String(cnt).padStart(3, ' ')); this.count.mesh.visible = t > this.rowAt + 0.5 && t < this.cardAt
    const cc = 'exposed secrets across 20 apps', nc = Math.floor(seg(t, this.rowAt + 1.0, this.rowAt + 1.0 + cc.length / 26) * cc.length); this.capC.set(cc.slice(0, nc)); this.capC.mesh.visible = this.count.mesh.visible
    ;[this.count.mesh, this.capC.mesh].forEach((m) => m.quaternion.copy(cam.quaternion))
    // S5: cards fly out of the bars, then get covered one by one
    this.cards.forEach(({ card, cov, to, k, rot }) => { const b = this.find.find((f) => f.gi === k), from = v3(b.rowX, b.rowH, 0), a = inOutCubic(seg(t, this.cardAt - 0.3 + k * 0.05, this.cardAt + 1.0 + k * 0.05))
      card.visible = a > 0; card.position.set(lerp(from.x, to.x, a), lerp(from.y, to.y, a) + Math.sin(t * 0.5 + k) * 10, lerp(from.z, to.z, a)); card.rotation.set(rot.x * a, rot.y * a, rot.z * a + (1 - a) * 1.2); card.scale.setScalar(0.25 + 0.75 * a)
      const cu = seg(t, this.cardAt + 1.3 + k * 0.09, this.cardAt + 1.6 + k * 0.09); cov.visible = cu > 0; cov.scale.x = Math.max(0.001, Math.floor(cu * 6) / 6); cov.position.x = -100 * (1 - cov.scale.x) })
    // trackers
    const cutAge = t - sh.start
    this.heroT.forEach((tr) => tr.update(t, cutAge)); this.topT.update(t, cutAge); this.cardT.update(t, cutAge)
    this.heroT.forEach((tr, k) => (tr.group.visible = tr.group.visible && t < this.cu[k].scanAt + 2.6))
    this.topT.group.visible = this.topT.group.visible && t < this.cardAt - 0.2
    // post state
    let expo = 0; for (const [c] of this.cutList) { if (!c) continue; if (t < c && t > c - 0.14) expo = Math.max(expo, 0.9 * Math.pow(2, 10 * ((t - c + 0.14) / 0.14 - 1))); if (t >= c && t < c + 0.18) expo = Math.max(expo, 0.9 * Math.pow(1 - (t - c) / 0.18, 3)) }
    const kind = this.cutList[sh.ci][1], close = kind === 'hero' || (kind === 'chart' && t > this.topT.at) || (kind === 'cards' && t > this.cardT.at)
    return { focus: sh.p.distanceTo(sh.look), range: close ? 650 : 3200, bokeh: close ? 0.55 : 0.12, flare: sh.start > 0 ? Math.max(0, 1 - cutAge / 0.3) : 0, cutAge, cutIndex: sh.ci, invert: 0,
      tear: sh.start > 0 ? 0.35 * Math.max(0, 1 - cutAge / 0.12) : 0, final: false, expo, block: clamp01((t - (this.dur - 1.0)) / 0.85) }
  }
}
