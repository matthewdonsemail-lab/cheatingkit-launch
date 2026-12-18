// Negative-space effects: a field of faint hairlines behind the scene (between the panel and the bento backdrop).
// Long lines draw across with an expo snap, carry ruler ticks that appear as the line passes, hold, then retract;
// small crosshairs blink at random points. Low-opacity greys (a few paper highlights) so the empty areas always have
// something moving without competing with the subject. Deterministic from t.
import * as THREE from 'three/webgpu'
import { hash, clamp01 } from './look.js'

const LINES = 72, TICKS = 70, CROSS = 60, PANELS = 14
export class FieldFX {
  constructor(dur) {
    this.dur = dur
    const geo = new THREE.PlaneGeometry(1, 1), mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, opacity: 1 })
    this.mesh = new THREE.InstancedMesh(geo, mat, LINES * (1 + TICKS) + CROSS * 2 + PANELS * 5); this.mesh.frustumCulled = false; this.mesh.renderOrder = -5
    this.m = new THREE.Matrix4(); this.c = new THREE.Color(); this.mesh.setColorAt(0, this.c.setScalar(0))
    this.lines = Array.from({ length: LINES }, (_, i) => {
      const horiz = hash(i, 1) < 0.55, life = 2.2 + hash(i, 2) * 2.6, at = hash(i, 3) * (dur + 1) - 1
      return { horiz, at, life, len: 1400 + hash(i, 4) * 2600, x: (hash(i, 5) - 0.5) * 5200, y: (hash(i, 6) - 0.5) * 3000, z: -140 - hash(i, 7) * 820,
        dir: hash(i, 8) < 0.5 ? -1 : 1, bright: hash(i, 9) > 0.86, tickGap: 36 + Math.floor(hash(i, 10) * 3) * 12 }
    })
    this.cross = Array.from({ length: CROSS }, (_, i) => ({ x: (hash(i, 21) - 0.5) * 4600, y: (hash(i, 22) - 0.5) * 2600, z: -140 - hash(i, 23) * 700, seed: i }))
    // frosted panels: translucent dark fills with a hairline border, wiping in left to right, then out
    this.panels = Array.from({ length: PANELS }, (_, i) => ({ x: (hash(i, 31) - 0.5) * 4400, y: (hash(i, 32) - 0.5) * 2400, z: -260 - hash(i, 33) * 600,
      w: 260 + hash(i, 34) * 520, h: 120 + hash(i, 35) * 300, at: hash(i, 36) * dur, life: 2.5 + hash(i, 37) * 2.5 }))
  }
  put(n, x, y, z, w, h, g) { if (g <= 0 || w <= 0 || h <= 0) this.m.makeScale(0, 0, 1); else this.m.makeScale(w, h, 1).setPosition(x, y, z); this.mesh.setMatrixAt(n, this.m); this.c.setScalar(Math.max(0, g)); this.mesh.setColorAt(n, this.c) }
  update(t) {
    let n = 0
    const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -9 * Math.max(0, u)))
    for (const L of this.lines) {
      const a = t - L.at, on = a >= 0 && a < L.life
      const grow = on ? ex(a / 0.55) : 0, gone = on ? clamp01((a - (L.life - 0.4)) / 0.4) : 1
      const g = on ? (L.bright ? 0.6 : 0.3) * (1 - Math.floor(gone * 4) / 4) : 0
      // the drawn length: grows from one end (dir), retracts from the same end
      const len = L.len * grow * (1 - ex(gone)), start = -L.len / 2 * L.dir, mid = start + (len / 2) * L.dir
      if (L.horiz) this.put(n++, L.x + mid, L.y, L.z, len, 1.4, g); else this.put(n++, L.x, L.y + mid, L.z, 1.4, len, g)
      for (let k = 0; k < TICKS; k++) {
        const d = k * L.tickGap, visible = d < len && d < L.len, big = k % 5 === 0, tl = big ? 22 : 10, off = start + d * L.dir
        const tg = visible ? g * (big ? 1 : 0.7) : 0
        if (L.horiz) this.put(n++, L.x + off, L.y - tl / 2, L.z, 1.2, tl, tg); else this.put(n++, L.x + tl / 2, L.y + off, L.z, tl, 1.2, tg)
      }
    }
    for (const X of this.cross) {
      const f = Math.floor(t * 6), on = hash(X.seed, f) > 0.5 && t > 0.6, g = on ? (hash(X.seed + 7, f) > 0.88 ? 0.7 : 0.32) : 0, s = 30
      this.put(n++, X.x, X.y, X.z, s, 1.4, g); this.put(n++, X.x, X.y, X.z, 1.4, s, g)
    }
    for (const P of this.panels) {
      const a = t - P.at, on = a >= 0 && a < P.life, wipe = on ? ex(a / 0.5) * (1 - ex((a - (P.life - 0.35)) / 0.35)) : 0, w = P.w * wipe, x = P.x - P.w / 2 + w / 2
      this.put(n++, x, P.y, P.z - 1, w, P.h, on ? 0.07 : 0)                                  // the frosted fill
      const g = on ? 0.32 : 0
      this.put(n++, x, P.y + P.h / 2, P.z, w, 1.3, g); this.put(n++, x, P.y - P.h / 2, P.z, w, 1.3, g)
      this.put(n++, P.x - P.w / 2, P.y, P.z, 1.3, P.h * wipe, g); this.put(n++, P.x - P.w / 2 + w, P.y, P.z, 1.3, P.h * wipe, g * 1.6)   // the wiping edge, brighter
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
}
