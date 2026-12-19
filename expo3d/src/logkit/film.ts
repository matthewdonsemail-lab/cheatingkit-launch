// The Log cutaway (Part 1, cutaway 3): a face-on dark UI reel of Log's cards in their liquid glass (Log's map app code,
// copied into src/logkit from logClean: its card, glass and effect machinery, not its screens), over a three.js world of ours,
// which the glass bends. Every value is a pure function of the time in the cutaway (globalThis.__filmT, from player.js),
// so the timeline can go to any exact frame. The beats are below (after onetake's UI reels).
//   - the cards fly in out of the depth, staggered, onto a curved wall, and reveal as they land (their own reveal); later
//     they open into a turning ring and close back
//   - the shots: several camera angles, hard cuts between them ('shot' moves): a low tilted wide, close-ups that lock onto a
//     card's face and follow it, a high angle, the orbit filmed low and rolling, a side angle along the wall in depth, and
//     a pull back out
//   - the world: Part 2's unkey backdrop (the dot grid and the grainy grey blocks drifting and morphing, darker), flat to
//     the camera through every angle
//   - post, on every frame: depth of field (the card in focus sharp, the rest soft) and bloom
const W = 1920, H = 1080, GREEN = "#54d483";
const hash = (a: number, b: number) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) };
const exIO = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2);
const exOut = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 - Math.pow(2, -10 * u));
const seg = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const REST_Z = 10, FOV = 40, PX = H / (2 * REST_Z * Math.tan((FOV / 2) * Math.PI / 180));   // pixels per world unit at depth 0 from rest
const g = globalThis as any;
const plan = () => (g.__plan || []) as any[];

// ---- the beat sheet (after onetake's UI reels: references in scenes/logsearch.js). Face-on, small cards on a big dark ground,
// one card doing one thing per beat, each beat born from a part of the one before; every value a pure function of time, so
// any frame can be sought exactly. Defocus follows speed: a card blurs while it moves fast and is sharp at rest.
// Keyframes are [time, x, y, scale, opacity] in screen px from the middle; between them an exponential in-out (or a back
// ease where marked 'b'), so moves start and land soft.
type K = [number, number, number, number, number, string?];
const backOut = (u: number, k = 1.6) => { u = Math.max(0, Math.min(1, u)); return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2) };
function track(keys: K[], t: number) { if (t <= keys[0][0]) return keys[0]; for (let i = 1; i < keys.length; i++) { const a = keys[i - 1], b = keys[i]; if (t < b[0]) { const u = (t - a[0]) / (b[0] - a[0]), e = b[5] === "b" ? backOut(u) : exIO(u); return [t, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e, a[4] + (b[4] - a[4]) * Math.min(1, b[5] === "b" ? u * 1.6 : e)] as K } } return keys[keys.length - 1] }
// who's who (public/part1/logmap/film/cards.json, found by their words)
const WHO: Record<string, string> = { usage: "claude usage at 100%", twice: "used it like twice", broke: "who broke the database", did: "claude did it", diss: "diss track", refused: "refused so that", person: "Hermes-log", tw0: "physical log product", tw1: "money from yc", tw2: "attention economy", tw3: "great little model", tw4: "never been a reason" };
// the tracks, per card (x, y in px from the middle of the frame, before the camera)
const OFF = 0, GONE: K = [0, 0, 0, 0.6, 0];
const TRACKS = (size: (k: string) => { w: number; h: number }): Record<string, K[]> => { const hu = size("usage").h, ht = size("twice").h, hb = size("broke").h
  const wall = (i: number): [number, number] => [((i % 4) - 1.5) * 560, (Math.floor(i / 4) - 1) * 300];
  return {
    usage: [[0.1, 0, 0, 0.62, 0], [0.55, 0, 0, 1, 1, "b"], [2.0, 0, -(ht + 18) / 2, 1, 1], [2.55, -430, -(ht + 18) / 2 - 40, 0.82, 1], [5.8, -430, -(ht + 18) / 2 - 40, 0.82, 1], [6.5, ...wall(0), 0.55, 1], [9, ...wall(0), 0.55, 1]],
    twice: [[1.1, 0, 0, 0.9, 0], [1.55, 0, (hu + 18) / 2, 1, 1, "b"], [2.0, 0, (hu + 18) / 2, 1, 1], [2.55, -430, (hu + 18) / 2 * 0.82 - 40 + 10, 0.82, 1], [5.8, -430, 60, 0.82, 1], [6.55, ...wall(1), 0.55, 1], [9, ...wall(1), 0.55, 1]],
    broke: [[2.25, 470, -60, 0.6, 0], [2.7, 430, -(hb + 18) / 2 - 20, 0.92, 1, "b"], [5.8, 430, -(hb + 18) / 2 - 20, 0.92, 1], [6.6, ...wall(2), 0.55, 1], [9, ...wall(2), 0.55, 1]],
    did: [[2.5, 470, 60, 0.6, 0], [2.95, 430, (hb + 18) / 2 - 10, 0.92, 1, "b"], [3.35, 430, (hb + 18) / 2 - 10, 0.92, 1], [3.75, 430, (hb + 18) / 2 - 10, 0.92, 0], [9, 430, 0, 0.92, 0]],
    person: [[3.55, 430, (hb + 18) / 2 - 10, 0.75, 0], [3.95, 0, 0, 1, 1], [4.4, 0, 0, 1, 1], [4.9, -560, 20, 0.7, 1], [5.8, -560, 20, 0.7, 1], [6.65, ...wall(3), 0.55, 1], [9, ...wall(3), 0.55, 1]],
    tw0: [[4.55, 620, 40, 0.7, 0], [5.0, 40, 0, 1.05, 1, "b"], [5.8, 40, 0, 1.05, 1], [6.7, ...wall(4), 0.55, 1], [9, ...wall(4), 0.55, 1]],
    tw1: [[4.75, 700, -260, 0.55, 0], [5.15, 560, -230, 0.62, 0.85, "b"], [5.8, 560, -230, 0.62, 0.85], [6.75, ...wall(5), 0.55, 1], [9, ...wall(5), 0.55, 1]],
    tw2: [[4.9, 700, 260, 0.55, 0], [5.3, 560, 250, 0.62, 0.85, "b"], [5.8, 560, 250, 0.62, 0.85], [6.8, ...wall(6), 0.55, 1], [9, ...wall(6), 0.55, 1]],
    tw3: [[6.0, ...wall(7), 0.4, 0], [6.85, ...wall(7), 0.55, 1], [9, ...wall(7), 0.55, 1]],
    tw4: [[6.05, ...wall(8), 0.4, 0], [6.9, ...wall(8), 0.55, 1], [9, ...wall(8), 0.55, 1]],
    diss: [[6.1, ...wall(9), 0.4, 0], [6.95, ...wall(9), 0.55, 1], [9, ...wall(9), 0.55, 1]],
    refused: [[6.15, ...wall(10), 0.4, 0], [7.0, ...wall(10), 0.55, 1], [9, ...wall(10), 0.55, 1]],
  } };
// the camera: [time, x, y, zoom] (zoom 1 = the frame as laid out); a slow creep at rest, the push through "claude did it"
// and back, the pull back to the wall (the payoff), the push back in on "who broke the database", out again
const CAM: [number, number, number, number, string?][] = [[0, 0, 0, 1], [3.15, 0, 0, 1.05], [3.6, 430, 70, 2.6], [3.95, 0, 0, 1.08], [5.8, 0, 0, 1.12], [6.9, 0, 0, 0.82], [7.45, 0, 0, 0.84], [8.0, ...[(2 - 1.5) * 560, -300], 1.75] as any, [8.6, (2 - 1.5) * 560, -300, 1.8], [9.0, 0, 0, 0.9]];
function camAt(t: number) { let a = CAM[0]; for (let i = 1; i < CAM.length; i++) { const b = CAM[i]; if (t < b[0]) { const u = exIO((t - a[0]) / (b[0] - a[0])); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, z: a[3] + (b[3] - a[3]) * u } } a = b } return { x: a[1], y: a[2], z: a[3] } }
// the container morph: "claude did it" grows into the person card's shape as the camera goes through it
function morphOf(t: number, from: { w: number; h: number }, to: { w: number; h: number }) { const u = exIO(seg(t, 3.35, 3.75)); return { w: from.w + (to.w - from.w) * u, h: from.h + (to.h - from.h) * u } }

// ---- each frame: every card's pose from the tracks and the camera; speed sets the defocus
const camState: { focus: { x: number; y: number; w: number; h: number } | null; dof: number; cutAge: number } = { focus: null, dof: 0, cutAge: 9 };
function shoot(_THREE: any, camera: any, t: number) {
  const slots = [...document.querySelectorAll<HTMLElement>(".cardGrid .cardSlot")].filter((x) => x.offsetParent !== null);
  const by: Record<string, HTMLElement> = {}; for (const [k, words] of Object.entries(WHO)) { const el = slots.find((x) => (x.dataset.filmText || "").includes(words)); if (el) by[k] = el }
  const size = (k: string) => { const el = by[k]; return el ? { w: el.offsetWidth, h: el.offsetHeight } : { w: 420, h: 120 } }, tracks = TRACKS(size);
  const screen = (k: string, tt: number) => { const p = track(tracks[k], tt), c = camAt(tt); return { x: W / 2 + (p[1] - c.x) * c.z, y: H / 2 + (p[2] - c.y) * c.z, s: p[3] * c.z, op: p[4] } };
  const poses = new Map<HTMLElement, any>();
  for (const [k, el] of Object.entries(by)) { if (!tracks[k]) continue; const now = screen(k, t), was = screen(k, t - 1 / 60), speed = Math.hypot(now.x - was.x, now.y - was.y) + Math.abs(now.s - was.s) * 300
    const r = el.getBoundingClientRect(), blur = Math.min(14, speed * 0.55) + (1 - now.op) * 10
    const pose: any = { dx: now.x - (r.left + r.width / 2), dy: now.y - (r.top + r.height / 2), sx: Math.max(0.0001, now.s * (now.op > 0.01 ? 1 : 0)), sy: Math.max(0.0001, now.s * (now.op > 0.01 ? 1 : 0)), rot: 0, z: now.s, cOp: now.op, cBlur: blur, cScale: 1 }
    if (k === "did") { const m = morphOf(t, size("did"), size("person")); pose.w = m.w; pose.h = m.h }
    poses.set(el, pose) }
  // everything not in the sheet stays out of sight
  for (const el of slots) if (!poses.has(el)) poses.set(el, { dx: 0, dy: 0, sx: 0.0001, sy: 0.0001, rot: 0, z: -1, cOp: 0 });
  camera.position.set(0, 0, REST_Z); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  camState.focus = null; camState.dof = 0; camState.cutAge = 9;
  g.__filmPose = (el: HTMLElement) => poses.get(el) ?? null; g.__filmPlace?.();
}

// ---- the world: Part 2's unkey backdrop (flat.js backdrop + blobs: the dot grid and the grainy grey blocks that drift and
// morph, darker), flat to the camera through every angle (it rides on the camera); the glass bends it
const back = (u: number, k = 3) => { u = Math.max(0, Math.min(1, u)); return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2) };
const lo = Object.assign(document.createElement("canvas"), { width: 240, height: 135 }), lg = lo.getContext("2d")!, img = lg.createImageData(240, 135);
function unkey(cv: HTMLCanvasElement, t: number, inv: boolean) {
  const x = cv.getContext("2d")!, w = cv.width, h = cv.height, d = img.data;
  for (let y = 0; y < 135; y++) for (let xx = 0; xx < 240; xx++) { const bx = Math.floor(xx / 6) * 6, by = Math.floor(y / 6) * 6;
    const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6;
    const softv = Math.sin(xx * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8, k = (y * 240 + xx) * 4, grain = hash(xx + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3);
    let v = n > 0.35 ? 17 + Math.max(0, softv) * 9 + grain * 11 : 6 + grain * 4; if (inv) v = 255 - v * 2.2; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255 }
  lg.putImageData(img, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(lo, -w * 0.26, -h * 0.28, w * 1.52, h * 1.56); x.imageSmoothingEnabled = true;
  x.fillStyle = inv ? "#cfcfcf" : "#1b1b1b"; const off = ((t * 9) % 37) / 2; x.beginPath(); for (let y = 0; y < h; y += 18.5) for (let xx = -18.5; xx < w + 18.5; xx += 18.5) x.roundRect(xx + off - 0.75, y - 0.75, 1.5, 1.5, 0.01); x.fill();
  for (let i = 0; i < 6; i++) { const f = Math.floor(t * 1.5 + i * 0.7), life = (t * 1.5 + i * 0.7) % 1; if (hash(i, f) < 0.35) continue;
    const s2 = (5 + hash(i, 3) * 11) * back(life * 4) * (life > 0.85 ? 0 : 1); x.fillStyle = GREEN; x.beginPath(); x.roundRect(hash(i, f + 1) * w - s2 / 2, hash(i + 9, f) * h - s2 / 2, s2, s2, 0.01); x.fill() }
}
g.__filmWorld = (THREE: any) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 400); camera.position.set(0, 0, REST_Z); scene.add(camera);
  const bC = Object.assign(document.createElement("canvas"), { width: 960, height: 540 }), bT = new THREE.CanvasTexture(bC); bT.colorSpace = THREE.SRGBColorSpace;
  // the backdrop rides on the camera, 60 units out, filling the frame: always face-on, whatever the angle
  const D = 60, hh = 2 * D * Math.tan((FOV / 2) * Math.PI / 180), bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bT, depthWrite: false }));
  bg.position.set(0, 0, -D); bg.scale.set(hh * (W / H) * 1.08, hh * 1.08, 1); camera.add(bg);
  const tick = () => { const t = g.__filmT ?? performance.now() / 1000; unkey(bC, t, !!g.__filmInv); bT.needsUpdate = true; shoot(THREE, camera, t) };
  return { scene, camera, tick };
};

// ---- post, on the finished frame: depth of field and bloom (glassStage.ts hands each frame over in film mode)
const post = Object.assign(document.createElement("canvas"), { width: W, height: H }); post.style.cssText = `position:fixed;inset:0;width:${W}px;height:${H}px;pointer-events:none;z-index:5`;
const soft = Object.assign(document.createElement("canvas"), { width: W / 3, height: H / 3 }), glowC = Object.assign(document.createElement("canvas"), { width: W / 4, height: H / 4 }), sharp = Object.assign(document.createElement("canvas"), { width: W, height: H });
g.__filmGrab = (frame: HTMLCanvasElement) => {
  const o = post.getContext("2d")!, s = soft.getContext("2d")!, gl = glowC.getContext("2d")!, sh = sharp.getContext("2d")!, dof = camState.dof;
  // the soft picture (out of focus), then the sharp one over it, faded out away from the card in focus
  s.filter = `blur(${(2 + 5 * dof).toFixed(1)}px)`; s.clearRect(0, 0, soft.width, soft.height); s.drawImage(frame, 0, 0, soft.width, soft.height); s.filter = "none";
  o.globalCompositeOperation = "source-over"; o.globalAlpha = 1; o.drawImage(soft, 0, 0, W, H);
  sh.globalCompositeOperation = "source-over"; sh.clearRect(0, 0, W, H); sh.drawImage(frame, 0, 0, W, H);
  const f = camState.focus; sh.globalCompositeOperation = "destination-in";
  if (f && dof > 0.05) { const rr = Math.max(f.w, f.h) * 0.62, gr = sh.createRadialGradient(f.x, f.y, rr * 0.55, f.x, f.y, rr * 1.35); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); sh.fillStyle = gr }
  else { const gr = sh.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 300 + 900 * (1 - dof)); gr.addColorStop(0, "#fff"); gr.addColorStop(1, `rgba(255,255,255,${(1 - dof).toFixed(2)})`); sh.fillStyle = gr }
  sh.beginPath(); sh.roundRect(0, 0, W, H, 0.01); sh.fill(); o.drawImage(sharp, 0, 0);
  // bloom: the bright parts, soft, screened over; stronger just after a cut
  gl.filter = "brightness(0.9) contrast(3.2) blur(6px)"; gl.clearRect(0, 0, glowC.width, glowC.height); gl.drawImage(frame, 0, 0, glowC.width, glowC.height); gl.filter = "none";
  o.globalCompositeOperation = "screen"; o.globalAlpha = 0.35 + 0.35 * Math.max(0, 1 - camState.cutAge / 0.25); o.drawImage(glowC, 0, 0, W, H); o.globalAlpha = 1; o.globalCompositeOperation = "source-over";
};
document.body.appendChild(post);
document.documentElement.dataset.kitTheme = "dark";
g.__filmCompose = true;   // main.ts: no platform screen; our composition instead
await import("./app/main.ts");
// mount every card once, now (the beats only pose them, so any time can be drawn straight away)
await g.__filmCompose?.();
