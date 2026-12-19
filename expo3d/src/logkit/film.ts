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

// ---- the beat sheet: one continuous camera through one structure, after the reference the cut is modelled on
// (footage/ref/pixlpin/target.mp4, measured at 0.25 s): the cards spiral out of a point into a ring; the ring, seen at an
// angle in perspective, turns slowly; the camera flies through it; inside, the cards stand in a column, big enough to read,
// and the camera travels down it at an even speed, a card about every 0.8 s (the story, top to bottom: the usage message, my
// reply, "who broke the database", "claude did it", Mandeep's card); then it pulls back out, the ring forms again and spirals
// back into the point. Nothing snaps or stops: every move eases in and out into the next. Real 3D: each card has a place
// in space and is projected through the camera (perspective scale), so near cards are big and far ones small.
// Every value is a pure function of time, so any frame can be sought exactly.
const bez = (x1: number, y1: number, x2: number, y2: number) => (u: number) => { if (u <= 0) return 0; if (u >= 1) return 1; let lo = 0, hi = 1, m = u; for (let i = 0; i < 24; i++) { m = (lo + hi) / 2; const bx = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (bx < u) lo = m; else hi = m } return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m };
const easeOut = bez(0.23, 1, 0.32, 1), easeIO = bez(0.65, 0, 0.35, 1);
const WHO: Record<string, string> = { usage: "claude usage at 100%", twice: "used it like twice", broke: "who broke the database", did: "claude did it", person: "Hermes-log", tw0: "physical log product", tw1: "money from yc", tw2: "attention economy", tw3: "great little model", tw4: "never been a reason", diss: "diss track", refused: "refused so that" };
const ORDER = Object.keys(WHO), N = ORDER.length;
const F = 1150;                       // the lens: px per unit at distance 1
const RING = { r: 760, s: 0.62 };     // the ring's radius and the cards' size on it
const COL = { gap: 175, z: -1150, s: 0.72 };   // the column: spacing, depth, size (close to the lens: big, cropped by the frame)
// the timeline
const T = { out: 0.05, ring: 0.95, fly0: 3.0, fly1: 4.3, read0: 4.3, read1: 7.5, back1: 8.35, in0: 8.25, end: 9.0 };
function camAt(t: number) {
  const fly = easeIO(seg(t, T.fly0, T.fly1)), back = easeIO(seg(t, T.read1, T.back1));
  const z = 2700 - 120 * seg(t, 0, T.fly0) + (-520 - 2580) * fly + (2700 + 520) * back;
  const last = 4 * COL.gap + 70, read = easeIO(seg(t, T.read0, T.read1));
  const y = last * read * (1 - back) + 0;
  const reading = seg(t, T.read0 - 0.3, T.read1 + 0.3) > 0 ? Math.sin(Math.PI * seg(t, T.read0 - 0.3, T.read1 + 0.3)) : 0;
  return { x: Math.sin(t * 0.55) * 60 * reading, y, z: z - 140 * reading };
}
// the ring: seen at an angle (tilted back), turning slowly; it straightens as the camera flies in
function ringPos(i: number, t: number) {
  const tilt = 1.05 - 0.75 * easeIO(seg(t, T.fly0, T.fly1)) + 0.75 * easeIO(seg(t, T.read1, T.back1));
  const spin = t * 0.32;
  const born = easeOut(seg(t, T.out + i * 0.05, T.ring + i * 0.05)), gone = easeIO(seg(t, T.in0 + i * 0.03, T.end));
  const r = RING.r * born * (1 - gone), a = (i / N) * Math.PI * 2 + spin + (1 - born) * 1.6 - gone * 1.6;
  const lx = Math.cos(a) * r, ly = Math.sin(a) * r;
  return { x: lx, y: ly * Math.cos(tilt), z: ly * Math.sin(tilt), s: RING.s * (0.35 + 0.65 * born) * (1 - 0.6 * gone), op: Math.min(1, born * 1.4) * (1 - gone) };
}
// the column: the story top to bottom, offset left and right a little, in front of the ring
// the story (the first five) passes close to the lens; the rest float on layers further back, drifting past slower
function colPos(i: number) {
  if (i < 5) return { x: (i % 2 ? 1 : -1) * 70, y: i * COL.gap + (i === 4 ? 70 : 0), z: COL.z - (i % 2) * 30, s: COL.s, op: 1 };
  const j = i - 5; return { x: [-1, 1, -0.6, 0.7, -1.1, 1.2, 0][j] * 820, y: -260 + j * 230, z: -2400 - (j % 3) * 550, s: 0.75, op: 0.85 };
}

// ---- each frame: every card's place in space, projected through the camera; speed gives a touch of defocus
const camState: { focus: { x: number; y: number; w: number; h: number } | null; dof: number; cutAge: number } = { focus: null, dof: 0, cutAge: 9 };
function placeAt(i: number, t: number) {
  const r = ringPos(i, t), c = colPos(i);
  const w = easeIO(seg(t, T.fly0 + 0.1 + i * 0.04, T.fly1 + i * 0.04)) * (1 - easeIO(seg(t, T.read1 - 0.1 + i * 0.02, T.back1 - 0.25 + i * 0.02)));
  const L = (a: number, b: number) => a + (b - a) * w;
  return { x: L(r.x, c.x), y: L(r.y, c.y), z: L(r.z, c.z), s: L(r.s, c.s), op: L(r.op, c.op) };
}
function project(p: { x: number; y: number; z: number; s: number }, cam: { x: number; y: number; z: number }) {
  const d = cam.z - p.z; if (d < 60) return null; const k = F / d * 1.6;
  return { x: W / 2 + (p.x - cam.x) * k, y: H / 2 + (p.y - cam.y) * k, s: p.s * k, d };
}
function shoot(_THREE: any, camera: any, t: number) {
  const slots = [...document.querySelectorAll<HTMLElement>(".cardGrid .cardSlot")].filter((x) => x.offsetParent !== null);
  const by: Record<string, HTMLElement> = {}; for (const [k, words] of Object.entries(WHO)) { const el = slots.find((x) => (x.dataset.filmText || "").includes(words)); if (el) by[k] = el }
  const cam = camAt(t), camW = camAt(t - 1 / 30), poses = new Map<HTMLElement, any>();
  ORDER.forEach((k, i) => { const el = by[k]; if (!el) return;
    const p = placeAt(i, t), q = placeAt(i, t - 1 / 30), a = project(p, cam), b = project(q, camW), r = el.getBoundingClientRect();
    if (!a || p.op < 0.01) { poses.set(el, { dx: 0, dy: 0, sx: 0.0001, sy: 0.0001, rot: 0, z: -1, cOp: 0 }); return }
    const speed = b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, near = Math.max(0, 1 - (a.d - 200) / 200);   // fades as it reaches the lens
    poses.set(el, { dx: a.x - (r.left + r.width / 2), dy: a.y - (r.top + r.height / 2), sx: a.s, sy: a.s, rot: 0, z: 100000 - a.d, cOp: p.op * (1 - near), cBlur: Math.min(7, speed * 0.05) + near * 6, cScale: 1 });
  });
  for (const el of slots) if (!poses.has(el)) poses.set(el, { dx: 0, dy: 0, sx: 0.0001, sy: 0.0001, rot: 0, z: -1, cOp: 0 });
  camera.position.set(0, 0, REST_Z); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  camState.focus = null; camState.dof = 0; camState.cutAge = 9;
  g.__filmPose = (el: HTMLElement) => poses.get(el) ?? null; g.__filmPlace?.();
}

// ---- the world: a calm studio ground (after the liquid glass references, footage/ref/pixlpin: one soft graded ground with
// slow light the glass can bend; nothing on it flashes or pops). Near-black, a little lighter at the top, three very soft
// lights drifting slowly (Part 2's green, a cool teal, a dim white key), a vignette, a fine still grain. It rides on the
// camera, so it never moves with the cards: the cards move over it
const grainC = (() => { const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 }), x = c.getContext("2d")!, im = x.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(hash(i % 256, Math.floor(i / 256)) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255 }
  x.putImageData(im, 0, 0); return c })();
// the ground, after the reference: light, flat, a big wordmark set in grey dots behind everything, small captions in the
// corners. Still: only the cards move
const mark = (() => { const c = Object.assign(document.createElement("canvas"), { width: 96, height: 54 }), x = c.getContext("2d")!;
  x.fillStyle = "#000"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("log", 48, 25); return x.getImageData(0, 0, 96, 54).data })();
function studio(cv: HTMLCanvasElement, _t: number) {
  const x = cv.getContext("2d")!, w = cv.width, h = cv.height;
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.fillStyle = "#626464"; x.beginPath(); x.roundRect(0, 0, w, h, 0.01); x.fill();
  const step = w / 96; x.fillStyle = "#6f7272"; x.beginPath();
  for (let yy = 0; yy < 54; yy++) for (let xx = 0; xx < 96; xx++) if (mark[(yy * 96 + xx) * 4 + 3] > 120) x.arc(xx * step + step / 2, yy * step + step / 2, step * 0.36, 0, Math.PI * 2), x.moveTo(xx * step + step, yy * step + step / 2);
  x.fill();
  x.fillStyle = "#a9abaa"; x.font = "500 9px Arial"; x.textBaseline = "top";
  const cap = (s2: string[], cx: number, cy: number, al: CanvasTextAlign) => { x.textAlign = al; s2.forEach((l, i) => x.fillText(l, cx, cy + i * 12)) };
  cap(["Log", "a memory of everything we say"], 24, 22, "left"); cap(["CheatingKit", "used on ourselves"], w / 2, 22, "center"); cap(["2026"], w - 24, 22, "right");
  cap(["Discord, X, iMessage", "Slack, Telegram"], 24, h - 46, "left"); cap(["every message", "every person", "every promise"], w - 24, h - 58, "right");
}
g.__filmWorld = (THREE: any) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 400); camera.position.set(0, 0, REST_Z); scene.add(camera);
  const bC = Object.assign(document.createElement("canvas"), { width: 960, height: 540 }), bT = new THREE.CanvasTexture(bC); bT.colorSpace = THREE.SRGBColorSpace;
  // the backdrop rides on the camera, 60 units out, filling the frame: always face-on, whatever the angle
  const D = 60, hh = 2 * D * Math.tan((FOV / 2) * Math.PI / 180), bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bT, depthWrite: false }));
  bg.position.set(0, 0, -D); bg.scale.set(hh * (W / H) * 1.08, hh * 1.08, 1); camera.add(bg);
  const tick = () => { const t = g.__filmT ?? performance.now() / 1000; studio(bC, t); bT.needsUpdate = true; shoot(THREE, camera, t) };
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
