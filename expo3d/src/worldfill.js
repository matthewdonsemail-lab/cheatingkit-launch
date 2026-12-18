// Fills the demonstration world so no edge is ever in frame and the negative space always has something in it:
// a far grid to the horizon, a ring of hundreds of dim background buildings, and ctOS-style data panels drifting in the
// sky (rows of mono data and mini bar meters), billboarded, flickering on and off in steps. Deterministic from t.
import * as THREE from 'three/webgpu'
import { C, hash } from './look.js'

export class WorldFill {
  constructor() {
    this.group = new THREE.Group()
    // far grid
    const g = []; for (let i = -42; i <= 42; i++) { const c = i * 290; g.push(c, -1, -12200, c, -1, 12200, -12200, -1, c, 12200, -1, c) }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(g, 3)); this.group.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x242424 })))
    // background city: boxes in a ring around the main grid, edges merged into one geometry
    const P = [], box = (x, z, w, h) => { const a = [[-w, 0, -w], [w, 0, -w], [w, 0, w], [-w, 0, w]], b = a.map(([x1, , z1]) => [x1, h, z1])
      for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; for (const [p, q] of [[a[k], a[n]], [b[k], b[n]], [a[k], b[k]]]) P.push(x + p[0], p[1], z + p[2], x + q[0], q[1], z + q[2]) } }
    for (let i = 0; i < 420; i++) { const ang = hash(i, 61) * Math.PI * 2, r = 2300 + Math.pow(hash(i, 62), 0.7) * 9000, x = Math.cos(ang) * r, z = Math.sin(ang) * r
      if (Math.abs(x) < 1700 && Math.abs(z) < 1100) continue; box(x, z, 50 + hash(i, 63) * 110, 80 + Math.pow(hash(i, 64), 2) * 1400) }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.group.add(new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: 0x3a3a3a })))
    // data panels in the sky
    this.panels = []
    for (let i = 0; i < 34; i++) {
      const cv = document.createElement('canvas'); cv.width = 320; cv.height = 200; const x = cv.getContext('2d')
      x.strokeStyle = '#6b6b6b'; x.lineWidth = 2; x.strokeRect(1, 1, 318, 198); x.fillStyle = '#fafafa'; x.fillRect(10, 10, 60 + hash(i, 1) * 120, 10)
      x.font = '16px "Helvetica Neue", Helvetica, Arial, sans-serif'; x.fillStyle = '#8c8c8c'
      for (let r = 0; r < 6; r++) { let s = ''; for (let k = 0; k < 4; k++) s += Math.floor(hash(i * 7 + r, k) * 65535).toString(16).toUpperCase().padStart(4, '0') + ' '; x.fillText(s, 12, 46 + r * 20) }
      for (let b = 0; b < 14; b++) { const h = 6 + hash(i + b, 9) * 40; x.fillStyle = hash(i, b) > 0.85 ? '#54d483' : '#484848'; x.fillRect(12 + b * 21, 190 - h, 14, h) }
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace
      const m = new THREE.Mesh(new THREE.PlaneGeometry(320, 200), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.5, depthWrite: false }))
      const ang = hash(i, 71) * Math.PI * 2, r = 2400 + hash(i, 72) * 4200
      m.userData = { base: new THREE.Vector3(Math.cos(ang) * r, 500 + hash(i, 73) * 1900, Math.sin(ang) * r), seed: i, s: 1.4 + hash(i, 74) * 2.2 }
      this.group.add(m); this.panels.push(m)
    }
  }
  update(t, camera) {
    for (const m of this.panels) { const { base, seed, s } = m.userData
      m.position.set(base.x + Math.sin(t * 0.15 + seed) * 120, base.y + Math.sin(t * 0.21 + seed * 2) * 60, base.z); m.quaternion.copy(camera.quaternion); m.scale.setScalar(s)
      const f = Math.floor(t * 4); m.visible = hash(seed, Math.floor(f / 6)) > 0.25 && hash(seed + 3, f) > 0.06 }
  }
}
