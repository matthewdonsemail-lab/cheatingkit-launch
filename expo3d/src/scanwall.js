// The demonstration beat (CyberKit, as responsible disclosure): a wall of 54 anonymous app tiles (the 54 installers
// analysed). It bursts out of the seed, then a scan beam sweeps it row by row; each tile scrambles and settles as it's
// read. 20 go green (the apps with exposed secrets) and their name bars are covered with the site's checker ("held
// back"); 32 carry a small paper mark (known CVEs). Counts from CyberKit data/cyberkit.db, 2026-12-17. No names, no
// keys, no methods: the "name" bars are plain grey bars, there is nothing under the covers.
import * as THREE from 'three/webgpu'
import { C, GLYPHS, hash, clamp01, outBack } from './look.js'
import { glyphMaterial, GlyphField } from './glyphfield.js'
import { Links } from './trackers.js'

const COLS = 9, ROWS = 6, N = 54, TILE = 112, GAP = 32, CELLS = 7, CS = 13
export const WALL_W = COLS * TILE + (COLS - 1) * GAP, WALL_H = ROWS * (TILE + 18) + (ROWS - 1) * GAP

export class ScanWall {
  constructor(atlas) {
    this.group = new THREE.Group()
    const count = N * CELLS * CELLS
    this.glyph = new THREE.InstancedBufferAttribute(new Float32Array(count), 1); this.tint = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    this.cells = new THREE.InstancedMesh(new THREE.PlaneGeometry(CS, CS), glyphMaterial(atlas, this.glyph, this.tint), count); this.cells.frustumCulled = false; this.group.add(this.cells)
    // exactly 20 green (secrets) and 32 marked (CVEs), picked deterministically
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => hash(a, 77) - hash(b, 77))
    this.green = new Set(order.slice(0, 20)); this.cve = new Set(Array.from({ length: N }, (_, i) => i).sort((a, b) => hash(a, 91) - hash(b, 91)).slice(0, 32))
    this.tiles = Array.from({ length: N }, (_, i) => { const c = i % COLS, r = Math.floor(i / COLS)
      return { i, c, r, x: -WALL_W / 2 + TILE / 2 + c * (TILE + GAP), y: WALL_H / 2 - TILE / 2 - r * (TILE + 18 + GAP), pat: Array.from({ length: CELLS * CELLS }, (_, k) => {
        // a little package/box mark per tile: border cells + a few inner ones, glyphs varied by the site's hash
        const a = k % CELLS, b = Math.floor(k / CELLS), edge = a === 0 || b === 0 || a === CELLS - 1 || b === CELLS - 1, inner = hash(i * 13 + a, b) > 0.55
        return edge ? 2 + Math.floor(hash(i, k) * 3) : inner ? 4 + Math.floor(hash(k, i) * 3) : 0 }) } })
    // name bars (plain grey: there is no name) and the checker covers that wipe over the green tiles' bars
    const bar = (w, h, hex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: hex }))
    this.bars = this.tiles.map((t) => { const b = bar(TILE * 0.8, 9, C.steel); b.position.set(t.x - TILE * 0.1, t.y - TILE / 2 - 14, 0); this.group.add(b); return b })
    this.covers = this.tiles.map((t) => { if (!this.green.has(t.i)) return null
      const g = new THREE.Group(); for (let k = 0; k < 18; k++) for (let j = 0; j < 3; j++) if ((k + j) % 2 === 0) { const q = bar(5, 5, C.mid); q.position.set(k * 5 + 2.5, j * 5 - 5, 0); g.add(q) }
      const bg = bar(90, 15, C.dark); bg.position.set(45, 0, -0.5); g.add(bg); g.position.set(t.x - TILE * 0.1 - 45, t.y - TILE / 2 - 14, 1); this.group.add(g); return g })
    this.marks = this.tiles.map((t) => { if (!this.cve.has(t.i)) return null; const m = bar(10, 10, C.paper); m.position.set(t.x + TILE / 2 - 2, t.y + TILE / 2 - 2, 1); this.group.add(m); return m })
    // the scan beam: a paper hairline with a soft green band above it
    this.beam = new THREE.Group(); const line = bar(WALL_W + 160, 2.5, C.paper); this.beam.add(line)
    const band = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W + 160, 70), new THREE.MeshBasicMaterial({ color: C.green, transparent: true, opacity: 0.12, depthWrite: false })); band.position.y = 36; this.beam.add(band)
    this.beam.position.z = 3; this.group.add(this.beam)
    this.m = new THREE.Matrix4(); this.cG = new THREE.Color(C.green); this.cGrey = new THREE.Color(C.mid); this.cPaper = new THREE.Color(C.paper)
    this.scanAt = 4.8; this.rowT = 1.35                    // slow: well over a second per row
    this.riseAt = 13.4; this.lockAt = 17.3
    // the padlock (the site's lock object, as glyph tiles) that assembles in front of the wall at the end
    this.lock = new GlyphField(atlas, { shape: 'lock', n: 34, cell: 24 }); this.lock.mesh.position.z = 340; this.group.add(this.lock.mesh)
    this.links = new Links(); this.group.add(this.links.group)
    ;[...this.green].forEach((i, k) => { const p = this.tilePos(i); p.z = 220; this.links.add(p, new THREE.Vector3(0, 0, 340), this.lockAt - 0.7 + k * 0.025) })
  }
  // world position of a tile (for trackers), and pick helpers
  tilePos(i) { const t = this.tiles[i]; return new THREE.Vector3(t.x, t.y, 0) }
  firstGreen() { return [...this.green].sort((a, b) => a - b)[2] }
  firstCve() { return [...this.cve].filter((i) => !this.green.has(i)).sort((a, b) => b - a)[0] }
  beamY(t) { const p = clamp01((t - this.scanAt) / (ROWS * this.rowT)); return WALL_H / 2 - p * WALL_H }
  scannedAt(t) { return this.scanAt + t.r * this.rowT + (t.c / COLS) * this.rowT * 0.6 }
  update(t) {
    const m = this.m; let k = 0
    const scanEnd = this.scanAt + ROWS * this.rowT
    for (const T of this.tiles) {
      // burst from the seed: every tile starts packed in the centre and flies to its place (overshoot), by distance
      const d = Math.hypot(T.c - COLS / 2, T.r - ROWS / 2) / 5, tb = 0.55 + clamp01(d + (hash(T.i, 5) - 0.5) * 0.3) * 0.55
      const u = clamp01((t - tb) / 0.55), e = outBack(u, 2.2), sc = 0.2 + 0.8 * e
      const isG0 = this.green.has(T.i), ra = isG0 ? clamp01((t - this.riseAt - (T.r * 0.22 + T.c * 0.07)) / 1.1) : 0
      const lift = (1 - Math.pow(1 - ra, 3)) * 240, fadeG = isG0 ? 1 - clamp01((t - this.lockAt - 0.2) / 0.8) : 1
      const tx = T.x * sc, ty = T.y * sc, tz = 220 * (1 - u) * (1 - u) + lift, rot = (hash(T.i, 6) - 0.5) * 0.8 * (1 - e)
      const sAt = this.scannedAt(T), sAge = t - sAt, scanning = sAge >= 0 && sAge < 0.3, done = sAge >= 0.3
      const fu = clamp01(sAge / 0.6), flip = fu * fu * (3 - 2 * fu) * Math.PI * 2, fc = Math.cos(flip), fs = Math.sin(flip), pop = Math.sin(fu * Math.PI) * 60
      const isG = this.green.has(T.i)
      for (let j = 0; j < CELLS * CELLS; j++, k++) {
        const g0 = T.pat[j]; if (!g0) { m.makeScale(0, 0, 0); this.cells.setMatrixAt(k, m); this.tint.setW(k, 0); continue }
        const a = j % CELLS, b = Math.floor(j / CELLS), lx = (a - (CELLS - 1) / 2) * CS, ly = ((CELLS - 1) / 2 - b) * CS
        const scr = t < tb + 0.25 || scanning, gl = scr ? 1 + Math.floor(hash(k, Math.floor(t * 12)) * 6) : g0
        const ry = ly * fc, rz = ly * fs
        m.makeRotationX(flip).premultiply(new THREE.Matrix4().makeRotationZ(rot)).setPosition(tx + lx * sc, ty + ry * sc, tz + pop + rz * sc); m.scale(new THREE.Vector3(sc, sc, 1)); this.cells.setMatrixAt(k, m)
        const c = scanning ? this.cPaper : done && isG ? this.cG : this.cGrey, on = t < 0.55 ? (hash(k, Math.floor(t * 12)) < 0.6 ? 1 : 0) : 1
        this.glyph.setX(k, gl); this.tint.setXYZW(k, c.r, c.g, c.b, (done && !isG ? (t > this.lockAt ? 0.3 : 0.55) : 1) * on * fadeG)
      }
      // bars, covers, marks follow the tile; covers wipe on once the tile is read
      const bar = this.bars[T.i]; bar.visible = u > 0.9; bar.position.set(tx - TILE * 0.1 * sc, ty - (TILE / 2 + 14) * sc, tz)
      const cv = this.covers[T.i]; if (cv) { const w = clamp01((sAge - 0.1) / 0.3); cv.visible = w > 0; cv.scale.set(Math.max(0.001, Math.floor(w * 6) / 6), 1, 1); cv.position.set(tx - TILE * 0.1 * sc - 45, ty - (TILE / 2 + 14) * sc, tz + 1) }
      const mk = this.marks[T.i]; if (mk) { mk.visible = done && Math.floor(t * 4 + T.i) % 6 !== 0; mk.position.set(tx + (TILE / 2 - 2) * sc, ty + (TILE / 2 - 2) * sc, tz + 1) }
    }
    this.cells.instanceMatrix.needsUpdate = true; this.glyph.needsUpdate = true; this.tint.needsUpdate = true
    // the lock: assembles from the centre outward (overshoot, scrambling) once the findings are wired in
    this.lock.sample(-0.5 + Math.sin(t * 0.4) * 0.3, 0.42, t)
    this.lock.layout((i, j, k, x, y) => { if (t < this.lockAt) return null; const n = this.lock.n, d = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n * 0.7)
      const tb = this.lockAt + d * 0.9, u = clamp01((t - tb) / 0.5), e = outBack(u, 2.2); if (u <= 0) return null
      return { x: x * (0.3 + 0.7 * e), y: y * (0.3 + 0.7 * e), z: 0, glyph: u < 0.5 ? 1 + Math.floor(hash(k, Math.floor(t * 12)) * 6) : undefined } })
    this.links.update(t); this.links.group.visible = t < this.lockAt + 1.2
    // the beam: travels down the rows while the scan runs
    const p = clamp01((t - this.scanAt) / (scanEnd - this.scanAt)); this.beam.visible = t >= this.scanAt && t < scanEnd + 0.15
    this.beam.position.y = WALL_H / 2 - p * WALL_H
  }
}
