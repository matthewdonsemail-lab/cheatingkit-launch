// The Log cutaway (Part 1, cutaway 3): a cut sequence of our own, made of Log's cards in their liquid glass (Log's map app
// code, copied into src/logkit from logClean: its card, glass and effect machinery, not its screens), in a three.js world
// of ours, which the glass bends. player.js gives it the time in the cutaway (globalThis.__filmT) and the plan
// (globalThis.__plan = scenes/logsearch.js LOGFILM).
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

// ---- where every card is, in 3D
type Placed = { pos: any; turn: number; el: HTMLElement };
function layout(THREE: any, t: number, slots: HTMLElement[]): Placed[] {
  const P = plan(), ob = P.find((m) => m[1] === "orbit"), o0 = ob ? ob[0] : 1e9, o1 = ob ? ob[0] + ob[2] : 1e9;
  const ring = exIO(seg(t, o0, o0 + 0.9)) * (1 - exIO(seg(t, o1 - 0.9, o1))), rv = (P.find((m) => m[1] === "reveal") || [0])[0], N = slots.length;
  return slots.map((el, i) => {
    const col = i % 4, row = Math.floor(i / 4), ang = (col - 1.5) * 0.4, R = 13;
    const wall = new THREE.Vector3(Math.sin(ang) * R, (1 - row) * 1.95 + (col % 2 ? 0.35 : -0.35), REST_Z - Math.cos(ang) * R - 1);
    const a = (i / Math.max(1, N)) * Math.PI * 2 + (t - o0) * 0.5, orbit = new THREE.Vector3(Math.sin(a) * 3.8, ((i % 3) - 1) * 0.8, Math.cos(a) * 3.8 - 1.5);
    // flying in: each from deep behind its place, one after another
    const fly = exOut(seg(t, rv + 0.12 * i, rv + 0.12 * i + 0.9)), pos = wall.lerp(orbit, ring).add(new THREE.Vector3(0, -1.5 * (1 - fly), -40 * (1 - fly)));
    return { pos, turn: -ang * (1 - ring) + a * ring + (1 - fly) * 0.6, el } });
}
// a card's facing (its normal) and a point on it
const normalOf = (THREE: any, p: Placed) => new THREE.Vector3(Math.sin(p.turn), 0, Math.cos(p.turn));

// ---- the shots: [at, 'shot', kind, card text?] (see scenes/logsearch.js); the camera of the shot at time t
function shotCamera(THREE: any, t: number, placed: Placed[]) {
  const shots = plan().filter((m) => m[1] === "shot"); let cur = shots[0]; for (const s of shots) if (t >= s[0]) cur = s;
  const k = t - (cur ? cur[0] : 0), find = (txt: string) => placed.find((p) => (p.el.dataset.filmText || "").includes(txt)), kind = cur ? cur[2] : "wide";
  let pos = new THREE.Vector3(0, 0, REST_Z), look = new THREE.Vector3(0, 0, -3), roll = 0, focus: Placed | null = null, dof = 0.6;
  if (kind === "wide") { const d = exOut(Math.min(1, k / 1.6)); pos.set(-2.2 + 1.6 * d, -1.4 + 0.9 * d, REST_Z + 6 - 5 * d); look.set(0.4, 0.3, -3); roll = -0.09 + 0.05 * d; dof = 0.35 }
  else if (kind === "follow" || kind === "close") { const p = find(cur[3]); if (p) { const n = normalOf(THREE, p), side = new THREE.Vector3(n.z, 0, -n.x), slide = kind === "follow" ? (k - 0.5) * 0.9 : 0, near = cur[4] ?? 3.2
      pos = p.pos.clone().add(n.multiplyScalar(near)).add(side.multiplyScalar(slide - 0.4)).add(new THREE.Vector3(0, 0.35, 0)); look = p.pos.clone().add(new THREE.Vector3(slide * 0.4, 0, 0)); roll = 0.04 * Math.sin(k * 1.3); focus = p; dof = 1 } }
  else if (kind === "high") { pos.set(1.5 - k * 0.8, 9.5, REST_Z - 4 - k * 0.6); look.set(0, 0, -3.5); roll = 0.12; dof = 0.5 }
  else if (kind === "orbit") { const yaw = k * 0.55 - 0.6; pos.set(Math.sin(yaw) * 8.6, -0.9 + Math.sin(k * 0.8) * 0.5, Math.cos(yaw) * 8.6 - 1.5); look.set(0, 0.3, -1.5); roll = -0.1 * Math.cos(k * 0.7); dof = 0.7
    let best = Infinity; for (const p of placed) { const d = p.pos.distanceTo(pos); if (d < best) { best = d; focus = p } } }
  else if (kind === "side") { pos.set(6.2 - k * 0.9, 0.7, 5.5 - k * 0.5); look.set(-2.5, 0.1, -4); roll = 0.06; dof = 0.45 }   // the middle of the frame sharp, the near and far ends of the wall soft
  else if (kind === "pull") { const p = find(cur[3]), u = exIO(seg(k, 0.55, 1.25)); if (p) { const n = normalOf(THREE, p); pos = p.pos.clone().add(n.multiplyScalar(2.6)).lerp(new THREE.Vector3(0, 0.5, REST_Z + 5), u); look = p.pos.clone().lerp(new THREE.Vector3(0, 0, -3), u); focus = u < 0.5 ? p : null; dof = 1 - u } }
  // a small handheld drift on every shot
  pos.add(new THREE.Vector3(Math.sin(t * 2.1) * 0.03, Math.cos(t * 1.7) * 0.025, 0));
  return { pos, look, roll, focus, dof, cutAge: k };
}

// ---- each frame: lay the cards out, film them, pose their glass, and say what is in focus
const camState: { focus: { x: number; y: number; w: number; h: number } | null; dof: number; cutAge: number } = { focus: null, dof: 0, cutAge: 9 };
function shoot(THREE: any, camera: any, t: number) {
  const slots = [...document.querySelectorAll<HTMLElement>(".cardGrid .cardSlot")].filter((x) => x.offsetParent !== null), placed = layout(THREE, t, slots), c = shotCamera(THREE, t, placed);
  camera.position.copy(c.pos); camera.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); camera.lookAt(c.look); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const poses = new Map<HTMLElement, any>(); let focusRect = null;
  for (const p of placed) { const r = p.el.getBoundingClientRect(), hx = r.left + r.width / 2, hy = r.top + r.height / 2
    const a = p.pos.clone().project(camera), b = p.pos.clone().add(new THREE.Vector3(1, 0, 0)).project(camera), behind = a.z > 1
    const sx = ((a.x + 1) / 2) * W, sy = ((1 - a.y) / 2) * H, scale = behind ? 0.0001 : Math.hypot((b.x - a.x) / 2 * W, (b.y - a.y) / 2 * H) / PX
    const toCam = Math.atan2(camera.position.x - p.pos.x, camera.position.z - p.pos.z), facing = Math.abs(Math.cos(p.turn - toCam))
    poses.set(p.el, { dx: sx - hx, dy: sy - hy, sx: scale * (0.3 + 0.7 * facing), sy: scale, rot: -c.roll, z: -camera.position.distanceTo(p.pos) })
    if (c.focus === p) focusRect = { x: sx, y: sy, w: r.width * scale * (0.3 + 0.7 * facing), h: r.height * scale } }
  camState.focus = focusRect; camState.dof = c.dof; camState.cutAge = c.cutAge;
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
