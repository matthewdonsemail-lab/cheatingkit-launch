// A site 3D object drawn as a field of 1-bit glyph tiles. The object is ray-marched every frame (the site's own
// render(): same light, same `green` accent) onto an N x N grid; each cell's light picks its glyph. One instanced
// mesh holds every cell; glyph index, colour and alpha are per-instance attributes read by a TSL material.
import * as THREE from 'three/webgpu'
import { instancedBufferAttribute, texture, uv, vec2, float } from 'three/tsl'
import { shapes, isGreen } from './shapes.js'
import { C, GLYPHS, hash, pickGlyph } from './look.js'

const { sin, cos, max, min, hypot } = Math
const col = (hex) => new THREE.Color(hex)
// the glyph-tile material: per-instance glyph index (atlas column) and rgba tint, alpha-tested so it writes depth
export function glyphMaterial(atlas, glyphAttr, tintAttr) {
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true, alphaTest: 0.05, side: THREE.DoubleSide })
  const g = instancedBufferAttribute(glyphAttr), t = instancedBufferAttribute(tintAttr)
  mat.colorNode = t.xyz; mat.opacityNode = texture(atlas, uv().add(vec2(g, float(0))).div(vec2(float(GLYPHS), float(1)))).a.mul(t.w)
  return mat
}

export class GlyphField {
  constructor(atlas, { shape = 'stack', n = 44, cell = 22, grey = C.mid, accent = C.green } = {}) {
    this.shape = shapes[shape]; this.n = n; this.cell = cell
    const count = n * n
    this.glyph = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    this.glyph.setUsage(THREE.DynamicDrawUsage); this.tint.setUsage(THREE.DynamicDrawUsage)
    // glyphs write depth (alpha-tested) so depth of field keeps the object sharp when it's in focus
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true, alphaTest: 0.05, side: THREE.DoubleSide })
    const g = instancedBufferAttribute(this.glyph), t = instancedBufferAttribute(this.tint)
    const a = texture(atlas, uv().add(vec2(g, float(0))).div(vec2(float(GLYPHS), float(1))))
    mat.colorNode = t.xyz
    mat.opacityNode = a.a.mul(t.w)
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(cell, cell), mat, count)
    this.mesh.frustumCulled = false
    this.colGrey = col(grey); this.colAccent = col(accent); this.colPaper = col(C.paper)
    this.level = new Float32Array(count); this.accent = new Uint8Array(count)
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3()
  }
  // the site's render(): yaw/pitch view, ray-march, light from the same direction, accent from `green`
  sample(yaw, pitch, t) {
    const { n, shape } = this, unit = n / 3.3, [sy, cy, sp, cp] = [sin(yaw), cos(yaw), sin(pitch), cos(pitch)]
    const at = (u, v, d) => { const y = v * cp - d * sp, z = v * sp + d * cp; return shape(u * cy + z * sy, y, z * cy - u * sy, t) }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i, u = (i + 0.5 - n / 2) / unit, v = (n / 2 - j - 0.5) / unit
      this.level[k] = 0; this.accent[k] = 0
      if (u * u + v * v > 3.6) continue
      let d = 2, hit = false
      for (let s = 0; s < 48 && d > -2; s++) { const gap = at(u, v, d); if (gap < 0.012) { hit = true; break } d -= gap * 0.9 }
      if (!hit) continue
      const base = at(u, v, d), acc = isGreen()
      const nx = at(u + 0.02, v, d) - base, ny = at(u, v + 0.02, d) - base, nz = at(u, v, d + 0.02) - base
      const lit = max(0, (nx * -0.5 + ny * 0.68 + nz * 0.54) / (hypot(nx, ny, nz) || 1))
      this.level[k] = min(1, max(0.17, (acc ? 0.62 + lit * 0.4 : 0.12 + lit * 0.8) + (hash(i, j) - 0.5) * 0.26)); this.accent[k] = acc ? 1 : 0
    }
  }
  // place every cell. f(i, j, k) -> { x, y, z, s, rot, alpha, glyph?, paper? } or null to hide
  layout(f) {
    const { n, cell, m, q, v, s } = this, half = n / 2, e = new THREE.Euler()
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i, lv = this.level[k]
      let g = lv ? pickGlyph(lv) : 0
      const p = g ? f(i, j, k, (i + 0.5 - half) * cell, (half - j - 0.5) * cell) : null
      if (!p) { this.tint.setW(k, 0); m.makeScale(0, 0, 0); this.mesh.setMatrixAt(k, m); continue }
      if (p.glyph !== undefined) g = p.glyph
      e.set(p.rx || 0, p.ry || 0, p.rot || 0); q.setFromEuler(e); v.set(p.x, p.y, p.z || 0); s.setScalar(p.s ?? 1)
      m.compose(v, q, s); this.mesh.setMatrixAt(k, m)
      const c = p.paper ? this.colPaper : this.accent[k] ? this.colAccent : this.colGrey
      this.glyph.setX(k, g); this.tint.setXYZW(k, c.r, c.g, c.b, p.alpha ?? 1)
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.glyph.needsUpdate = true; this.tint.needsUpdate = true
  }
}
