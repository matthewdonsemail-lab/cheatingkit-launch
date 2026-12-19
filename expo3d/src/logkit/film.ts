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

// ---- the beat sheet. One glass object, after the liquid glass references (footage/ref/pixlpin: the glass widgets reel,
// Chan Karunamuni's design system, vlad's notification; footage/ref/glassgrid: the 3D tile grid) and the taste and motion
// notes (footage/ref/taste: one subject dominates, use the space, carry the subject from shot to shot, no bounce, entrances
// from 0.96 with opacity and blur, ease-out to enter, a strong ease-in-out to move):
//   0.1 s   a droplet of glass in the middle grows into Mandeep's message; 1.35 s my reply slides out from under it
//   2.55 s  both fade, fold to a pill, and the pill grows into "who broke the database"; 4.0 s "claude did it" under it
//   5.0 s   the question folds into the answer, and "claude did it" grows into Mandeep's card; held
//   6.8 s   his card settles into its place in a big grid of everything, running off the edges, the camera drifting
// Every value is a pure function of time, so any frame can be sought exactly.
type Key = { t: number; x?: number; y?: number; s?: number; op?: number; gw?: number; gh?: number; r?: number; g?: number; e?: "o" | "io" };
const bez = (x1: number, y1: number, x2: number, y2: number) => (u: number) => { if (u <= 0) return 0; if (u >= 1) return 1; let lo = 0, hi = 1, m = u; for (let i = 0; i < 24; i++) { m = (lo + hi) / 2; const bx = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (bx < u) lo = m; else hi = m } return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m };
const easeOut = bez(0.23, 1, 0.32, 1), easeIO = bez(0.65, 0, 0.35, 1);
const WHO: Record<string, string> = { usage: "claude usage at 100%", twice: "used it like twice", broke: "who broke the database", did: "claude did it", diss: "diss track", refused: "refused so that", person: "Hermes-log", tw0: "physical log product", tw1: "money from yc", tw2: "attention economy", tw3: "great little model", tw4: "never been a reason" };
// a key holds what it sets; anything left out carries over from the key before. gw / gh / r: the glass's own size and
// corner radius (unset: the card's own shape); g: whether the glass is there at all
type Pose = { x: number; y: number; s: number; op: number; gw: number; gh: number; r: number; g: number };
function track(keys: Key[], t: number, nat: { w: number; h: number }): Pose {
  const full: Pose[] = []; let p: Pose = { x: 0, y: 0, s: 1, op: 0, gw: nat.w, gh: nat.h, r: -1, g: 0 };
  for (const k of keys) { p = { x: k.x ?? p.x, y: k.y ?? p.y, s: k.s ?? p.s, op: k.op ?? p.op, gw: k.gw ?? p.gw, gh: k.gh ?? p.gh, r: k.r ?? p.r, g: k.g ?? p.g }; full.push(p) }
  if (t < keys[0].t) return { ...full[0], g: 0 };
  for (let i = 1; i < keys.length; i++) if (t < keys[i].t) {
    const a = full[i - 1], b = full[i], u = (t - keys[i - 1].t) / (keys[i].t - keys[i - 1].t), e = (keys[i].e === "o" ? easeOut : easeIO)(u), L = (x: number, y: number) => x + (y - x) * e;
    // the glass is there or not, switching on its key; a radius left unset is the card's own (28)
    return { x: L(a.x, b.x), y: L(a.y, b.y), s: L(a.s, b.s), op: L(a.op, b.op), gw: L(a.gw, b.gw), gh: L(a.gh, b.gh), r: a.r < 0 && b.r < 0 ? -1 : L(a.r < 0 ? 28 : a.r, b.r < 0 ? 28 : b.r), g: a.g } }
  return full[full.length - 1];
}
const NATW = (n: { w: number; h: number }) => n.w, NATH = (n: { w: number; h: number }) => n.h;
// the big grid at the end: 4 x 3, in reading order, Mandeep's card a little left of the middle
const ORDER = ["usage", "twice", "broke", "tw1", "tw0", "person", "did", "tw2", "diss", "refused", "tw3", "tw4"];
const cell = (k: string): [number, number] => { const i = ORDER.indexOf(k); return [((i % 4) - 1.5) * 480, (Math.floor(i / 4) - 1) * 330] };
const GS = 1.0, GRID_T = 6.8;
function gridKeys(k: string, from?: Key[]): Key[] {
  const [x, y] = cell(k), d = Math.hypot(x + 240, y) / 1000;   // the others come in from the middle outwards
  if (from) return [...from, { t: GRID_T, e: "io" }, { t: GRID_T + 0.8, x, y, s: GS, e: "io" }];
  const at = GRID_T + 0.35 + d * 0.5;
  return [{ t: 0, x, y, s: GS * 0.96, op: 0, g: 0 }, { t: at - 0.001, g: 0 }, { t: at, g: 1 }, { t: at + 0.6, s: GS, op: 0.9, e: "o" }];
}
const P = 64;   // the pill's height (and the droplet's size), in the card's own px
function TRACKS(n: Record<string, { w: number; h: number }>): Record<string, Key[]> {
  const Y = 72;   // a pair: the question above, the answer below
  return {
    // the droplet grows into the message, then its words come up
    usage: [{ t: 0.1, x: 0, y: 0, s: 1, op: 0, gw: 24, gh: 24, r: 12, g: 1 }, { t: 0.4, gw: P, gh: P, r: P / 2, e: "o" }, { t: 0.85, gw: NATW(n.usage), gh: NATH(n.usage), r: 28 }, { t: 1.15, op: 1, e: "o" },
      { t: 1.35 }, { t: 1.8, y: -Y }, { t: 2.55 }, { t: 2.75, op: 0 }, { t: 3.05, y: 0, gw: 200, gh: P, r: P / 2 }, { t: 3.06, g: 0 }],
    // the reply slides out from under it
    twice: [{ t: 1.35, x: 0, y: 0, s: 1, op: 0, g: 1 }, { t: 1.8, y: Y }, { t: 1.95, op: 0 }, { t: 2.25, op: 1, e: "o" },
      { t: 2.55 }, { t: 2.75, op: 0 }, { t: 3.05, y: 0, gw: 200, gh: P, r: P / 2 }, { t: 3.06, g: 0 }],
    // the pill grows into the next question
    broke: [{ t: 3.05, x: 0, y: 0, s: 1, op: 0, gw: 200, gh: P, r: P / 2, g: 1 }, { t: 3.4, gw: NATW(n.broke), gh: NATH(n.broke), r: 28 }, { t: 3.7, op: 1, e: "o" },
      { t: 4.0 }, { t: 4.45, y: -Y }, { t: 5.0 }, { t: 5.2, op: 0 }, { t: 5.5, y: Y, gw: 200, gh: P, r: P / 2 }, { t: 5.51, g: 0 }],
    did: [{ t: 4.0, x: 0, y: 0, s: 1, op: 0, g: 1 }, { t: 4.45, y: Y }, { t: 4.6, op: 0 }, { t: 4.9, op: 1, e: "o" },
      { t: 5.2 }, { t: 5.4, op: 0 }, { t: 5.95, y: 0, gw: NATW(n.person) * 0.9, gh: NATH(n.person) * 0.9, r: 28 }, { t: 5.96, g: 0 }],
    // "claude did it" has grown into his card; held; then it settles into the grid
    person: gridKeys("person", [{ t: 5.95, x: 0, y: 0, s: 0.9, op: 0, g: 1 }, { t: 6.3, op: 1, e: "o" }]),
    ...Object.fromEntries(ORDER.filter((k) => k !== "person").map((k) => [k + "@grid", gridKeys(k)])),
  };
}
// the camera: close on the one object, breathing in slowly; then it eases back onto the grid and keeps drifting across it
function camAt(t: number) {
  const close = { x: 0, y: 0, z: 1.75 + 0.1 * Math.min(1, t / GRID_T) }, u = easeIO(seg(t, GRID_T, GRID_T + 1.1)), drift = Math.max(0, t - GRID_T) * 26;
  const wide = { x: -120 + drift, y: 10, z: 1.12 };
  return { x: close.x + (wide.x - close.x) * u, y: close.y + (wide.y - close.y) * u, z: close.z + (wide.z - close.z) * u };
}

// ---- each frame: every card's pose from the tracks and the camera; speed sets a little defocus
const camState: { focus: { x: number; y: number; w: number; h: number } | null; dof: number; cutAge: number } = { focus: null, dof: 0, cutAge: 9 };
function shoot(_THREE: any, camera: any, t: number) {
  const slots = [...document.querySelectorAll<HTMLElement>(".cardGrid .cardSlot")].filter((x) => x.offsetParent !== null);
  const by: Record<string, HTMLElement> = {}; for (const [k, words] of Object.entries(WHO)) { const el = slots.find((x) => (x.dataset.filmText || "").includes(words)); if (el) by[k] = el }
  const nat: Record<string, { w: number; h: number }> = {}; for (const k of Object.keys(WHO)) { const el = by[k]; nat[k] = el ? { w: el.offsetWidth, h: el.offsetHeight } : { w: 420, h: 120 } }
  const tracks = TRACKS(nat), c = camAt(t), cw = camAt(t - 1 / 30);
  const poses = new Map<HTMLElement, any>();
  for (const [k, el] of Object.entries(by)) {
    // the story tracks until the grid, then each card's own place in it (the person card carries straight through)
    const story = tracks[k], grid = tracks[k + "@grid"], keys = k === "person" ? story : t < GRID_T && story ? story : grid ?? story;
    if (!keys) continue;
    const p = track(keys, t, nat[k]), q = track(keys, t - 1 / 30, nat[k]);
    const sx = W / 2 + (p.x - c.x) * c.z, sy = H / 2 + (p.y - c.y) * c.z, s = p.s * c.z;
    const speed = Math.hypot(sx - (W / 2 + (q.x - cw.x) * cw.z), sy - (H / 2 + (q.y - cw.y) * cw.z));
    const r = el.getBoundingClientRect(), on = p.g > 0.5;
    const pose: any = { dx: sx - (r.left + r.width / 2), dy: sy - (r.top + r.height / 2), sx: on ? s : 0.0001, sy: on ? s : 0.0001, rot: 0, z: t < GRID_T ? ({ usage: 3, broke: 3, twice: 2, did: 2, person: 4 } as Record<string, number>)[k] ?? 1 : k === "person" ? 9 : p.s,   // an answer slides out from behind its question
      cOp: p.op, cBlur: Math.min(6, speed * 0.08) + (1 - p.op) * 6, cScale: 0.96 + 0.04 * p.op };
    if (Math.abs(p.gw - nat[k].w) > 0.5 || Math.abs(p.gh - nat[k].h) > 0.5 || p.r >= 0) { pose.w = p.gw; pose.h = p.gh; if (p.r >= 0) pose.r = p.r }
    poses.set(el, pose) }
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
// the post: the glass canvas shows as it is (no copy of it), and only the bloom is made from it: one small read back of the
// frame a frame (each copy of a WebGPU canvas into 2D is a full read back; three of them at 2x held the film to 10 fps),
// blurred, and laid over with a CSS screen blend
const post = Object.assign(document.createElement("canvas"), { width: W / 4, height: H / 4 }); post.style.cssText = `position:fixed;inset:0;width:${W}px;height:${H}px;pointer-events:none;z-index:5;mix-blend-mode:screen`;
const glowC = Object.assign(document.createElement("canvas"), { width: W / 4, height: H / 4 });
g.__filmGrab = (frame: HTMLCanvasElement) => {
  const gl = glowC.getContext("2d")!, o = post.getContext("2d")!;
  gl.clearRect(0, 0, glowC.width, glowC.height); gl.drawImage(frame, 0, 0, glowC.width, glowC.height);
  o.filter = "brightness(0.9) contrast(3.2) blur(6px)"; o.clearRect(0, 0, post.width, post.height); o.drawImage(glowC, 0, 0); o.filter = "none";
  post.style.opacity = (0.35 + 0.35 * Math.max(0, 1 - camState.cutAge / 0.25)).toFixed(3);
};
document.body.appendChild(post);
document.documentElement.dataset.kitTheme = "dark";
g.__filmCompose = true;   // main.ts: no platform screen; our composition instead
await import("./app/main.ts");
// mount every card once, now (the beats only pose them, so any time can be drawn straight away)
await g.__filmCompose?.();
