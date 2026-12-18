// Atmosphere: shafts of light angling in from the upper left (additive gradient planes), dust motes that only light up
// inside the shafts, and out-of-focus foreground elements in the top and bottom of frame (attached to the camera,
// rearranged on every cut) so the frame has depth in front of the subject as well as behind it.
import * as THREE from 'three/webgpu'
import { C, hash, clamp01 } from './look.js'

function beamTexture() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d')
  const along = g.createLinearGradient(0, 0, 512, 0); along.addColorStop(0, 'rgba(255,255,255,0.9)'); along.addColorStop(0.55, 'rgba(255,255,255,0.35)'); along.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = along; g.fillRect(0, 0, 512, 128)
  g.globalCompositeOperation = 'destination-in'; const across = g.createLinearGradient(0, 0, 0, 128)
  across.addColorStop(0, 'rgba(0,0,0,0)'); across.addColorStop(0.5, 'rgba(0,0,0,1)'); across.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = across; g.fillRect(0, 0, 512, 128)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t
}

export class Atmos {
  constructor(scene, camera, atlas) {
    // light shafts: long soft planes from up-left, slightly different angles and depths
    const tex = beamTexture(); this.beams = []
    const spec = [[-1700, 1250, -260, -0.5, 4200, 520, 0.24, 0xbff5d6], [-1400, 1400, -700, -0.62, 4600, 780, 0.18, 0x9fe9bd], [-2100, 900, -1000, -0.38, 5000, 640, 0.14, 0xfff3dc]]
    for (const [x, y, z, rot, w, h, o, col] of spec) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
      m.geometry.translate(w / 2, 0, 0); m.position.set(x, y, z); m.rotation.z = rot; m.renderOrder = 30; scene.add(m); this.beams.push({ m, x, y, z, rot, o, h })
    }
    // dust motes in the shafts
    this.N = 520; this.motes = new THREE.InstancedMesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), this.N)
    this.motes.frustumCulled = false; this.motes.renderOrder = 31; scene.add(this.motes); this.motes.setColorAt(0, new THREE.Color(0))
    this.mp = Array.from({ length: this.N }, (_, i) => ({ x: (hash(i, 41) - 0.5) * 4200, y: (hash(i, 42) - 0.5) * 2600, z: -1100 + hash(i, 43) * 1000, s: 0.6 + hash(i, 44) * 1.8, ph: hash(i, 45) * 6.28 }))
    // foreground, top and bottom of frame, close to the lens (camera children, so they're always in frame)
    this.fore = new THREE.Group(); this.fore.matrixAutoUpdate = false; scene.add(this.fore); this.items = []   // world space, anchored per cut (parallax with the camera)
    const glyph = (idx, size, col, o) => { const t = atlas.clone(); t.repeat.set(1 / 7, 1); t.offset.set(idx / 7, 0); t.needsUpdate = true
      return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: o, depthWrite: true, alphaTest: 0.05 })) }
    const quad = (w, h, col, o) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: true }))
    const kinds = [() => glyph(5, 60, C.paper, 0.4), () => glyph(4, 66, C.muted, 0.45), () => glyph(6, 44, C.green, 0.5), () => glyph(2, 72, C.paper, 0.32), () => glyph(5, 90, C.green, 0.35),
      () => { const g = new THREE.Group(); g.add(quad(260, 1.6, C.paper, 0.45)); for (let k = 0; k < 18; k++) { const t = quad(1.4, k % 5 ? 6 : 14, C.paper, 0.45); t.position.x = -130 + k * 15; t.position.y = -4; g.add(t) } return g },
      () => { const g = new THREE.Group(); g.add(quad(70, 2.5, C.paper, 0.5)); const v = quad(2.5, 70, C.paper, 0.5); v.position.set(-35, -35, 0); g.add(v); return g },
      () => quad(180, 10, C.green, 0.4)]
    for (let i = 0; i < 10; i++) { const o = kinds[i % kinds.length](); o.renderOrder = 40; this.fore.add(o); this.items.push(o) }
  }
  // anchor: the camera's world matrix at the start of the current cut; the foreground is laid out in front of that pose
  // and stays put, so the camera's moves during the cut carry it past with real parallax
  anchor(matrix) { this.fore.matrix.copy(matrix); this.fore.matrixWorldNeedsUpdate = true }
  update(t, cutIndex) {
    // shafts breathe slowly
    this.beams.forEach((b, i) => { b.m.material.opacity = b.o * (0.75 + 0.25 * Math.sin(t * 0.7 + i * 1.7)); b.m.rotation.z = b.rot + Math.sin(t * 0.2 + i) * 0.015 })
    // motes drift; brightness by distance to the nearest shaft's axis
    const m = new THREE.Matrix4(), c = new THREE.Color()
    this.mp.forEach((p, i) => {
      const x = p.x + Math.sin(t * 0.3 + p.ph) * 40 + t * 12, y = p.y + Math.cos(t * 0.25 + p.ph) * 30 - t * 6, z = p.z
      let lit = 0; for (const b of this.beams) { const dx = x - b.x, dy = y - b.y, ca = Math.cos(b.rot), sa = Math.sin(b.rot), along = dx * ca + dy * sa, across = -dx * sa + dy * ca
        if (along > 0) lit = Math.max(lit, clamp01(1 - Math.abs(across) / (b.h * 0.5)) * clamp01(1 - along / 4400)) }
      m.makeScale(p.s, p.s, 1).setPosition(x, y, z); this.motes.setMatrixAt(i, m); c.setScalar(0.08 + 0.9 * lit * (0.6 + 0.4 * Math.sin(t * 3 + p.ph))); this.motes.setColorAt(i, c)
    })
    this.motes.instanceMatrix.needsUpdate = true; if (this.motes.instanceColor) this.motes.instanceColor.needsUpdate = true
    // foreground: a new arrangement on each cut, half in the top band, half in the bottom band, drifting slowly
    this.items.forEach((o, i) => { const s = cutIndex * 17 + i * 3, top = i % 2 === 0, z = -(360 + hash(s, 1) * 260), half = Math.tan((15 * Math.PI) / 180) * -z
      const x = (hash(s, 2) - 0.5) * 2 * half * 1.78 * 0.95, y = (top ? 1 : -1) * half * (0.72 + hash(s, 3) * 0.3)
      o.visible = hash(s, 4) < 0.75; o.position.set(x, y, z); o.rotation.z = (hash(s, 5) - 0.5) * 0.4 })
  }
}
