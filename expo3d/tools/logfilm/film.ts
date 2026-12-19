// The Log cutaway, in three.js (scenes/logsearch.js has the plan and the sound; player.js lays this page over the picture
// and seeks it with each frame). Log's real cards (the map app's own renderCard and styles, logClean src/memory/map/app/cards)
// with our data from log.db (public/part1/logmap/film/cards.json): our tweets with their likes, Mandeep's card, our DMs.
//   - the backdrop: Part 2's unkey one (flat.js backdrop + blobs: the dot grid and the grainy drifting blocks), flipping to
//     inverted on the beats
//   - the cards orbit the middle on a tilted ring (CSS3D, real DOM), each facing the camera, revealing in as the app does
//     (up from 0.9, out of a blur)
//   - the camera: Part 2's exponential push-ins onto single cards and back out; depth of field: each card blurs by how far
//     it is from the focus; liquid flashes (white) on the cuts
// window.__seek(t) draws time t; window.__plan = the moves (scenes/logsearch.js LOGFILM), set by the player.
import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { cardsCss, renderCard } from "C:/Users/0/.buzz/REPOS/logClean/src/memory/map/app/cards/index.ts";
import { appCardStyle } from "C:/Users/0/.buzz/REPOS/logClean/src/memory/map/app/appCard.ts";

const W = 1920, H = 1080, GREEN = "#54d483";
const hash = (a: number, b: number) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) };
const clamp01 = (u: number) => Math.max(0, Math.min(1, u)), seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const exIO = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2);
const back = (u: number, k = 1.8) => { u = clamp01(u); return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2) };

document.head.appendChild(appCardStyle());
const css = document.createElement("style"); css.textContent = cardsCss + `html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#070707}
#bg{position:absolute;inset:0;width:${W}px;height:${H}px} #flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.filmCard{width:max-content;max-width:680px;background:rgba(24,24,27,0.94);border-radius:28px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.55),inset 0 0 0 1px rgba(255,255,255,0.09)}   /* the app's glass, as a solid body (no glass stage here) */ .filmCard>*{position:relative!important;inset:auto!important;transform:none!important}`; document.head.appendChild(css);

// the backdrop (flat.js): drifting dot grid, grainy blocks, darker than flat.js's (block levels 17 / 6, not 36 / 18), so the
// shapes read on near black; inverted on the beats
const bg = document.createElement("canvas"); bg.id = "bg"; bg.width = W; bg.height = H; document.body.appendChild(bg);
const lo = document.createElement("canvas"); lo.width = 240; lo.height = 135; const lg = lo.getContext("2d")!, img = lg.createImageData(240, 135);
function backdrop(t: number, inv: boolean) { const g = bg.getContext("2d")!; g.fillStyle = "#070707"; g.beginPath(); g.roundRect(0, 0, W, H, 0.01); g.fill();
  const d = img.data;
  for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) { const bx = Math.floor(x / 6) * 6, by = Math.floor(y / 6) * 6
    const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6
    const soft = Math.sin(x * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8, k = (y * 240 + x) * 4, grain = hash(x + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3)
    const lum = n > 0.35 ? 17 + Math.max(0, soft) * 9 + grain * 11 : 6 + grain * 4; d[k] = d[k + 1] = d[k + 2] = lum; d[k + 3] = 255 }
  lg.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(lo, -500, -300, W + 1000, H + 600); g.imageSmoothingEnabled = true
  g.fillStyle = "#1c1c1c"; const off = (t * 9) % 37; g.beginPath(); for (let y = 0; y < H + 37; y += 37) for (let x = -37; x < W + 37; x += 37) g.roundRect(x + off - 1.5, y - 1.5, 3, 3, 0.01); g.fill()
  for (let i = 0; i < 6; i++) { const f = Math.floor(t * 1.5 + i * 0.7), life = (t * 1.5 + i * 0.7) % 1; if (hash(i, f) < 0.35) continue
    const s = (10 + hash(i, 3) * 22) * back(life * 4, 3) * (life > 0.85 ? 0 : 1); g.fillStyle = GREEN; g.beginPath(); g.roundRect(hash(i, f + 1) * W - s / 2, hash(i + 9, f) * H - s / 2, s, s, 0.01); g.fill() }
  bg.style.filter = inv ? "invert(1)" : "none" }

// the cards, in 3D
const renderer = new CSS3DRenderer(); renderer.setSize(W, H); renderer.domElement.style.position = "absolute"; renderer.domElement.style.inset = "0"; document.body.appendChild(renderer.domElement);
const flash = document.createElement("div"); flash.id = "flash"; document.body.appendChild(flash);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, W / H, 10, 20000);
const R = 760, TILT = 0.3;
type Item = { obj: CSS3DObject; el: HTMLElement; text: string; a0: number; y: number };
const items: Item[] = [];
const ringPos = (it: Item, t: number) => { const a = it.a0 + t * 0.22; return new THREE.Vector3(Math.sin(a) * R, it.y + Math.cos(a) * R * TILT, Math.cos(a) * R) };

async function build() {
  const data = await (await fetch("/part1/logmap/film/cards.json")).json();
  data.cards.forEach((c: any, i: number) => { const wrap = document.createElement("div"); wrap.className = "filmCard"; const el = renderCard(c); wrap.appendChild(el)
    const obj = new CSS3DObject(wrap); scene.add(obj)
    items.push({ obj, el: wrap, text: wrap.textContent || "", a0: (i / data.cards.length) * Math.PI * 2, y: ((i % 3) - 1) * 160 }) });
  await document.fonts.ready; await new Promise((r) => setTimeout(r, 300));
}

// the camera's resting view, and where it sits in front of a card for a close-up
const REST = { pos: new THREE.Vector3(0, 220, 1750), look: new THREE.Vector3(0, -20, 0) };
const plan = () => ((window as any).__plan || []) as any[];
function shotAt(t: number) {
  let from = { pos: REST.pos.clone(), look: REST.look.clone(), focus: REST.pos.length() }, move = 0, card: Item | null = null;
  // the target is where the card is now (it keeps orbiting: the camera follows it while it holds)
  for (const m of plan()) { const [at, kind] = m; if (kind !== "cam" || t < at) continue
    const it = m[2] ? items.find((x) => x.text.includes(m[2])) || null : null, tp = it ? ringPos(it, t) : null
    const to = tp ? { pos: tp.clone().add(new THREE.Vector3(0, 0, 1).multiplyScalar(1).normalize().multiplyScalar(0)).add(new THREE.Vector3(0, 30, 0)).add(tp.clone().setY(0).normalize().multiplyScalar(900 / m[3] * 1.1)), look: tp.clone(), focus: 900 / m[3] * 1.1 }
      : { pos: REST.pos.clone(), look: REST.look.clone(), focus: REST.pos.length() }
    const u = exIO(seg(t, at, at + m[4])); from = { pos: from.pos.clone().lerp(to.pos, u), look: from.look.clone().lerp(to.look, u), focus: from.focus + (to.focus - from.focus) * u }; move = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; card = it }
  return { ...from, move, card } }

(window as any).__seek = (t: number) => {
  const P = plan(); let inv = false, fl = 0
  for (const m of P) if (m[1] === "flash" && t >= m[0] && t < m[0] + m[2]) { const u = (t - m[0]) / m[2]; fl = u < 0.5 ? 1 : 0; inv = true }
  // the beat flips: the backdrop inverts for a few frames every 1.1 s after the reveal, a liquid strobe under the cards
  if (t > 1.2 && Math.floor(t * 30) % 33 < 3) inv = !inv
  backdrop(t, inv); flash.style.opacity = String(fl * 0.85)
  const reveal0 = (P.find((m) => m[1] === "open") || [0.9])[0], s = shotAt(t)
  camera.position.copy(s.pos); camera.lookAt(s.look); camera.updateMatrixWorld()
  items.forEach((it, i) => { const p = ringPos(it, t); it.obj.position.copy(p); it.obj.quaternion.copy(camera.quaternion)
    const u = seg(t, reveal0 + i * 0.07, reveal0 + i * 0.07 + 0.55), sc = 1.25 * (0.9 + 0.1 * back(u)); it.obj.scale.setScalar(sc)
    const dist = camera.position.distanceTo(p), dof = Math.min(9, Math.abs(dist - s.focus) / 140), blur = (1 - u) * 14 + dof + s.move * 6
    it.el.style.opacity = String(u); it.el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none" })
  renderer.render(scene, camera) };
build().then(() => { (window as any).__ready = true; (window as any).__seek(0) });
