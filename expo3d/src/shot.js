// One exposition shot, the structure of the reference (reference/cobi at 0.25-0.5 s beats) in CheatingKit's look:
//   0-0.55   a tight block of glyph tiles in the centre, scrambling
//   0.55-1.3 it bursts outward cell by cell (overshoot, towards camera) into the hero object, filling the frame
//   1.3-2.1  the camera pulls back and tilts; the object sits in the site's .frame panel; satellites step in
//   2.1-end  slow drift; the object keeps turning (live ray-march), cells twinkle, meters move. No text.
// Everything is a pure function of t, so any frame can be rendered on its own.
import * as THREE from 'three/webgpu'
import { C, clamp01, outBack, outCubic, smooth, hash, stepped } from './look.js'
import { GlyphField } from './glyphfield.js'
import { Bento } from './bento.js'
import { Tracker, Links } from './trackers.js'
import { FieldFX } from './fieldfx.js'
import { Atmos } from './atmos.js'
import { ScanWall } from './scanwall.js'

const PRE = 0.17                    // cut on action: motions start this long before their cut (2 held frames at 12 fps)
const FOV = 30, D0 = 540 / Math.tan((FOV / 2) * Math.PI / 180)   // distance at which 1 world unit = 1 px on the z=0 plane
const basic = (hex, o = 1) => new THREE.MeshBasicMaterial({ color: hex, transparent: o < 1, opacity: o, depthWrite: o >= 1 })
function quad(w, h, hex, x = 0, y = 0, z = 0, o = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(hex, o)); m.position.set(x, y, z); return m }
function outline(w, h, th, hex) { const g = new THREE.Group(); g.add(quad(w, th, hex, 0, h / 2 - th / 2), quad(w, th, hex, 0, -h / 2 + th / 2), quad(th, h, hex, -w / 2 + th / 2, 0), quad(th, h, hex, w / 2 - th / 2, 0)); return g }
function dashed(w, h, th, dash, hex) { const g = new THREE.Group(); for (let x = -w / 2; x < w / 2; x += dash * 2) { g.add(quad(dash, th, hex, x + dash / 2, h / 2), quad(dash, th, hex, x + dash / 2, -h / 2)) } for (let y = -h / 2; y < h / 2; y += dash * 2) { g.add(quad(th, dash, hex, -w / 2, y + dash / 2), quad(th, dash, hex, w / 2, y + dash / 2)) } return g }
function glyphQuad(atlas, idx, size, hex) { const t = atlas.clone(); t.repeat.set(1 / 7, 1); t.offset.set(idx / 7, 0); t.needsUpdate = true; return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, color: hex, transparent: true, depthWrite: false })) }
function bgTexture() {
  const cv = document.createElement('canvas'); cv.width = 3840; cv.height = 2160; const g = cv.getContext('2d')
  g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, cv.width, cv.height)
  for (let y = 0; y < cv.height; y += 48) for (let x = 0; x < cv.width; x += 48) { const d = Math.hypot(x - 1920, y - 1080) / 1900; g.fillStyle = `rgba(250,250,250,${Math.max(0.02, 0.13 * (1 - d))})`; g.fillRect(x, y, 3, 3) }
  const v = g.createRadialGradient(1920, 1080, 500, 1920, 1080, 2300); v.addColorStop(0, 'rgba(12,12,12,0)'); v.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = v; g.fillRect(0, 0, cv.width, cv.height)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t
}
// the site's hero-mark entrance: from scale 1.5 to 1 in four held steps
const markIn = (t, at) => (t < at ? 0 : 1.5 - 0.125 * Math.min(4, Math.floor((t - at) / 0.07)))
// satellites slide in from an offset in four held steps
const stepIn = (t, at) => (t < at ? -1 : 1 - Math.min(4, Math.floor((t - at) / 0.05)) / 4)

export class Shot {
  constructor(atlas, cfg) {
    this.cfg = cfg
    const ORDER = [0, 2, 4, 3, 1]; let at = cfg.kind === 'scan' ? 5.15 : 2.5; this.sched = []   // the scan scene holds a wide on the sweep first
    for (const i of ORDER) { const tg = (cfg.tags || [])[i]; if (!tg) continue; const len = Math.max(1.9, 0.25 + 0.5 + (tg[1].length + 4) / 22 + 0.95); this.sched.push({ i, start: at, len }); at += len }
    this.finalAt = at + 0.45; this.outroAt = this.finalAt + 1.9; this.outroStep = 0.45; this.dur = this.outroAt + 5 * this.outroStep + 0.95
    if (cfg.kind === 'scan') { this.sched = []; this.finalAt = 99; this.outroAt = 99; this.dur = 22 }
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(C.ink)
    this.camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 10, 20000)
    this.scene.fog = new THREE.FogExp2(0x0b130e, 0.00016)                 // haze: the far backdrop falls off into a dark green
    // background: dot grid + vignette, far behind
    this.bg = new THREE.Mesh(new THREE.PlaneGeometry(3840, 2160), new THREE.MeshBasicMaterial({ map: bgTexture(), depthWrite: false })); this.bg.position.z = -2600; this.bg.scale.setScalar(4.2); this.bg.renderOrder = -10; this.scene.add(this.bg)
    // the hero object as glyph tiles
    // the subject: the site object as glyph tiles, or (the demonstration beat) the scan wall of 54 apps
    if (cfg.kind === 'scan') { this.wall = new ScanWall(atlas); this.scene.add(this.wall.group); this.hero = null }
    else { this.hero = new GlyphField(atlas, { shape: cfg.shape, n: 44, cell: 22 }); this.scene.add(this.hero.mesh) }
    // the panel (site .frame: #171717, #303030 border), its dot field, tick strip and four green handles
    const PW = 1300, PH = 900; this.PW = PW; this.PH = PH
    this.panel = new THREE.Group(); this.panel.position.z = -40
    this.panel.add(quad(PW, PH, C.panel), outline(PW, PH, 2, C.line))
    const dots = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.5, 2.5), basic(0x2c2c2c), 2000); let k = 0; const m4 = new THREE.Matrix4()
    for (let y = -PH / 2 + 60; y < PH / 2 - 20 && k < 2000; y += 30) for (let x = -PW / 2 + 30; x < PW / 2 - 20 && k < 2000; x += 30) { m4.makeTranslation(x, y, 0.5); dots.setMatrixAt(k++, m4) } dots.count = k; this.panel.add(dots)
    for (let i = 0; i < 44; i++) this.panel.add(quad(2, 12, C.steel, -PW / 2 + 30 + i * 7, PH / 2 - 32, 1))
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.panel.add(quad(12, 12, C.green, (sx * PW) / 2, (sy * PH) / 2, 2))
    this.scene.add(this.panel)
    // legend row above the panel: the site's marks as glyph swatches
    this.legend = new THREE.Group(); const marks = [[0, 'dash'], [1, C.muted], [2, C.paper], [2, C.paper, 'inset'], [3, C.muted], [5, C.paper], [6, C.green]]
    marks.forEach(([g, c, extra], i) => { let q
      if (c === 'dash') q = dashed(38, 38, 2, 5, C.steel); else { q = glyphQuad(atlas, g, 44, c); if (extra) q.add(outline(16, 16, 2, C.paper)) }
      q.position.x = i * 66; this.legend.add(q) })
    this.legendHome = new THREE.Vector3(-PW / 2 + 22, PH / 2 + 56, -40); this.scene.add(this.legend)
    // top-right tile: another site object, turning, in a framed square
    this.tile = new THREE.Group(); this.tile.add(quad(330, 330, C.ink), outline(330, 330, 2, C.line))
    this.tileField = new GlyphField(atlas, { shape: cfg.tile || 'orbit', n: 26, cell: 12 }); this.tileField.mesh.position.z = 1; this.tile.add(this.tileField.mesh)
    this.tileHome = new THREE.Vector3(PW / 2 + 10, PH / 2 - 40, 20); this.scene.add(this.tile)
    // bottom-left thumbnail: a third object, small and dense
    this.thumb = new THREE.Group(); this.thumb.add(quad(300, 300, C.ink), outline(300, 300, 2, C.line))
    this.thumbField = new GlyphField(atlas, { shape: cfg.thumb || 'network', n: 24, cell: 11, accent: C.paper, grey: C.steel }); this.thumbField.mesh.position.z = 1; this.thumb.add(this.thumbField.mesh)
    this.thumbHome = new THREE.Vector3(-PW / 2 - 20, -PH / 2 + 40, 30); this.scene.add(this.thumb)
    // bottom-right meter: segmented columns (the reference's equaliser, in the site's bar colours)
    this.meter = new THREE.Group(); this.cols = []
    for (let i = 0; i < 9; i++) { const c = new THREE.Group(), green = i === 3 || i === 6; for (let s = 0; s < 14; s++) c.add(quad(22, 6, green ? C.green : C.muted, 0, s * 11)); c.position.x = i * 30; this.meter.add(c); this.cols.push(c) }
    this.meterHome = new THREE.Vector3(PW / 2 - 120, -PH / 2 - 150, 10); this.scene.add(this.meter)
    // progress bar along the bottom, and a tick strip top-left
    this.prog = new THREE.Group(); this.progSegs = []; for (let i = 0; i < 48; i++) { const q = quad(6, 14, C.green, i * 9, 0); this.prog.add(q); this.progSegs.push(q) }
    for (let i = 0; i < 90; i++) this.prog.add(quad(2, 2, C.steel, 440 + i * 9, 0))
    this.progHome = new THREE.Vector3(-PW / 2 - 140, -PH / 2 - 190, 0); this.scene.add(this.prog)
    this.ticks = new THREE.Group(); for (let i = 0; i < 26; i++) this.ticks.add(quad(3, 14, C.muted, i * 7, 0)); this.ticksHome = new THREE.Vector3(-PW / 2 - 160, PH / 2 + 190, 0); this.scene.add(this.ticks)
    this.atmos = new Atmos(this.scene, this.camera, atlas)
    // negative-space hairlines, between the scene and the backdrop
    this.fx = new FieldFX(this.dur); this.scene.add(this.fx.mesh)
    // the bento backdrop, far behind, revealed tile by tile once the layout is up
    this.bento = new Bento(); this.bento.group.position.z = -1500; this.bento.group.scale.setScalar(2.1); this.scene.add(this.bento.group)
    // trackers: on the object, the swatch row, the tile, the thumbnail and the meter (the shot's words live in their tags)
    const tags = cfg.tags || [], V = (x, y, z) => new THREE.Vector3(x, y, z)
    const spots = [[V(-170, 130, 40), 130], [V(this.legendHome.x + 330, this.legendHome.y, -38), 70], [V(this.tileHome.x, this.tileHome.y, this.tileHome.z + 2), 345],
      [V(this.thumbHome.x, this.thumbHome.y, this.thumbHome.z + 2), 315], [V(this.meterHome.x + 125, this.meterHome.y + 72, this.meterHome.z + 2), 300]]
    if (this.wall) { const g = this.wall.tilePos(this.wall.firstGreen()), c = this.wall.tilePos(this.wall.firstCve()); spots[0] = [V(g.x, g.y, 40), 150]; spots[3] = [V(c.x, c.y, 40), 150] }
    this.trackers = []; const lands = []; this.sched.forEach((sh) => (lands[sh.i] = sh.start - PRE))   // lands just before its cut: we cut into the action   // each lands in its own shot
    spots.forEach(([pos, size], i) => { if (!tags[i]) return; const [name, value, lit] = tags[i]; const tr = new Tracker({ pos, size, name, value, lit, at: lands[i] }); this.trackers[i] = tr; this.scene.add(tr.group) })
    // the bento tiles get their own (the site's Bento titles)
    const bt = [['follow', 'the file'], ['read', 'every byte'], ['check', 'the lot'], ['sort', 'what matters'], ['write', 'it down']]
    this.bento.tiles.forEach((tl, i) => { const pos = tl.center.clone(); pos.multiplyScalar(2.1); pos.z = -1496; pos.x += tl.w * 1.05 - 330; pos.y += tl.h * 1.05 - 330
      const tr = new Tracker({ pos, size: 440, name: bt[i][0], value: bt[i][1], at: this.finalAt - 0.3 + i * 0.12 }); this.trackers.push(tr); this.scene.add(tr.group) })
    // final cut: white lines from each foreground tracker to a bento tile
    this.links = new Links(); this.scene.add(this.links.group)
    const fin = this.finalAt
    spots.forEach(([pos], i) => { if (!tags[i]) return; const tl = this.bento.tiles[i % 5], to = tl.center.clone().multiplyScalar(2.1); to.z = -1500; this.links.add(pos, to, fin - PRE + i * 0.32) })
  }

  update(t) {
    const cfg = this.cfg, hero = this.hero
    if (this.wall) this.wall.update(t); else this.updateHero(t)
    this.updateRest(t)
    return this.finishFrame(t)
  }
  updateHero(t) {
    const cfg = this.cfg, hero = this.hero, n = hero.n
    // the object keeps turning (the site's swing for facing shapes, a slow spin for the rest)
    const yaw = (cfg.yaw ?? -0.55) + Math.sin(t * 0.5) * (cfg.swing ?? 0.35), pitch = cfg.pitch ?? 0.42
    hero.sample(yaw, pitch, t)
    const seedEnd = 0.55, maxd = n * 0.72
    hero.layout((i, j, k, x, y) => {
      const d = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / maxd, tb = seedEnd + clamp01(d + (hash(i, j + 7) - 0.5) * 0.35) * 0.5
      const u = clamp01((t - tb) / 0.5), e = outBack(u, 2.4), sc = 0.24 + 0.76 * e
      const scr = t < tb + 0.28   // still scrambling: the glyph flips every 1/15 s
      const glyph = scr ? 1 + Math.floor(hash(k, Math.floor(t * 15)) * 6) : undefined
      const on = t < seedEnd ? hash(k + 3, Math.floor(t * 15)) < 0.62 : u > 0 || true
      const tw = t > 2.1 && hash(k * 3.1, Math.floor(t * 8)) > 0.987
      return { x: x * sc, y: y * sc, z: 260 * (1 - u) * (1 - u), s: 1, rot: (hash(k, 1) - 0.5) * 0.7 * (1 - e), alpha: on ? (u > 0 && u < 0.3 ? (Math.floor(u * 40) % 2 ? 0.25 : 1) : 1) : 0, glyph: tw ? 6 : glyph, paper: tw }
    })
  }
  updateRest(t) {
    // panel and satellites
    const ps = markIn(t, 1.3); this.panel.visible = ps > 0 && !this.wall; this.panel.scale.setScalar(ps || 1)
    const place = (obj, home, at, dx, dy) => { const s = stepIn(t, at); obj.visible = s >= 0; obj.position.set(home.x + dx * s, home.y + dy * s, home.z) }
    place(this.legend, this.legendHome, 1.55, -70, 0); place(this.tile, this.tileHome, 1.7, 90, 40); place(this.thumb, this.thumbHome, 1.8, -90, -40)
    place(this.meter, this.meterHome, 1.9, 70, -60); place(this.prog, this.progHome, 1.9, -70, 0); place(this.ticks, this.ticksHome, 1.6, -70, 0)
    if (this.wall) [this.legend, this.tile, this.thumb, this.meter, this.prog, this.ticks].forEach((o) => (o.visible = false))
    this.tileField.sample(t * 0.6, 0.42, t); this.tileField.layout((i, j, k, x, y) => ({ x, y }))
    this.thumbField.sample(-0.5 + Math.sin(t * 0.7) * 0.5, 0.42, t); this.thumbField.layout((i, j, k, x, y) => ({ x, y, alpha: 0.9 }))
    const beat = Math.floor(t * 10); this.cols.forEach((c, i) => { const h = 2 + Math.floor(hash(i * 7, beat) * 12); c.children.forEach((s, k) => (s.visible = k < h)) })
    const fill = Math.floor(clamp01((t - 1.9) / (this.dur - 1.9)) * 48); this.progSegs.forEach((q, i) => (q.visible = i < fill))
  }
  finishFrame(t) {
    this.bento.update(t, (i) => { const a = t - (1.6 + i * 0.15); return a < 0 ? 0 : Math.min(1, (Math.floor(a / 0.06) + 1) / 4) })
    this.fx.update(t)
    const cs = this.cuts(); let cutAt = 0; for (const c of cs) if (t >= c[0]) cutAt = c[0]
    this.trackers.forEach((tr) => { tr.update(t, cutAt > 0 ? t - cutAt : 1); if (this.wall) tr.group.visible = false }); this.links.update(t)
    // pose the camera at the start of this cut, anchor the foreground there, then pose it for t
    const cs2 = this.cuts(); let c0 = 0; for (const c of cs2) if (t >= c[0]) c0 = c[0]
    this.shootCamera(c0 + 1e-4); this.camera.updateMatrixWorld(true); this.atmos.anchor(this.camera.matrixWorld)
    const fx = this.shootCamera(t); this.atmos.update(t, fx.cutIndex); return fx
  }

  // Cuts: the seed (wide), the burst (extreme close-up), a medium, the pull-back to the layout, then cuts that come
  // exponentially faster (each 0.78x the last), cycling through close-ups that start tight and pull out to reveal
  // what they're on. Each cut: [start, target, scale, yaw, pitch, push, dof]
  cuts() {
    if (this._cuts) return this._cuts
    const tr = (i) => this.trackers[i], V = (v) => [v.x, v.y, v.z]
    // a tracker shot: starts on its brackets, then tracks along its label while the value types in
    // a tracker shot: frames the whole word (name + value) dead centre, closing in with an exponential ease before
    // the letters start, then holds on it while they reveal. Scale fits the word to ~85% of the frame width.
    const along = (i, sc, yaw, pitch) => { const t = tr(i); if (!t) return [[0, 0, 0], 1, yaw, pitch, 0.04, 0]
      return [(tt) => t.wordFocus(tt), 1, yaw * 0.5, pitch * 0.5, 0, 1, 'words'] }
    const cuts = [
      [0.0, [0, 0, 0], 1.0, -3, 0, 0.05, 0],                      // the seed
      [0.55 + PRE, [120, 60, 0], 3.0, 18, -10, 0.12, 0.45],       // the burst, extreme close-up (cut in once it has begun)
      [1.45, [0, 0, 0], 0.92, 10, -6, 0.08, 0],                   // the layout, a medium
    ]
    if (this.wall) {    // the demonstration: four long moves, no labels
      const W = this.wall, sm = smooth
      return (this._cuts = [
        // [start, path(t) -> {x, y, z, scale, yaw, pitch, cant}]: slow, close, canted, each holding a Dutch angle that drifts
        [0, (t) => { const u = sm(t / 4.5); return { x: 0, y: 0, z: 0, scale: 4.2 + (1.55 - 4.2) * u, yaw: -8 + 12 * u, pitch: -4 * u, cant: -14 + 4 * u } }, 1, 0, 0, 0, 0, 'path'],
        [4.5, (t) => { const u = (t - 4.5) / 8.5; return { x: -330 + 660 * u, y: W.beamY(t) - 30, z: 0, scale: 2.5 + 0.2 * u, yaw: 26 - 6 * u, pitch: 14, cant: 16 - 5 * u } }, 1, 0, 0, 0, 0.3, 'path'],
        [13, (t) => { const u = sm((t - 13) / 4.3); return { x: -60, y: 40, z: 140, scale: 1.65 + 0.2 * u, yaw: 34 - 62 * u, pitch: -12, cant: -12 + 6 * u } }, 1, 0, 0, 0, 0, 'path'],
        [17.3, (t) => { const u = sm((t - 17.3) / 4.7); return { x: 0, y: 0, z: 340, scale: 2.0 + 1.6 * u, yaw: -12 + 14 * u, pitch: 4 - 6 * u, cant: 12 - 6 * u } }, 1, 0, 0, 0, 0.3, 'path'],
      ])
    }
    const angles = [[2.6, -10, 4], [2.3, 14, -6], [2.4, -16, 8], [2.4, 12, -8], [3.0, -14, 6]]
    this.sched.forEach((sh, k) => cuts.push([sh.start, ...along(sh.i, ...angles[k % angles.length])]))   // tracker shots, held until read
    cuts.push([this.finalAt - 0.45, [70, 40, 0], 5.0, -8, -4, -0.25, 1])        // close on the cells
    cuts.push([this.finalAt, [-60, -40, -220], 0.64, 7, -5, 0.14, 0])          // final: the trackers wire up to the backdrop
    // outro: exposure-ramp cuts onto each tracker in turn, pushing in hard and rolling on Z; the last one holds for the block reveal
    this.sched.forEach((sh, k) => { const t = tr(sh.i); if (!t) return; const c = t.wordCentre()
      cuts.push([this.outroAt + k * this.outroStep, [c.x - t.wordWidth() * 0.15, c.y, c.z], Math.min(4, (0.62 * 1920) / (t.wordWidth() + 60)), (k % 2 ? 8 : -8), (k % 2 ? -4 : 4), 0.35, 0.8, 'outro', k % 2 ? 1 : -1]) })
    return (this._cuts = cuts)
  }
  // exposure ramp (as in Part 1's ramp()): rises exponentially over 0.16s into each outro cut, then decays over 0.2s
  expoRamp(t) {
    let a = 0
    const marks = this.wall ? [4.5, 13, 17] : [0, 1, 2, 3, 4].map((k) => this.outroAt + k * this.outroStep)
    for (const c of marks) {
      if (t < c && t > c - 0.16) a = Math.max(a, 1.6 * Math.pow(2, 10 * ((t - c + 0.16) / 0.16 - 1)))
      if (t >= c && t < c + 0.2) a = Math.max(a, 1.6 * Math.pow(1 - (t - c) / 0.2, 3)) }
    if (this.wall) a *= 0.6
    return a
  }
  shootCamera(t) {
    const cuts = this.cuts(); let c = cuts[0], end = this.dur
    for (let i = 0; i < cuts.length; i++) if (t >= cuts[i][0]) { c = cuts[i]; end = i + 1 < cuts.length ? cuts[i + 1][0] : this.dur }
    const [start, tg0, sc, yaw, pitch, push, dof, mode, rollDir] = c, u = clamp01((t - start) / (end - start))
    const pp = mode === 'path' ? tg0(t) : null
    const wf = mode === 'words' ? tg0(t) : null
    const tg = pp ? [pp.x, pp.y, pp.z] : wf ? [wf.x, wf.y, wf.z] : typeof tg0 === 'function' ? tg0(t) : Array.isArray(tg0[0]) ? tg0[0].map((v, k) => v + (tg0[1][k] - v) * smooth((u - 0.15) / 0.8)) : tg0
    const ex = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, x)))        // expo out
    const into = t - start + PRE                                                      // every move is already PRE seconds in when its cut lands
    const pushIn = mode === 'outro' ? 1 + push * Math.pow(clamp01(into / 0.5), 1.4) : 1
    const scale = pp ? pp.scale : mode === 'outro' ? sc * pushIn : wf ? Math.min(6.5, (0.5 * 1920) / (wf.w + 70)) * (0.7 + 0.3 * ex(into / 0.4)) * (1 + 0.14 * smooth(wf.push)) : mode === 'expo' ? sc * (0.62 + 0.38 * ex(into / 0.45)) * (1 + push * smooth(u)) : sc * (1 + push * (push < 0 ? 1 - Math.pow(1 - clamp01(into / (end - start + PRE)), 4) : smooth(u))), dist = D0 / scale
    const yw = (pp ? pp.yaw : mode === 'expo' || mode === 'words' ? yaw * (1 - ex(into / 0.45)) + 1.5 * u : yaw + 2 * u) * Math.PI / 180, pt = (pp ? pp.pitch : pitch) * Math.PI / 180
    this.camera.position.set(tg[0] + dist * Math.sin(yw) * Math.cos(pt), tg[1] + dist * Math.sin(pt), tg[2] + dist * Math.cos(yw) * Math.cos(pt))
    this.camera.up.set(0, 1, 0); this.camera.lookAt(tg[0], tg[1], tg[2])
    this.camera.rotateZ((-4 + 0.8 * t) * Math.PI / 180)       // fixed-rate roll on Z through the whole shot
    if (pp && pp.cant) this.camera.rotateZ(pp.cant * Math.PI / 180)
    if (mode === 'outro') this.camera.rotateZ(rollDir * (3 + 11 * Math.pow(clamp01(into / 0.5), 1.5)) * Math.PI / 180)   // the outro cuts roll hard on Z
    const shake = 0.4 + 5.5 * Math.pow(t / this.dur, 2), f = Math.floor(t * 12)      // camera noise, building up
    this.camera.position.x += (hash(f, 1) - 0.5) * shake * 2; this.camera.position.y += (hash(f, 2) - 0.5) * shake * 2; this.camera.rotateZ((hash(f, 3) - 0.5) * shake * 0.002)
    const sinceCut = t - start
    const ci = cuts.indexOf(c)
    return { focus: dist, range: this.wall ? 1300 : dof ? 70 / dof : 520, bokeh: this.wall ? 0.3 : dof ? 2.2 * dof : 0.85, flare: start > 0 ? Math.max(0, 1 - sinceCut / 0.28) : 0,
      cutAge: sinceCut, cutIndex: ci, invert: start > 0 && ci % 5 === 2 && sinceCut < 2 / 30 ? 1 : 0, tear: Math.max(start > 0 ? 0.55 * Math.max(0, 1 - sinceCut / 0.12) : 0, ci === cuts.length - 1 ? 0 : Math.pow(t / this.dur, 3) * 0.15), final: ci === cuts.length - 1 && mode !== 'outro',
      expo: this.expoRamp(t), block: clamp01((t - (this.dur - 0.9)) / 0.75) }
  }
}
