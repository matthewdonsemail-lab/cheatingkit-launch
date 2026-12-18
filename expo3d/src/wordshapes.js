// The shapes scene (after the Watch Dogs ctOS introduction, 1:51-2:00, reference/yt_Qs4OcQNOM34): a word built letter by
// letter from flat geometric primitives (half-discs, a disc with a wedge, stripe stacks, bars, slabs with a halftone fill),
// each piece first seen huge and close carrying a label, the camera whipping from piece to piece while each one draws in,
// then a pull back to the whole word on white, the word shrinking to a card, and a giant second word wiping through.
// Our word is SECRETS; each letter carries a platform the exposed keys were for, with its key count, from CyberKit
// data/cyberkit.db (2026-12-18): MongoDB 30, Box 18, Google Gemini 11, CircleCI 5, GitHub 4, GitLab 2, Docker Hub 2.
import * as THREE from 'three/webgpu'
import { texture as tTex, positionWorld, normalWorld, uniform as tU, float as tF, vec2 as tV2, vec3 as tV3, fract as tFract, floor as tFloor, mix as tMix, step as tStep, abs as tAbs, sin as tSin, instancedBufferAttribute, screenUV, vec4 as tV4 } from 'three/tsl'
import { FlatShot } from './flat.js'
import { Act1Shot } from './act1.js'
import { hash, clamp01 } from './look.js'
const typed = (s, t, t0, cps = 26) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - t0) * cps))))

const W = 1920, H = 1080, INK = '#0c0c0c', PAPER = '#fafafa', GREEN = '#54d483'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const lerp = (a, b, u) => a + (b - a) * u
const back = (u, k = 2.2) => { u = clamp01(u); return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2) }
const CAP = 420, GAP = 46
// letters: [glyph, width, label line 1, line 2]
const L = [['S', 300, 'MongoDB', '30 keys'], ['E', 250, 'Box', '18 keys'], ['C', 380, 'Google Gemini', '11 keys'], ['R', 320, 'CircleCI', '5 keys'],
  ['E', 250, 'GitHub', '4 keys'], ['T', 300, 'GitLab', '2 keys'], ['S', 300, 'Docker Hub', '2 keys']]
const LOGO = ['mongodb', 'box', 'googlegemini', 'circleci', 'github', 'gitlab', 'docker']
const X0 = (() => { let x = 0; return L.map(([, w]) => { const s = x; x += w + GAP; return s }) })(), TOTAL = X0[6] + L[6][1]
const T0 = 0.15, STEP = 0.92, BUILD = T0 + STEP * 7

export class ShapesShot extends FlatShot {
  constructor() { super(); this.dur = 13.5; this.marks = {}
    this.camera = new THREE.PerspectiveCamera(30, W / H, 10, 40000); this.D0 = (H / 2) / Math.tan(15 * Math.PI / 180); this.camera.position.set(0, 0, this.D0)
    this.page = new THREE.Group(); const plane = this.scene.children[0]; this.scene.remove(plane); this.page.add(plane); this.scene.add(this.page)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAPER) })); floor.position.z = -1; this.page.add(floor)
    { const ct = this.cutType(), dark = ct.equal(1).or(ct.equal(2)); const fm = new THREE.MeshBasicNodeMaterial(); fm.colorNode = dark.select(tV3(0.02, 0.02, 0.02), tV3(0.98, 0.98, 0.98)); floor.material = fm
      const pm = new THREE.MeshBasicNodeMaterial(), pc = tTex(this.tex).rgb; pm.colorNode = dark.select(tV3(1, 1, 1).sub(pc), pc); plane.material = pm }; this.scene.background = new THREE.Color(PAPER)
    // a screen layer pinned to the camera, in front of everything: the quadrant labels live here, always facing camera
    this.hud = document.createElement('canvas'); this.hud.width = W; this.hud.height = H; this.hudTex = new THREE.CanvasTexture(this.hud); this.hudTex.colorSpace = THREE.SRGBColorSpace
    const hp = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.5, H * 0.5), new THREE.MeshBasicMaterial({ map: this.hudTex, transparent: true, depthTest: false, depthWrite: false }))
    hp.position.z = -this.D0 * 0.5; hp.renderOrder = 999; this.camera.add(hp); this.scene.add(this.camera)
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.9)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-0.5, 1.2, 0.8); this.scene.add(sun)
    this.ready = Promise.all([this.ready, ...LOGO.map((f) => new Promise((res) => { const im = new Image(); im.onload = () => { this.marks[f] = this.tint(im, true); res() }; im.onerror = res; im.src = `/logos/platforms/${f}.svg` }))]) }
  // a block in the slab style (act 1's kinetic word boxes), inverted for the white page: an ink (or green) box turning flat
  // from an extruded slab, type centred; u = 0..1 how far it has turned in
  slab(str, x, y, px, u, acc = false, align = 'left') { if (u <= 0) return 0; const g = this.g, w = this.tw(str, px, 700) + px * 0.6, bh = px * 1.3, k = 1 - ex(u), depth = k * px * 0.5, turn = 0.38 + 0.62 * (1 - k * k)
    const x0 = align === 'center' ? x - w / 2 : x; g.save(); g.translate(x0 + w / 2, y); g.scale(turn, 1); const N = Math.ceil(depth / 2.2)
    for (let n = N; n >= 1; n--) { g.fillStyle = acc ? '#1f6b3f' : '#6a6a6a'; g.fillRect(-w / 2 + (n / N) * depth * 0.9, -bh / 2 + (n / N) * depth * 0.35, w, bh) }
    g.fillStyle = PAPER; g.fillRect(-w / 2 - 4, -bh / 2 - 4, w + 8, bh + 8); g.fillStyle = acc ? GREEN : INK; g.fillRect(-w / 2, -bh / 2, w, bh)
    this.text(str, 0, 2, px, acc ? INK : PAPER, 700, 'center'); g.restore(); return w }
  // one row of blocks butted together, no gaps: items are { logo } or { s, acc }; one white keyline round the whole row;
  // each block turns in after the one before it
  row(items, x, y, px, u, align = 'left') { if (u <= 0) return; const g = this.g, bh = px * 1.3
    const ws = items.map((it) => it.logo ? bh : this.tw(it.s, px, 700) + px * 0.7), tot = ws.reduce((a, b) => a + b, 0); let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x
    const shown = items.map((_, i) => ex(seg(u, i * 0.18, i * 0.18 + 0.5))); let reach = 0; items.forEach((_, i) => { if (shown[i] > 0) reach += ws[i] * (i === items.length - 1 || shown[i + 1] <= 0 ? shown[i] : 1) })
    g.fillStyle = PAPER; g.fillRect(cx - 4, y - bh / 2 - 4, reach + 8, bh + 8)
    items.forEach((it, i) => { const w = ws[i], k = shown[i]; if (k <= 0) { cx += w; return } g.save(); g.beginPath(); g.rect(cx, y - bh / 2, w * k, bh); g.clip()
      g.fillStyle = it.logo ? INK : it.acc ? GREEN : INK; g.fillRect(cx, y - bh / 2, w, bh)
      if (it.logo && this.marks[it.logo]) { const m = this.marks[it.logo], q = Math.min(bh * 0.62 / m.width, bh * 0.62 / m.height); g.drawImage(m, cx + w / 2 - m.width * q / 2, y - m.height * q / 2, m.width * q, m.height * q) }
      else if (!it.logo) this.text(it.s, cx + w / 2, y + 2, px, it.acc ? INK : PAPER, 700, 'center')
      if (i > 0 && !it.acc && !items[i - 1].acc) { g.fillStyle = '#3a3a3a'; g.fillRect(cx, y - bh / 2 + 8, 1.5, bh - 16) }   // a hairline between two ink blocks
      g.restore(); cx += w }) }
  // the tower patterns, a 2x2 atlas: SECRETS on its side on a green slab, SECRETS on white, static on black, green outlined
  // SECRETS on black. The towers sample it in world space, scrolling, a different tile and speed per tower
  atlas() { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), T = 512, F2 = `700 34px "Helvetica Neue", Helvetica, Arial, sans-serif`
    x.clearRect(0, 0, 1024, 1024)   /* gaps are transparent: the towers are only the slabs */
    x.font = F2; x.textBaseline = 'middle'; x.textAlign = 'center'
    // each tile: a grid of small readable SECRETS slabs with black gaps, rows offset like brickwork so the loop never lines up
    const grid = (ox, oy, slab) => { const cw = 256, rh = 64; for (let r = 0; r < 8; r++) for (let k = -1; k < 2; k++) { const cx = ox + k * cw + (r % 2) * cw / 2 + cw / 2, cy = oy + r * rh + rh / 2
      x.save(); x.beginPath(); x.rect(ox, oy, T, T); x.clip(); slab(cx, cy); x.restore() } }
    grid(0, 0, (cx, cy) => { x.fillStyle = GREEN; x.fillRect(cx - 110, cy - 22, 220, 44); x.fillStyle = INK; x.fillText('SECRETS', cx, cy + 1) })
    grid(T, 0, (cx, cy) => { x.fillStyle = PAPER; x.fillRect(cx - 110, cy - 22, 220, 44); x.fillStyle = INK; x.fillText('SECRETS', cx, cy + 1) })
    grid(0, T, (cx, cy) => { x.strokeStyle = PAPER; x.lineWidth = 3; x.lineWidth = 5; x.strokeRect(cx - 108, cy - 20, 216, 40); x.fillStyle = PAPER; x.fillText('SECRETS', cx, cy + 1) })
    grid(T, T, (cx, cy) => { x.strokeStyle = GREEN; x.lineWidth = 3; x.strokeRect(cx - 108, cy - 20, 216, 40); x.fillStyle = GREEN; x.fillText('SECRETS', cx, cy + 1) })
    this.atlasCv = c; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; return tx }
  // glitch cuts: up to four screen rectangles, each showing the scene in another material; cutType() gives the type (0-3)
  // of the rect a fragment is in, or -1
  cutType() { if (!this.cutU) this.cutU = [0, 1, 2, 3].map(() => ({ r: tU(new THREE.Vector4(2, 2, 2, 2)), k: tU(0) })); let ty = tF(-1)
    for (const { r, k } of this.cutU) { const sx = screenUV.x, sy = screenUV.y, inside = tStep(r.x, sx).mul(tStep(sx, r.z)).mul(tStep(r.y, sy)).mul(tStep(sy, r.w)); ty = inside.greaterThan(0.5).select(k, ty) } return ty }
  // the outro's towers: the finished word sampled on a 12 px grid; each filled cell is a block standing on the page, its
  // colour from the letter, its height from the 48 px cluster it sits in (so they read as buildings, not noise)
  buildTowers(camX, camY, z, t) { if (this.towers) return; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), g0 = this.g; this.g = x
    x.save(); x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-camX, -camY); for (let k = 0; k < 7; k++) this.glyph(k, -TOTAL / 2 + X0[k], 1, t); x.restore(); this.g = g0
    const C = 12, d = x.getImageData(0, 0, W, H).data, P = []
    for (let y = C / 2; y < H; y += C) for (let xx = C / 2; xx < W; xx += C) { const i = ((y | 0) * W + (xx | 0)) * 4; if (d[i + 3] > 128) P.push([xx, y, d[i] > 128]) }
    const geo = new THREE.BoxGeometry(C, C, 1); geo.translate(0, 0, 0.5)
    const info = new THREE.InstancedBufferAttribute(new Float32Array(P.length * 2), 2); P.forEach(([px, py, white], i) => { info.setXY(i, white ? 1 : 0, hash(Math.floor(px / 48), Math.floor(py / 48) + 400)) })
    const mat = new THREE.MeshLambertNodeMaterial(); this.uT = tU(0); const inf = instancedBufferAttribute(info), rnd = inf.y, isW = inf.x, hs = (v) => tFract(tSin(v.mul(12.9898)).mul(43758.5453))
    const pw = positionWorld, side = tAbs(normalWorld.x).greaterThan(0.5).select(pw.z, pw.x), top = tAbs(normalWorld.y).greaterThan(0.5)
    const tile = tFloor(rnd.mul(4)), off = tV2(tile.mod(2), tFloor(tile.div(2))).mul(0.5), sp = rnd.sub(0.5).mul(3)
    const uvA = tV2(top.select(pw.x, pw.y), top.select(pw.z, side)).div(tF(150)).add(tV2(this.uT.mul(sp).mul(0.6), 0)) /* on the sides the text runs up the tower */, patT = tTex(this.atlasTex = this.atlasTex || this.atlas(), tFract(uvA).mul(0.5).add(off)), pat = patT.rgb
    const on = tF(1).sub(isW).mul(this.uOn = tU(0))   /* every black tower carries a pattern */
    const base = tMix(isW.greaterThan(0.5).select(tV3(0.93, 0.93, 0.93), tV3(0.02, 0.02, 0.02)), pat, on), ct = this.cutType()
    const edge = tStep(0.9, tFract(pw.x.div(12))).add(tStep(0.9, tFract(pw.z.div(12)))).add(tStep(0.93, tFract(pw.y.div(40)))).clamp(0, 1), white = tMix(tV3(0.95, 0.95, 0.95), tV3(0.02, 0.02, 0.02), edge)
    mat.opacityNode = tMix(tF(1), patT.a, on); mat.alphaTest = 0.5; mat.side = THREE.DoubleSide
    mat.colorNode = ct.equal(0).select(pat, ct.equal(1).select(white, ct.equal(2).select(tV3(0.33, 0.83, 0.51), ct.equal(3).select(tV3(1, 1, 1).sub(pat), base))))
    const m = new THREE.InstancedMesh(geo, mat, P.length), wf = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(GREEN), wireframe: true }), P.length)
    geo.setAttribute('info', info)
    this.twr = P.map(([px, py], i) => ({ x: px - W / 2, y: H / 2 - py, h: 40 + 420 * Math.pow(hash(Math.floor(px / 48), Math.floor(py / 48)), 1.6), d: hash(i, 9) * 0.25 }))
    m.frustumCulled = wf.frustumCulled = false; wf.visible = false; this.page.add(m); this.page.add(wf); this.towers = m; this.wire = wf; this.dummy = new THREE.Object3D() }
  // a letter's triangulation: a jittered lattice over its box in word units, two triangles per cell, each with its own order
  letterMesh(k, x) { this.lm = this.lm || {}; if (this.lm[k]) return this.lm[k]; const S = 34, w = L[k][1], nx = Math.ceil(w / S) + 1, ny = Math.ceil(CAP / S) + 1, pt = []
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const jx = i && i < nx ? (hash(i + k * 50, j) - 0.5) * S * 0.7 : 0, jy = j && j < ny ? (hash(j + k * 50, i + 9) - 0.5) * S * 0.7 : 0; pt.push([x + i * S + jx, j * S + jy]) }
    const id = (i, j) => j * (nx + 1) + i, tris = []
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pt[id(i, j)], b = pt[id(i + 1, j)], c = pt[id(i, j + 1)], d = pt[id(i + 1, j + 1)]
      if ((i + j) % 2) { tris.push([a, b, d], [a, d, c]) } else { tris.push([a, b, c], [b, d, c]) } }
    const all = new Path2D(); tris.forEach(([a, b, c]) => { all.moveTo(a[0], a[1]); all.lineTo(b[0], b[1]); all.lineTo(c[0], c[1]); all.closePath() })
    return (this.lm[k] = { all, tris: tris.map((q, i) => ({ q, h: hash(i, k + 70) })) }) }
  // a letter mid-reveal: its shape (as drawn so far) filled with the triangulation: hairline wire first, then the triangles
  // filling in one by one, a few frames flickering solid, until it settles solid
  meshLetter(k, x, u, t) { const g = this.g, M = g.getTransform(), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c }
    this.mL = this.mL || mk(); this.mT = this.mT || mk(); const lx = this.mL.getContext('2d'); lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.setTransform(M); this.g = lx; this.glyph(k, x, u, t); this.g = g
    const fr = Math.floor(t * 30); if (hash(fr, k + 3) > 0.75) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.mL, 0, 0); g.restore(); return }
    const tx = this.mT.getContext('2d'), m = this.letterMesh(k, x), f = this.meshFill || 0; tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, W, H); tx.setTransform(M)
    if (f > 0) { const F = new Path2D(); m.tris.forEach(({ q: [a, b, c], h }) => { if (h < f) { F.moveTo(a[0], a[1]); F.lineTo(b[0], b[1]); F.lineTo(c[0], c[1]); F.closePath() } }); tx.fillStyle = INK; tx.fill(F) }
    tx.strokeStyle = INK; tx.lineWidth = 1.6 / M.a; tx.stroke(m.all)
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(this.mL, 0, 0); tx.globalCompositeOperation = 'source-over'
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.mT, 0, 0); g.restore() }
  // the logo on an ink tile with a white keyline
  tile(f, x, y, sz, u) { if (u <= 0 || !this.marks[f]) return; const g = this.g, s = sz * (0.6 + 0.4 * ex(u)), m = this.marks[f]; g.globalAlpha = Math.min(1, u * 2)
    g.fillStyle = PAPER; g.fillRect(x - 4, y - s / 2 - 4, s + 8, s + 8); g.fillStyle = INK; g.fillRect(x, y - s / 2, s, s)
    const k = Math.min((s * 0.62) / m.width, (s * 0.62) / m.height); g.drawImage(m, x + s / 2 - m.width * k / 2, y - m.height * k / 2, m.width * k, m.height * k); g.globalAlpha = 1 }
  // one letter's pieces, drawn in word space (letter at x, baseline at CAP), u = how far it has drawn in
  glyph(k, x, u, t) { const g = this.g, [ch, w, l1, l2] = L[k], H2 = CAP / 2
    g.fillStyle = INK; g.strokeStyle = INK
    const label = () => { if (u < 0.35) return; const a = seg(u, 0.35, 0.75), lx = x + 10, ly = CAP * 0.5; this.row([{ logo: LOGO[k] }, { s: l1 }, { s: l2, acc: true }], lx, ly, 26, a) }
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
  // the camera: [x, y, zoom, reveal, roll]. Build: each letter held at a slight cant (alternating), pushing in and drifting;
  // the whip to the next accelerates hard, overshoots and settles, dipping out mid-move and swinging the cant across.
  // Pull-out: fast start, long ease, a small overshoot past the wide frame, the cant unwinding to level.
  cam(t) { const cx = (k) => -TOTAL / 2 + X0[k] + L[k][1] / 2, rl = () => 0
    const bk = (u, s = 1.6) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
    const hold = (k, u, wx) => ({ x: lerp(cx(k), cx(Math.min(6, k + 1)), wx) + u * 30 * (1 - wx), y: CAP / 2 - 10 + Math.sin(t * 1.7 + k) * 6, z: 2.45 + 0.22 * ease(seg(u, 0, 0.72)) * (1 - wx), r: lerp(rl(k), rl(Math.min(6, k + 1)), wx) })
    if (t < BUILD) { const k = Math.max(0, Math.min(6, Math.floor((t - T0) / STEP))), u = Math.max(0, (t - T0 - k * STEP) / STEP), w = k < 6 ? seg(u, 0.72, 1) : 0, wx = k < 6 ? (w < 0.5 ? 16 * Math.pow(w, 5) : 1 - Math.pow(-2 * w + 2, 5) / 2) : 0
      const c = hold(k, u, wx); return [c.x, c.y, c.z - 0.28 * Math.sin(Math.PI * w), Math.min(1, (t - T0 - k * STEP) / (STEP * 0.75)), c.r] }
    const c = hold(6, 1, 0), p = seg(t, BUILD, BUILD + 1.4), q = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, over = 0
    const z = (lerp(c.z, 0.72, q) - over) * (1 + 0.06 * seg(Math.min(t, BUILD + 3.0), BUILD + 1, this.dur))
    return [lerp(c.x, 0, q), lerp(c.y, CAP / 2, q), z, 1, lerp(c.r, 0, q)] }
  update(t) {
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0)
    const [camX, camY, z, , roll] = this.cam(t), card = 0, wipe = 0
    // background: white while building, the word becomes a white card on black
    g.fillStyle = INK; g.fillRect(0, 0, W, H); const cs = lerp(1, 0.62, card), cw = W * cs, ch = H * cs
    g.save(); g.translate(W / 2, H / 2); g.rotate(-0.04 * card + roll); g.fillStyle = PAPER; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.beginPath(); g.rect(-cw / 2, -ch / 2, cw, ch); g.clip()
    g.scale(z * cs, z * cs); g.translate(-camX, -camY)
    const kc = Math.max(0, Math.min(6, Math.floor((t - T0) / STEP))), whip = t < BUILD && kc < 6 ? seg((t - T0 - kc * STEP) / STEP, 0.72, 1) : 0
    for (let k = 0; k < 7; k++) { const t0 = T0 + k * STEP - 0.12, u = seg(t, t0, t0 + STEP * 0.8); if (u <= 0) continue
      if (k === kc && whip > 0) { this.meshFill = hash(Math.floor(t * 30), 61) > 0.5 ? 0 : 0.5; this.meshLetter(k, -TOTAL / 2 + X0[k], u, t) } else this.glyph(k, -TOTAL / 2 + X0[k], u, t) }
    g.restore()
    if (whip > 0 && this.mL) { // the glitch, masked to the shape of the letter being left (this.mL, drawn by meshLetter this frame)
      const fr = Math.floor(t * 30), cg = this.cA.getContext('2d'); cg.setTransform(1, 0, 0, 1, 0, 0); cg.drawImage(this.cv, 0, 0)
      this.mG = this.mG || (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c })(); const x = this.mG.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H)
      for (let i = 0; i < 7; i++) { const y = 200 + hash(fr, i + 20) * 680, h = 6 + hash(i, fr + 20) * 60, dx = (hash(fr + i, 23) - 0.5) * 200; x.drawImage(this.cA, 0, y, W, h, dx, y, W, h)
        if (hash(i, fr + 25) > 0.55) { x.globalCompositeOperation = 'multiply'; x.fillStyle = GREEN; x.fillRect(0, y, W, h); x.globalCompositeOperation = 'source-over' } }
      if (whip < 0.14) { x.globalCompositeOperation = 'source-over'; x.fillStyle = GREEN; x.fillRect(0, 0, W, H) }
      x.globalCompositeOperation = 'destination-in'; x.drawImage(this.mL, 0, 0); x.globalCompositeOperation = 'source-over'; g.drawImage(this.mG, 0, 0) }
    // the glitch, before the turn: bands of the frame slip sideways, some tinted green, a few frames drop out white
    const GL0 = BUILD + 3.0, GL1 = GL0 + 0.55   // after the quadrant labels have revealed and held
    if (false && t > GL0 && t < GL1) { const fr = Math.floor(t * 30), cg = this.cA.getContext('2d'); cg.setTransform(1, 0, 0, 1, 0, 0); cg.drawImage(this.cv, 0, 0)
      if (hash(fr, 41) > 0.8) { g.fillStyle = PAPER; g.fillRect(0, 300, W, 480) }
      else for (let i = 0; i < 9; i++) { const y = 300 + hash(fr, i) * 460, h = 8 + hash(i, fr) * 70, dx = (hash(fr + i, 3) - 0.5) * 240
        g.drawImage(this.cA, 0, y, W, h, dx, y, W, h); if (hash(i, fr + 5) > 0.6) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = GREEN; g.fillRect(0, y, W, h); g.restore() } } }
    // the outro: the page turns 90 degrees to lie flat, the camera rises over it, the letters rise into towers that grow until
    // they fill the frame (the wipe to black); a few frames flicker to green wireframe on the way up
    const OUT = BUILD + 3.0, r = ease(seg(t, OUT + 0.5, OUT + 1.4)), e = seg(t, OUT + 1.0, this.dur - 0.1)
    this.page.rotation.x = -Math.PI / 2 * r; const el = (6 * Math.PI / 180) * r, Dc = this.D0 * (1 + 0.15 * r), ly = 180 * r   // ends at ground level, face on to the towers
    // once the page is down, cut between angles on the rising towers: [azimuth deg, elevation deg, distance x, look height]
    // once the towers start rising: canted close-ups looking down on one letter's cluster at a time, cut every 0.6 s, the
    // camera rising with the towers. [letter, azimuth deg, elevation deg, distance, roll]
    const A = [[1, 32, 38, 500, 0.16], [3, -42, 30, 420, -0.18], [5, 56, 44, 540, 0.13], [2, -24, 26, 460, -0.15], [4, 12, 40, 640, 0.11], [0, -50, 34, 570, 0.17]]
    const gfr = Math.floor(t * 30), gOn = t > OUT + 1.0 && t < this.dur - 0.3 && hash(gfr, 83) > 0.72; this.gOn = gOn; this.gFr = gfr
    const C0 = OUT + 1.0, ci = t < C0 ? -1 : Math.min(A.length - 1, Math.floor((t - C0) / 0.6)), lt = t - C0 - Math.max(0, ci) * 0.6
    const eG = seg(t, OUT + 1.0, this.dur - 0.1), grow0 = 0.02 + 0.98 * ease(seg(eG, 0, 0.35)) + 9 * Math.pow(seg(eG, 0.4, 1), 2.4)
    this.camera.up.set(0, 1, 0)
    if (ci < 0) { this.camera.position.set(0, Math.sin(el) * Dc + ly, Math.cos(el) * Dc); this.camera.lookAt(0, ly, 0); this.cutFlash = 0 }
    else { const [lk, az0, el0, R0, roll] = A[ci], tx = (-TOTAL / 2 + X0[lk] + L[lk][1] / 2 - camX) * z, ty = 200 * grow0 * 0.6
      const jA = gOn && hash(gfr, 85) > 0.5 ? (hash(gfr, 86) - 0.5) * 70 : 0, az = (az0 + lt * 6 + jA) * Math.PI / 180, e2 = el0 * Math.PI / 180, R = R0 * (1 - 0.06 * lt) + 70 * grow0
      this.camera.position.set(tx + Math.sin(az) * Math.cos(e2) * R, ty + Math.sin(e2) * R, Math.cos(az) * Math.cos(e2) * R); this.camera.lookAt(tx, ty, 0); this.camera.rotateZ(roll + (jA ? (hash(gfr, 87) - 0.5) * 0.5 : 0)); this.cutFlash = Math.max(0, 1 - lt / 0.1) }

    if (t > OUT) { this.buildTowers(camX, camY, z, t)
      const grow = 0.02 + 0.98 * ease(seg(e, 0, 0.35)) + 9 * Math.pow(seg(e, 0.4, 1), 2.4), fr = Math.floor(t * 30)
      this.wire.visible = e > 0 && (e < 0.12 || hash(fr, 7) > 0.8); this.towers.visible = e > 0 && !this.wire.visible
      this.twr.forEach((p, i) => { const k = Math.max(0.001, grow * p.h * clamp01((e - p.d * 0.4) / 0.6 + 0.4)); let gx = 0, gk = 1; if (this.gOn) { const band = Math.floor((p.y + 2000) / 60); if (hash(band, this.gFr) > 0.7) gx = (hash(band + 7, this.gFr) - 0.5) * 220; if (hash(Math.floor(p.x / 48), this.gFr + 3) > 0.85) gk = 0.3 + hash(Math.floor(p.x / 48), this.gFr) * 2.5 }
        p.k = k * gk; this.dummy.position.set(p.x + gx, p.y, 0.5); this.dummy.scale.set(1, 1, k * gk); this.dummy.updateMatrix(); this.towers.setMatrixAt(i, this.dummy.matrix); this.wire.setMatrixAt(i, this.dummy.matrix) })
      this.uT.value = t; this.uOn.value = e > 0 ? 1 : 0
      const blk = Math.floor(t * 10), live = e > 0.05 && t < this.dur - 0.3 && hash(blk, 101) > 0.35, n = 1 + Math.floor(hash(blk, 102) * 4)
      this.cutU.forEach(({ r, k }, i) => { if (!live || i >= n) { r.value.set(2, 2, 2, 2); return } const w = 0.08 + hash(blk + i, 103) * 0.55, h = 0.06 + hash(blk + i, 104) * 0.5, x0 = hash(blk + i, 105) * (1 - w), y0 = hash(blk + i, 106) * (1 - h)
        r.value.set(x0, y0, x0 + w, y0 + h); k.value = Math.floor(hash(blk + i, 107) * 4) }); this.towers.instanceMatrix.needsUpdate = true; this.wire.instanceMatrix.needsUpdate = true }
    else if (this.towers) { this.towers.visible = false; this.wire.visible = false }
    // the exposition round the word, one slab row in each quadrant (CyberKit data/cyberkit.db; no names)
    const TU = BUILD + 1.3, Q = [[[{ s: '238', acc: true }, { s: 'exposed secrets' }], 100, 160, 'left'], [[{ s: '20 of 54', acc: true }, { s: 'apps' }], 1820, 160, 'right'],
      [[{ s: '72 keys', acc: true }, { s: '7 platforms' }], 100, 920, 'left'], [[{ s: 'names' }, { s: 'held back', acc: true }], 1820, 920, 'right']]
    const hx = this.hud.getContext('2d'), g1 = this.g; hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, W, H); this.g = hx
    // quadrant cuts while the towers rise: the frame in four equal quadrants; in bursts (a few frames at a time) one to three
    // of them cut out to another layer: SECRETS turned on its side scrolling on a green slab, the same on white the other way,
    // black with static and tear lines, or green outlined SECRETS scrolling sideways on black
    if (false) { const blk = Math.floor(t * 10)
      if (hash(blk, 91) > 0.5) for (let q = 0; q < 4; q++) { if (hash(blk + q * 13, 92) < 0.55) continue; const qx = (q % 2) * W / 2, qy = Math.floor(q / 2) * H / 2, ty = Math.floor(hash(blk + q, 93) * 4)
        hx.save(); hx.beginPath(); hx.rect(qx, qy, W / 2, H / 2); hx.clip()
        if (ty === 0 || ty === 1) { hx.fillStyle = ty ? PAPER : GREEN; hx.fillRect(qx, qy, W / 2, H / 2); hx.translate(qx + W / 4, qy + H / 4); hx.rotate(-Math.PI / 2); hx.font = `700 230px "Helvetica Neue", Helvetica, Arial, sans-serif`; hx.textBaseline = 'middle'; hx.textAlign = 'left'; hx.fillStyle = INK
          const sw = hx.measureText('SECRETS ').width, off = ((ty ? -1 : 1) * t * 1400) % sw; for (let n = -2; n < 3; n++) hx.fillText('SECRETS ', -sw * 1.5 + n * sw + off, 0) }
        else if (ty === 2) { hx.fillStyle = INK; hx.fillRect(qx, qy, W / 2, H / 2); const fr = Math.floor(t * 30); for (let i = 0; i < 40; i++) { hx.fillStyle = hash(i, fr) > 0.8 ? GREEN : `rgba(255,255,255,${0.15 + hash(fr, i) * 0.6})`; hx.fillRect(qx + hash(i + 3, fr) * W / 2 * 0.6, qy + hash(fr + 2, i) * H / 2, 40 + hash(i, fr + 9) * 500, 1 + hash(i, fr + 4) * 6) } }
        else { hx.fillStyle = INK; hx.fillRect(qx, qy, W / 2, H / 2); hx.font = `700 200px "Helvetica Neue", Helvetica, Arial, sans-serif`; hx.textBaseline = 'middle'; hx.textAlign = 'left'; hx.strokeStyle = GREEN; hx.lineWidth = 3
          const sw = hx.measureText('SECRETS ').width, off = (t * 1800) % sw; for (let n = -1; n < 3; n++) hx.strokeText('SECRETS ', qx - sw + n * sw + off, qy + H / 4) }
        hx.restore() } }
    const LO = BUILD + 3.0 + 0.3; Q.forEach(([items, x, y, al], i) => this.row(items, x, y, 76, Math.min(seg(t, TU + i * 0.22, TU + i * 0.22 + 0.7), 1 - seg(t, LO + i * 0.06, LO + i * 0.06 + 0.35)), al))
    // act 1's tracker look on the towers: tower tops (two per letter) as 3D anchors, projected each frame, triangulated with
    // hairline edges and flickering green fills, a tracker square + tick + label on each (act1.js web()); media-style panels
    // pop off the green trackers on a leader line: black, scanlines, white header, the scrolling SECRETS pattern inside
    if (this.twr && this.atlasCv && t > BUILD + 4.2 && t < this.dur - 0.4) { this.page.updateMatrixWorld(); this.camera.updateMatrixWorld()
      if (!this.anc) { this.anc = []; for (let k = 0; k < 7; k++) { const x0 = (-TOTAL / 2 + X0[k] - camX) * z, x1 = x0 + L[k][1] * z, ids = this.twr.map((p, i) => [p, i]).filter(([p]) => p.x > x0 && p.x < x1)
          for (let j = 0; j < 2 && ids.length; j++) { const [, i] = ids[Math.floor(hash(k, j + 130) * ids.length)]; this.anc.push({ i, k, lab: j ? `TRK_${String(k * 13 + 7).padStart(3, '0')}` : `${L[k][2]} · ${L[k][3]}`, hot: !j, born: k * 0.12 + j * 0.2 }) } } }
      const A3 = this.anc.map(({ i, lab, hot, born }) => { const p = this.twr[i]; return [new THREE.Vector3(p.x, p.y, (p.k || 1) * 0.5).applyMatrix4(this.page.matrixWorld), lab, hot, born] })
      const g2 = this.g; this.g = hx; Act1Shot.prototype.web.call(this, A3, t, BUILD + 4.2)
      // each platform's tag: logo, name, key count in one row, pinned to its tower by a line at a fixed offset (it moves with
      // the tower through every cut; never clamped, never flips side)
      this.anc.filter((n) => n.hot).forEach((n, j) => { const p = this.twr[n.i]; if (!p) return; const q = new THREE.Vector3(p.x, p.y, (p.k || 1) * 0.5).applyMatrix4(this.page.matrixWorld).project(this.camera); if (q.z > 1) return
        const x = (q.x + 1) / 2 * W, y = (1 - q.y) / 2 * H, u = seg(t, BUILD + 4.4 + j * 0.12, BUILD + 4.9 + j * 0.12); if (u <= 0) return
        // off the tracker, then flying into a centred stack that fills the screen (seven rows), still tied to the tower
        const dx = (j % 2 ? -1 : 1) * 70, dy = -80 - (j % 3) * 30, fx = x + dx * ex(u), fy = y + dy * ex(u), m = ease(seg(t, BUILD + 5.1 + j * 0.07, BUILD + 5.6 + j * 0.07))
        const RH = 118, sy = H / 2 - RH * 3 + j * RH, lx = lerp(fx, W / 2 - 400, m), ly = lerp(fy, sy, m), px = lerp(34, 64, m)
        hx.strokeStyle = GREEN; hx.lineWidth = 2; hx.strokeRect(x - 9, y - 9, 18, 18); hx.beginPath(); hx.moveTo(x, y); hx.lineTo(lx, ly); hx.stroke()
        this.row([{ logo: LOGO[n.k] }, { s: L[n.k][2] }, { s: L[n.k][3], acc: true }], lx, ly, px, seg(u, 0.3, 1), m > 0.5 || dx > 0 ? 'left' : 'right') })
      this.g = g2 } this.g = g1; this.hudTex.needsUpdate = true
    // the second word wipes through: giant HELD BACK sliding across
    if (wipe > 0 && wipe < 1) { const x = lerp(W * 1.1, -W * 2.6, ease(wipe)); g.fillStyle = INK; g.font = `700 860px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left'
      g.fillStyle = PAPER; g.fillRect(x - 60, 120, W * 3.4, 840); g.fillStyle = INK; g.fillText('HELD BACK', x, 560) }
    if (wipe >= 1) { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); this.text('HELD BACK', 960, 500, 170, INK, 700, 'center'); this.text('keys, names and methods stay private', 960, 640, 34, '#4a4a4a', 400, 'center'); const ul = 900 * ex(seg(t, BUILD + 3.9, BUILD + 4.4)); g.fillStyle = GREEN; g.fillRect(960 - ul / 2, 595, ul, 6) }
    this.tex.needsUpdate = true
    return { focus: 10, range: 1e6, bokeh: 0, flare: 0, cutAge: 9, cutIndex: 0, invert: this.gOn && hash(this.gFr, 89) > 0.82 ? 1 : 0, tear: this.gOn ? 1 : 0, final: false, ...(() => { const p = seg(t, this.dur - 0.5, this.dur), b = Math.sin(Math.PI * Math.min(1, p * 1.6)); return p > 0 ? { trType: 5, trP: 0.5 * p, trSide: 0, trDir: 0, bloomUp: 1.6 * Math.pow(b, 3), grainUp: 0.3 * b * b, expo: 0.6 * b } : { expo: 0.5 * (this.cutFlash || 0) } })(), block: 0 }
  }
}
