// Trackers: the site's hero marks (HeroMarks.jsx / .hero-marks in site.css): four paper corner brackets around a
// target and a mono tag beside it, "name value"; lit ones turn green. They land like the site's marks (scale 1.5 -> 1
// in four steps), read "checking" first, then their value. In the final cut, white lines run from each tracker to the
// part of the bento backdrop it belongs to.
import * as THREE from 'three/webgpu'
import { C, clamp01, outCubic } from './look.js'
import { instancedBufferAttribute, texture, uv, vec2, float, floor, mod } from 'three/tsl'

// letters: one atlas of the site's mono face, drawn once; each tag is an instanced mesh of letters
const CHARS = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~·≤'
const COLS = 16, ROWS = Math.ceil(CHARS.length / COLS), CELL = 64, FS = 27, ADV = FS * 0.6
const SCRAMBLE = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/\\'
let atlas = null
function letterAtlas() {
  if (atlas) return atlas
  const cv = document.createElement('canvas'); cv.width = COLS * CELL; cv.height = ROWS * CELL; const g = cv.getContext('2d')
  g.fillStyle = '#fff'; g.font = `400 ${CELL * 0.78}px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (let i = 0; i < CHARS.length; i++) g.fillText(CHARS[i], (i % COLS + 0.5) * CELL, (Math.floor(i / COLS) + 0.54) * CELL)
  atlas = new THREE.CanvasTexture(cv); atlas.colorSpace = THREE.SRGBColorSpace; atlas.generateMipmaps = false; atlas.minFilter = THREE.LinearFilter
  return atlas
}
const idx = (ch) => { const k = CHARS.indexOf(ch); return k < 0 ? 0 : k }
const hsh = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const quad = (w, h, hex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: hex, transparent: true, depthTest: false }))
function frameGeo(w, h, th) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2); sh.lineTo(-w / 2, h / 2); sh.lineTo(-w / 2, -h / 2)
  const hole = new THREE.Path(); hole.moveTo(-w / 2 + th, -h / 2 + th); hole.lineTo(-w / 2 + th, h / 2 - th); hole.lineTo(w / 2 - th, h / 2 - th); hole.lineTo(w / 2 - th, -h / 2 + th); hole.lineTo(-w / 2 + th, -h / 2 + th); sh.holes.push(hole)
  return new THREE.ShapeGeometry(sh) }
class Box4 {      // an outline box made of four quads, so the stroke stays 2px whatever its size
  constructor(hex) { this.group = new THREE.Group(); this.q = [0, 1, 2, 3].map(() => { const m = quad(1, 1, hex); m.renderOrder = 24; this.group.add(m); return m }) }
  set(x, y, w, h, a, th = 2) { const [t, b, l, r] = this.q; this.group.visible = a > 0
    t.position.set(x, y + h / 2, 5); t.scale.set(w, th, 1); b.position.set(x, y - h / 2, 5); b.scale.set(w, th, 1)
    l.position.set(x - w / 2, y, 5); l.scale.set(th, h, 1); r.position.set(x + w / 2, y, 5); r.scale.set(th, h, 1)
    this.q.forEach((m) => (m.material.opacity = a)) }
}
class Letters {
  constructor(n) {
    this.n = n; this.code = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); this.tint = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false })
    const c = instancedBufferAttribute(this.code), t = instancedBufferAttribute(this.tint)
    const col = mod(c, float(COLS)), row = floor(c.div(float(COLS)))
    const auv = vec2(col.add(uv().x).div(float(COLS)), float(ROWS - 1).sub(row).add(uv().y).div(float(ROWS)))
    mat.colorNode = t.xyz; mat.opacityNode = texture(letterAtlas(), auv).a.mul(t.w)
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(FS * 1.35, FS * 1.35), mat, n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 23
    this.m = new THREE.Matrix4(); this.c = new THREE.Color()
  }
  set(k, ch, x, y, sc, hex, a) { this.code.setX(k, idx(ch)); this.c.set(hex); this.tint.setXYZW(k, this.c.r, this.c.g, this.c.b, a); this.m.makeScale(sc, sc, 1).setPosition(x, y, 3); this.mesh.setMatrixAt(k, this.m) }
  hide(k) { this.tint.setW(k, 0) }
  flush() { this.mesh.instanceMatrix.needsUpdate = true; this.code.needsUpdate = true; this.tint.needsUpdate = true }
}
export class Tracker {
  // pos: world position (Vector3), size: box size, at: landing time
  constructor({ pos, size = 90, name, value, lit = false, at, link }) {
    this.at = at; this.link = link; this.pos = pos.clone(); this.name = name; this.value = value; this.lit = lit; this.size = size
    this.group = new THREE.Group(); this.group.position.copy(pos)
    const s = size, L = s * 0.28, th = 3, bracket = new THREE.Group()
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h1 = quad(L, th, C.paper), v1 = quad(th, L, C.paper)
      h1.position.set(sx * (s / 2 - L / 2), sy * s / 2, 0); v1.position.set(sx * s / 2, sy * (s / 2 - L / 2), 0); bracket.add(h1, v1) }
    this.bracket = bracket; this.group.add(bracket)
    // the tag: a box that grows with the text, then the letters
    this.tagX0 = s / 2 + 14; this.tagY = s / 2 - (FS * 1.5) / 2; this.pad = 14
    this.box = quad(1, FS * 1.5, lit ? C.ink : C.ink); this.box.position.z = 1; this.group.add(this.box)
    this.letters = new Letters(name.length + 1 + Math.max(value.length, 8)); this.group.add(this.letters.mesh)
    const slots = this.letters.n
    // character rings: one closing in before the letter lands, two extruding outward after (stepped echoes)
    this.rings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }), slots * 3)
    this.rings.frustumCulled = false; this.rings.renderOrder = 24; this.group.add(this.rings); this.rings.setColorAt(0, new THREE.Color(0))
    // inverted reveal: a paper block behind the letter for its first frames
    this.inv = new THREE.InstancedMesh(new THREE.PlaneGeometry(ADV + 2, FS * 1.25), new THREE.MeshBasicMaterial({ color: C.paper, depthTest: false, transparent: true }), slots)
    this.inv.frustumCulled = false; this.inv.renderOrder = 22; this.group.add(this.inv)
    this.wordIn = new Box4(C.muted); this.wordOut = new Box4(C.mid); this.group.add(this.wordIn.group, this.wordOut.group)
    // word tracking lines: from each corner of the word box, one line out sideways and one up/down (8 lines)
    this.wlines = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }), 8)
    this.wlines.frustumCulled = false; this.wlines.renderOrder = 24; this.group.add(this.wlines); this.wlines.setColorAt(0, new THREE.Color(0))
    this.caret = quad(ADV * 0.62, FS * 0.95, C.green); this.caret.position.z = 4; this.group.add(this.caret)
    this.group.traverse((o) => (o.renderOrder = Math.max(o.renderOrder, 21)))
    // timings (seconds after landing): name types, "checking" types, then the value decodes over it
    this.tName = 0.2; this.tCheck = this.tName + name.length / 30 + 0.08; this.tValue = this.tCheck + 8 / 30 + 0.45
    this.tDone = this.tValue + value.length / 22 + 0.2
    // the words, in reveal order (name words, "checking", value words), each with its slots and the moment it starts
    this.words = []; const nl = name.length
    const split = (str, slot0, t0, cps) => { let k = 0; for (const w of str.split(' ')) { if (w && w !== '·') this.words.push({ k0: slot0 + k, k1: slot0 + k + w.length - 1, at: t0 + k / cps }); k += w.length + 1 } }
    split(name, 0, this.tName, 30)
    this.words.push({ k0: nl + 1, k1: nl + 8, at: this.tCheck })
    split(value, nl + 1, this.tValue, 22)
    this.words.forEach((w) => { w.x = this.tagX0 + this.pad + ((w.k0 + w.k1 + 1) / 2) * ADV; w.w = (w.k1 - w.k0 + 1) * ADV })
  }
  // camera focus for word-by-word tracking: centre + width, easing (expo) from the previous word to the current one
  wordFocus(t) {
    const a = t - this.at, W = this.words; let i = 0; for (let k = 0; k < W.length; k++) if (a >= W[k].at) i = k
    const cur = W[i], prev = W[Math.max(0, i - 1)], u = i === 0 ? 1 : Math.min(1, Math.max(0, (a - cur.at) / 0.3)), e = u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)
    const cx = prev.x + (cur.x - prev.x) * e, cw = prev.w + (cur.w - prev.w) * e
    const next = W[i + 1], hold = next ? next.at - cur.at : 1.2, push = Math.min(1, Math.max(0, (a - cur.at) / Math.max(0.3, hold)))
    return { x: this.pos.x + cx, y: this.pos.y + this.tagY, z: this.pos.z, w: cw, push }
  }
  // three rings per letter slot: [in] closes from 2.4x to 1x in the 0.18s before the letter lands;
  // [out1], [out2] extrude from 1x to ~2.6x after it lands, the second one a beat later; all stepped at 1/30s
  // per character: two hairlines on its left and right edges shoot up and down to ~10x the letter height as it's
  // written, then fall away in stepped fades (grey, so bloom doesn't blow them out); one slot spare
  ringAt(k, x, born, a, off) {
    this.m4 = this.m4 || new THREE.Matrix4(); this.rc = this.rc || new THREE.Color(); const m = this.m4, st = (v) => Math.floor(v * 30) / 30
    const line = (slot, lx, h, g) => { if (h <= 0) m.makeScale(0, 0, 1); else m.makeScale(1.3, h, 1).setPosition(lx, this.tagY, 4); this.rings.setMatrixAt(slot, m); this.rc.setScalar(h > 0 ? g : 0); this.rings.setColorAt(slot, this.rc) }
    const u = st(a - born) / 0.42
    if (off || u < 0 || u >= 1) { line(k * 3, 0, 0, 0); line(k * 3 + 1, 0, 0, 0) }
    else { const e = 1 - Math.pow(2, -9 * u), h = FS * (1.1 + 9 * e), g = 0.62 * (1 - Math.floor(u * 5) / 5)
      line(k * 3, x - ADV / 2, h, g); line(k * 3 + 1, x + ADV / 2, h * 0.82, g * 0.8) }
    line(k * 3 + 2, 0, 0, 0)
    if (this.rings.instanceColor) this.rings.instanceColor.needsUpdate = true
  }
  // per word: from the box's corners, lines extrude out to the sides (~900) and up/down (~420), expo; retract when it's done
  wordLines(a) {
    const W = this.words, m = this.m4 || (this.m4 = new THREE.Matrix4()), c = this.rc || (this.rc = new THREE.Color()); let i = -1
    for (let k = 0; k < W.length; k++) if (a >= W[k].at) i = k
    const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
    const w = i >= 0 && a < this.tDone + 0.25 ? W[i] : null, next = w ? W[i + 1] : null
    const grow = w ? ex((a - w.at) / 0.3) : 0, shrink = w && next ? 1 - ex((a - (next.at - 0.08)) / 0.08) : w ? 1 - ex((a - this.tDone) / 0.25) : 0, k2 = Math.max(0, grow * Math.min(1, shrink))
    const cx = w ? this.tagX0 + this.pad + ((w.k0 + w.k1 + 1) / 2) * ADV : 0, hw = w ? (w.w + 14) / 2 : 0, hh = (FS * 1.5 + 10) / 2, H = 900 * k2, V = 420 * k2
    let n = 0
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const px = cx + sx * hw, py = this.tagY + sy * hh
      m.makeScale(H, 1.2, 1).setPosition(px + (sx * H) / 2, py, 5); this.wlines.setMatrixAt(n, m); c.setScalar(k2 ? 0.5 : 0); this.wlines.setColorAt(n++, c)
      m.makeScale(1.2, V, 1).setPosition(px, py + (sy * V) / 2, 5); this.wlines.setMatrixAt(n, m); c.setScalar(k2 ? 0.5 : 0); this.wlines.setColorAt(n++, c) }
    this.wlines.instanceMatrix.needsUpdate = true; if (this.wlines.instanceColor) this.wlines.instanceColor.needsUpdate = true
  }
  // the word box: snaps in around the current word (1.5x -> 1x, expo), holds, then the previous word's box expands out
  wordBoxes(a) {
    const W = this.words; let i = -1; for (let k = 0; k < W.length; k++) if (a >= W[k].at) i = k
    const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u))), h = FS * 1.5 + 10
    if (i < 0 || a >= this.tDone + 0.25) { this.wordIn.set(0, 0, 1, 1, 0); } else {
      const w = W[i], e = ex((a - w.at) / 0.22), sc = 1.5 - 0.5 * e, ww = (w.w + 14) * sc, hh = h * sc
      this.wordIn.set(this.tagX0 + this.pad + ((w.k0 + w.k1 + 1) / 2) * ADV, this.tagY, ww, hh, Math.min(0.8, 0.3 + e), 1.5) }
    const j = i >= 1 ? i - 1 : -1, wo = j >= 0 ? W[j] : null, u = wo ? (a - W[i].at) / 0.38 : 1
    if (!wo || u >= 1) this.wordOut.set(0, 0, 1, 1, 0); else {
      const e = ex(u), sc = 1 + 0.6 * e; this.wordOut.set(this.tagX0 + this.pad + ((wo.k0 + wo.k1 + 1) / 2) * ADV, this.tagY, (wo.w + 14) * sc, h * sc, Math.floor((1 - u) * 4) / 4 * 0.7, 1.5) }
  }
  // how many letter slots are showing at age a (for the box and the caret)
  shown(a) {
    const nl = this.name.length
    if (a < this.tName) return 0
    if (a < this.tCheck) return Math.min(nl, Math.floor((a - this.tName) * 30) + 1)
    if (a < this.tValue) return nl + 1 + Math.min(8, Math.floor((a - this.tCheck) * 30) + 1)
    const v = Math.min(this.value.length, Math.floor((a - this.tValue) * 22) + 1)
    return nl + 1 + Math.max(v, Math.max(0, 8 - Math.floor((a - this.tValue) * 22)))
  }
  caretAt(t) { const a = t - this.at, n = this.shown(Math.max(0, a)); return this.pos.clone().add(new THREE.Vector3(this.tagX0 + this.pad + n * ADV, this.tagY, 0)) }
  // the whole label (name + value) in world space: its centre and width, for the camera to frame
  wordWidth() { return (this.name.length + 1 + Math.max(this.value.length, 8)) * ADV + this.pad * 2 }
  wordCentre() { return this.pos.clone().add(new THREE.Vector3(this.tagX0 + this.wordWidth() / 2, this.tagY, 0)) }
  tagEnd() { return this.pos.clone().add(new THREE.Vector3(this.tagX0 + this.pad * 2 + (this.name.length + 1 + this.value.length) * ADV, this.tagY, 0)) }
  // cutAge: seconds since the last camera cut (the letters glitch on the cut frames)
  update(t, cutAge = 1) {
    const a = t - this.at, on = a >= 0
    this.group.visible = on; if (!on) return
    const step = Math.min(4, Math.floor(a / 0.07)); this.bracket.scale.setScalar(1.5 - 0.125 * step)      // steps(4) landing
    const nl = this.name.length, L = this.letters, f = Math.floor(t * 30), onCut = cutAge < 3 / 30
    const settled = a >= this.tDone, lit = this.lit && settled
    const pop = (age) => ({ sc: age < 0.12 ? 1.45 - 0.45 * (age / 0.12) : 1, dy: age < 0.12 ? 7 * (1 - age / 0.12) : 0, flash: age < 0.1 })
    const put = (k, ch, born, base, scramble) => {
      const age = a - born; if (age < -0.2) { L.hide(k); this.ringAt(k, 0, born, a, true); this.m4.makeScale(0, 0, 1); this.inv.setMatrixAt(k, this.m4); return }
      if (age < 0) { L.hide(k); this.ringAt(k, this.tagX0 + this.pad + (k + 0.5) * ADV, born, a); this.m4.makeScale(0, 0, 1); this.inv.setMatrixAt(k, this.m4); return }
      const p = pop(age), glitch = onCut && cutAge < 2 / 30 && hsh(k, f) < 0.22, inverted = false   // (per-letter invert removed: too busy)
      const shownCh = scramble || glitch ? SCRAMBLE[Math.floor(hsh(k + 9, f) * SCRAMBLE.length)] : ch
      const x = this.tagX0 + this.pad + (k + 0.5) * ADV + (glitch ? (hsh(k, f + 3) - 0.5) * 3 : 0)
      L.set(k, shownCh, x, this.tagY - 1 + p.dy, p.sc, inverted ? C.ink : p.flash || scramble ? C.green : base, 1)
      this.ringAt(k, x, born, a, true)   // per-letter hairlines off: the word box + its tracking lines carry it
      this.m4.makeScale(inverted ? 1 : 0, inverted ? 1 : 0, 1).setPosition(x, this.tagY, 2); this.inv.setMatrixAt(k, this.m4)
    }
    for (let k = 0; k < nl; k++) put(k, this.name[k], this.tName + k / 30, lit ? C.ink : C.paper, false)
    L.hide(nl)
    const vBase = lit ? C.ink : C.soft, V = this.value, CHK = 'checking'
    for (let j = 0; j < Math.max(V.length, 8); j++) { const k = nl + 1 + j
      if (a < this.tValue) { if (j < 8) put(k, CHK[j], this.tCheck + j / 30, C.muted, false); else L.hide(k); continue }
      const at = this.tValue + j / 22   // decode: this slot scrambles for 3 frames, then lands on the value's letter
      if (j >= V.length) { if (a < at && j < 8) put(k, CHK[j], this.tCheck + j / 30, C.muted, false); else L.hide(k); continue }
      if (a < at) { if (j < 8) put(k, CHK[j], this.tCheck + j / 30, C.muted, false); else L.hide(k); continue }
      put(k, V[j], at, vBase, a - at < 3 / 30)
    }
    L.flush(); this.rings.instanceMatrix.needsUpdate = true; this.inv.instanceMatrix.needsUpdate = true
    this.wordBoxes(a); this.wordLines(a)
    const n = this.shown(a), w = n ? n * ADV + this.pad * 2 : 0
    this.box.visible = n > 0; this.box.scale.x = Math.max(1, w); this.box.position.set(this.tagX0 + w / 2, this.tagY, 1)
    this.box.material.color.set(lit ? C.green : C.ink)
    this.caret.visible = n > 0 && !settled && Math.floor(t * 4) % 2 === 0; this.caret.position.set(this.tagX0 + this.pad + n * ADV + ADV * 0.4, this.tagY, 4)
  }
}

// lines from trackers to their bento tiles, drawn on in the final cut
export class Links {
  constructor() { this.group = new THREE.Group(); this.items = [] }
  add(from, to, at) {
    const geo = new THREE.BufferGeometry().setFromPoints([from.clone(), from.clone()]), line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: C.paper, transparent: true, opacity: 0.85, depthTest: false }))
    line.renderOrder = 19; this.group.add(line)
    const dot = quad(16, 16, C.green); dot.renderOrder = 22; this.group.add(dot)
    this.items.push({ line, dot, from: from.clone(), to: to.clone(), at })
  }
  update(t) {
    for (const it of this.items) { const p = outCubic((t - it.at) / 0.85), on = t >= it.at
      it.line.visible = on; it.dot.visible = on && p < 1; if (!on) continue
      const end = it.from.clone().lerp(it.to, p), pos = it.line.geometry.attributes.position
      pos.setXYZ(1, end.x, end.y, end.z); pos.needsUpdate = true; it.dot.position.copy(end) }
  }
}
