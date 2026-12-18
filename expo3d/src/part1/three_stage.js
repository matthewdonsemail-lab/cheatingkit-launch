// Three.js for Part 1: (1) 3D stages, comps on planes in 3D space filmed by a moving perspective camera (the AE/Effectcraft
// camera of buildBuying / buildClaudeCode: zoom 1600 on a 1920 x 1080 frame, point of interest + distance + yaw + pitch);
// (2) the screen look, one shader for the Spherize bulge and the CRT-Emulator style 10 (lens curve, RGB pixel grid,
// scanlines, glow, grain), applied over a whole comp.
import * as THREE from 'three'

let gl = null
function glr(w, h) {
  if (!gl) { gl = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.outputColorSpace = THREE.SRGBColorSpace }
  const s = gl.getSize(new THREE.Vector2()); if (s.x !== w || s.y !== h) gl.setSize(w, h, false); return gl
}
const FOV = (2 * Math.atan(540 / 1600) * 180) / Math.PI   // AE camera zoom 1600 on a 1080-high frame
const toThree = (x, y, z) => new THREE.Vector3(x - 960, 540 - y, -z)

// a texture that shows a comp: redrawn each frame from the 2D renderer
class CompTexture {
  constructor(src, scale) { this.src = src; this.k = scale; this.cv = document.createElement('canvas'); this.cv.width = Math.round(src.width * scale); this.cv.height = Math.round(src.height * scale); this.g = this.cv.getContext('2d')
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.generateMipmaps = true }
  draw(R, t) { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); if (this.src.bg) { g.fillStyle = `rgb(${this.src.bg.map((c) => Math.round(c * 255))})`; g.fillRect(0, 0, this.cv.width, this.cv.height) }
    g.setTransform(this.k, 0, 0, this.k, 0, 0); R.drawComp(g, this.src, t, 1); this.tex.needsUpdate = true }
}

// planes: [{ src, inPoint, outPoint, startTime, at: (t) => ({ pos: [x, y, z], anchor: [ax, ay], scale: s (percent), rot: deg, opacity: 0-100 }), res }]
// cam: (t) => [poiX, poiY, distance, yawDeg, pitchDeg]
export class Stage {
  constructor(planes, cam, bg = [0, 0, 0]) { this.planes = planes; this.cam = cam; this.bg = bg; this.scene = null }
  build() {
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(...this.bg)
    this.camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 5, 50000)
    this.items = this.planes.map((p, i) => { const ct = new CompTexture(p.src, p.res || Math.min(1, 2880 / p.src.width)), w = p.src.width, h = p.src.height
      const mat = new THREE.MeshBasicMaterial({ map: ct.tex, transparent: !!p.transparent, depthWrite: !p.transparent, side: THREE.DoubleSide, toneMapped: false })
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), grp = new THREE.Group(); grp.add(mesh); grp.renderOrder = i; mesh.renderOrder = i; this.scene.add(grp)
      return { p, ct, mesh, grp, w, h } })
  }
  aim(c) { const ry = (c[3] * Math.PI) / 180, rx = (c[4] * Math.PI) / 180, d = c[2]
    this.camera.position.copy(toThree(c[0] + d * Math.sin(ry) * Math.cos(rx), c[1] + d * Math.sin(rx), -d * Math.cos(ry) * Math.cos(rx))); this.camera.up.set(0, 1, 0); this.camera.lookAt(toThree(c[0], c[1], 0)); if (c[5]) this.camera.rotateZ((c[5] * Math.PI) / 180) }   // c[5]: roll (cant), deg
  render(R, t, W, H) {
    if (!this.scene) this.build()
    const c = this.cam(t); this.aim(c)
    for (const it of this.items) { const p = it.p, on = t >= (p.inPoint ?? -1e9) && t < (p.outPoint ?? 1e9); it.grp.visible = on; if (!on) continue
      const a = p.at(t), s = (a.scale ?? 100) / 100; it.ct.draw(R, t - (p.startTime || 0))
      it.grp.position.copy(toThree(...a.pos)); it.grp.rotation.set(0, 0, (-(a.rot || 0) * Math.PI) / 180); it.grp.scale.set(s, s, s)
      const an = a.anchor || [it.w / 2, it.h / 2]; it.mesh.position.set(it.w / 2 - an[0], -(it.h / 2 - an[1]), 0); it.mesh.material.opacity = (a.opacity ?? 100) / 100 }
    const r = glr(W, H)
    // camera motion blur (180 deg shutter): how far the picture moves in half a frame, from the point of interest's travel and
    // the push (distance) and turn; past ~1.5 px, several sub-frame camera positions are rendered and averaged
    const sh = 0.5 / 30, c0 = this.cam(t - sh / 2), c1 = this.cam(t + sh / 2), f = 1600 * (W / 1920)
    const disp = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) * f / c[2] + Math.abs(c1[2] - c0[2]) / c[2] * W * 0.5 + (Math.abs(c1[3] - c0[3]) + Math.abs(c1[4] - c0[4])) * (Math.PI / 180) * f
    if (disp < 1.5) { r.render(this.scene, this.camera); return r.domElement }
    const acc = (this._acc ||= document.createElement('canvas')); if (acc.width !== W || acc.height !== H) { acc.width = W; acc.height = H }
    const g = acc.getContext('2d'), n = Math.max(3, Math.min(20, Math.ceil(disp / 2.5)))
    for (let k = 0; k < n; k++) { this.aim(this.cam(t - sh / 2 + (sh * k) / (n - 1))); r.render(this.scene, this.camera); g.globalAlpha = 1 / (k + 1); g.drawImage(r.domElement, 0, 0, W, H) }
    g.globalAlpha = 1; this.aim(c); return acc
  }
}

// ---- the screen look: one full-frame pass over a comp's picture
const LOOK_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
const LOOK_FS = `
precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform vec2 res; uniform float time, radius, crt, curve, amount; uniform vec2 center;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 pick(vec2 uv){ return texture2D(tex, clamp(uv, 0.0, 1.0)).rgb; }
void main(){
  vec2 px = vUv * res, uv = vUv;
  // Spherize: inside the radius the picture bulges out from the centre (AE ec.distort.spherize)
  if (radius > 1.0) { vec2 d = px - center; float u = length(d) / radius; if (u < 1.0) { float k = mix(u, u * u, amount); px = center + d * (k / max(u, 1e-4)); uv = px / res; } }
  // the CRT tube: a slight lens curve
  vec2 cc = uv - 0.5; uv = 0.5 + cc * (1.0 + curve * dot(cc, cc)) / (1.0 + curve * 0.25);
  vec3 col;
  if (crt > 0.5) {
    vec2 o = vec2(1.6 / res.x, 0.0); col = vec3(pick(uv + o).r, pick(uv).g, pick(uv - o).b);
    // glow: the bright parts, spread
    vec3 gsum = vec3(0.0); for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; for (int j = 1; j <= 2; j++) { vec3 s = pick(uv + vec2(cos(a), sin(a)) * float(j) * 7.0 / res); gsum += max(s - 0.42, 0.0); } }
    col += gsum / 24.0 * 2.2;
    // RGB pixel grid (the CRTGRID displacement map) and scanlines
    float sx = mod(px.x, 3.0); vec3 mask = sx < 1.0 ? vec3(1.0, 0.86, 0.86) : sx < 2.0 ? vec3(0.86, 1.0, 0.86) : vec3(0.86, 0.86, 1.0); col *= mask * 1.1;
    col *= 0.9 + 0.1 * sin(px.y * 3.14159 / 2.0);
    col += (hash(px + fract(time * 13.0)) - 0.5) * 0.06;   // grain
    float v = smoothstep(0.95, 0.35, length(cc)); col *= mix(0.8, 1.0, v);   // vignette
    col *= 1.12;   // the grid, lines and vignette take light away: give it back, so the look keeps the picture's brightness
  } else col = pick(uv);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) col = vec3(0.0);
  gl_FragColor = vec4(col, 1.0);
}`
export class Look {
  constructor() { this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace
    this.mat = new THREE.ShaderMaterial({ vertexShader: LOOK_VS, fragmentShader: LOOK_FS, uniforms: { tex: { value: this.tex }, res: { value: new THREE.Vector2(1920, 1080) }, time: { value: 0 }, radius: { value: 0 }, center: { value: new THREE.Vector2(960, 540) }, crt: { value: 0 }, curve: { value: 0 }, amount: { value: 0.42 } } })
    this.scene = new THREE.Scene(); this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat)); this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) }
  // draw `src` (a comp) at time t through the look; returns a canvas with the result
  render(R, src, t, look) {
    const W = 1920, H = Math.round((1920 * src.height) / src.width)
    if (this.cv.width !== W) { this.cv.width = W; this.cv.height = H }
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.setTransform(W / src.width, 0, 0, W / src.width, 0, 0); R.drawComp(g, src, t, 1); this.tex.needsUpdate = true
    const u = this.mat.uniforms; u.res.value.set(W, H); u.time.value = t; u.radius.value = look.radius ? look.radius(t) : 0; u.amount.value = look.amount ? look.amount(t) : 0.42; if (look.center) u.center.value.set(look.center[0], H - look.center[1])
    const on = look.crt ? look.crt(t) : false; u.crt.value = on ? 1 : 0; u.curve.value = on ? 0.18 : 0
    const r = glr(W, H); r.render(this.scene, this.camera); return r.domElement
  }
}
