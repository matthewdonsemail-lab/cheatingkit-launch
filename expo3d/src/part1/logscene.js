// The Log cutaway's 3D scene (three.js), fed live by Log's real map app: every visible card is cut out of the app's finished
// frame (film mode hands each one over: glassStage.ts __filmGrab) onto its own plane, so the app's glass, reveals, light
// ring, ripples and shear all come along. The planes start where the app lays the cards out, then the scene does what the
// app can't: a real perspective camera that dollies, orbits and pushes in (Part 2's exponential moves), the cards lifting
// into a ring in 3D, a moving key light and a green rim light across them, bloom, depth of field on the card in focus, and
// Part 2's unkey backdrop (darker) on a far plane, flipping inverted on the beats.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const W = 1920, H = 1080, PAD = 26, FOV = 35, D = 540 / Math.tan((FOV / 2) * Math.PI / 180)
const exIO = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2)
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

export function makeLogScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, W / H, 10, 20000)
  // the backdrop: Part 2's unkey blocks and dot grid, dark, on a far plane
  const bgC = Object.assign(document.createElement('canvas'), { width: 960, height: 540 }), bgT = new THREE.CanvasTexture(bgC); bgT.colorSpace = THREE.SRGBColorSpace
  const lo = Object.assign(document.createElement('canvas'), { width: 240, height: 135 }), lg = lo.getContext('2d'), img = lg.createImageData(240, 135)
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgT, toneMapped: false })); bg.position.z = -2600; bg.scale.set(W * 4.2, H * 4.2, 1); scene.add(bg)
  function backdrop(t, inv) { const g = bgC.getContext('2d'), d = img.data
    for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) { const bx = Math.floor(x / 6) * 6, by = Math.floor(y / 6) * 6
      const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6
      const soft = Math.sin(x * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8, k = (y * 240 + x) * 4, grain = hash(x + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3)
      let v = n > 0.35 ? 17 + Math.max(0, soft) * 9 + grain * 11 : 6 + grain * 4; if (inv) v = 255 - v * 2.2; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255 }
    lg.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, 960, 540); g.imageSmoothingEnabled = true
    g.fillStyle = inv ? '#d8d8d8' : '#1c1c1c'; const off = (t * 4.5) % 18.5; g.beginPath(); for (let y = 0; y < 540; y += 18.5) for (let x = -18.5; x < 960 + 18.5; x += 18.5) g.roundRect(x + off - 0.75, y - 0.75, 1.5, 1.5, 0.01); g.fill()
    bgT.needsUpdate = true }
  // the lights: a soft fill, a white key that travels across the cards, a green rim from behind
  scene.add(new THREE.AmbientLight(0xffffff, 0.55))
  const key = new THREE.PointLight(0xffffff, 2.2, 0, 0); scene.add(key)
  const rim = new THREE.PointLight(0x54d483, 3.0, 0, 0); scene.add(rim)
  // the cards: one plane each, its texture cut from the app's frame
  const cards = new Map()   // slot element -> { mesh, cv, tex, w, h, home: Vector3, seen }
  function cardFor(el, w, h) { let c = cards.get(el); if (c && Math.abs(c.w - w) < 2 && Math.abs(c.h - h) < 2) return c
    if (c) { scene.remove(c.mesh); c.tex.dispose() }
    const cv = Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) }), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.78, roughness: 0.32, metalness: 0.15, transparent: true, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); scene.add(mesh); c = { mesh, cv, tex, w, h, home: new THREE.Vector3() }; cards.set(el, c); return c }
  // the app's frame, cut up: called in the app's own task, right after it draws
  function grab(appCanvas, slots, k) { const seen = new Set()
    for (const el of slots) { const r = el.getBoundingClientRect(); if (r.width < 8) continue; const w = r.width + PAD * 2, h = r.height + PAD * 2, c = cardFor(el, w, h); seen.add(el)
      const g = c.cv.getContext('2d'); g.clearRect(0, 0, c.cv.width, c.cv.height); g.drawImage(appCanvas, (r.left - PAD) * k, (r.top - PAD) * k, w * k, h * k, 0, 0, w, h); c.tex.needsUpdate = true
      c.home.set(r.left + r.width / 2 - W / 2, -(r.top + r.height / 2 - H / 2), 0) }
    for (const [el, c] of cards) { c.mesh.visible = seen.has(el) } }
  // post: depth of field on the card in focus, then bloom
  const composer = new EffectComposer(renderer); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera))
  const bokeh = new BokehPass(scene, camera, { focus: D, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh)
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.6, 0.78)); composer.addPass(new OutputPass())
  // a frame at cutaway time e: plan = scenes/logsearch.js LOGFILM; find(text) gives the slot element a card's text is in
  function render(e, plan, find) {
    let inv = false; for (const m of plan) if (m[1] === 'flash' && e >= m[0] && e < m[0] + m[2]) inv = true
    if (e > 1.6 && Math.floor(e * 30) % 36 < 3) inv = !inv
    backdrop(e, inv)
    // the orbit: the cards leave their places for a ring turning in 3D (each faces out from its middle), and come back
    const ob = plan.find((m) => m[1] === 'orbit'), o0 = ob ? ob[0] : 1e9, o1 = ob ? ob[0] + ob[2] : 1e9, blend = exIO(seg(e, o0, o0 + 0.9)) * (1 - exIO(seg(e, o1 - 0.9, o1)))
    const live = [...cards.values()].filter((c) => c.mesh.visible), N = live.length
    live.forEach((c, i) => { const a = (i / Math.max(1, N)) * Math.PI * 2 + (e - o0) * 0.55, ring = new THREE.Vector3(Math.sin(a) * 820, ((i % 3) - 1) * 150, Math.cos(a) * 820 - 300)
      c.mesh.position.copy(c.home).lerp(ring, blend); c.mesh.rotation.set(0, a * blend, 0) })
    // the camera: at rest it frames the app as it is; in the orbit it circles and dollies; 'cam' pushes onto a card
    const drift = new THREE.Vector3(Math.sin(e * 0.7) * 14, Math.cos(e * 0.5) * 9, 0)
    let pos = new THREE.Vector3(0, 0, D).add(drift), look = new THREE.Vector3(0, 0, 0), focus = D
    if (blend > 0) { const yaw = (e - o0) * 0.35 - 0.5, orbitPos = new THREE.Vector3(Math.sin(yaw) * 2300, 380, Math.cos(yaw) * 2300 - 300), orbitLook = new THREE.Vector3(0, 0, -300)
      pos.lerp(orbitPos, blend); look.lerp(orbitLook, blend) }
    for (const m of plan) { if (m[1] !== 'cam' || e < m[0]) continue; const el = m[2] ? find(m[2]) : null, c = el && cards.get(el), u = exIO(seg(e, m[0], m[0] + m[4]))
      const tp = c ? c.mesh.position.clone() : new THREE.Vector3(0, 0, blend > 0 ? -300 : 0), dir = c ? new THREE.Vector3(0, 0, 1).applyQuaternion(c.mesh.quaternion) : pos.clone().sub(tp).normalize()
      const to = tp.clone().add(dir.multiplyScalar(D / m[3])); pos.lerp(to, u); look.lerp(tp, u) }
    camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld()
    // focus on what the camera looks at
    focus = pos.distanceTo(look); bokeh.uniforms.focus.value = focus; bokeh.uniforms.aperture.value = blend > 0.2 ? 0.0004 : 0.00012
    key.position.set(Math.sin(e * 0.9) * 1600, 700, 900); rim.position.set(-Math.cos(e * 0.6) * 1800, -300, -900)
    composer.render() }
  return { grab, render, renderer }
}
