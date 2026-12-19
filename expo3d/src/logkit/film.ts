// The Log cutaway (Part 1, cutaway 3): a composition of our own, made of Log's cards in their liquid glass (Log's map app
// code, copied into src/logkit from logClean; only its card, glass and effect machinery, not its screens), over a three.js
// world of ours, which the glass bends: Part 2's unkey backdrop (darker) on a far plane, a dot grid nearer
// for parallax, and a camera that drifts and pushes with the cutaway (player.js sets globalThis.__filmT, the time in it).
// The timeline also opens platforms, goes home and poses the cards (main.ts hooks); the app's reveals, light ring, ripples,
// hover and drag shear are its own.
const W = 1920, H = 1080;
const hash = (a: number, b: number) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) };
const film = globalThis as unknown as { __filmT?: number; __filmInv?: boolean; __filmCam?: { x: number; y: number; z: number }; __filmWorld?: unknown };

// ---- the 3D: every card has a place in a 3D world (where the app lays it out, at depth 0, or on the orbit ring) and is seen
// through the same camera as the backdrop, projected into its glass pose (offset, scale, depth order, foreshortening);
// the camera rests framing the app as it is, circles and dollies through the orbit, and pushes in on 'cam' (Part 2's
// exponential moves). The plan is scenes/logsearch.js LOGFILM (player.js sets globalThis.__plan)
const exIO = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2);
const seg = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const REST_Z = 10, PX = H / (2 * REST_Z * Math.tan(20 * Math.PI / 180));   // pixels per world unit at depth 0, seen from rest
const homeOf = new Map<HTMLElement, { x: number; y: number }>();
function shoot(THREE: any, camera: any, t: number) {
  const plan = ((globalThis as any).__plan || []) as any[], w = globalThis as any;
  const slots = [...document.querySelectorAll<HTMLElement>(".cardGrid .cardSlot")].filter((x) => x.offsetParent !== null), N = slots.length;
  const ob = plan.find((m) => m[1] === "orbit"), o0 = ob ? ob[0] : 1e9, o1 = ob ? ob[0] + ob[2] : 1e9, blend = exIO(seg(t, o0, o0 + 0.9)) * (1 - exIO(seg(t, o1 - 0.9, o1)));
  // where each card is in 3D: its place in the app's layout (unposed), or on the ring
  // our composition: a curved wall facing the camera (4 across, 3 down), opening into a turning ring for the orbit. Every card
  // is mounted in the middle of the page (main.ts filmCompose), so its pose is all of where it is
  const place = (el: HTMLElement, i: number) => { const r = el.getBoundingClientRect(), hm = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; homeOf.set(el, hm)
    const col = i % 4, row = Math.floor(i / 4), ang = (col - 1.5) * 0.4, R = 13
    const wall = new THREE.Vector3(Math.sin(ang) * R, (1 - row) * 1.95 + (col % 2 ? 0.35 : -0.35), REST_Z - Math.cos(ang) * R - 1)
    const a = (i / Math.max(1, N)) * Math.PI * 2 + (t - o0) * 0.5, ring = new THREE.Vector3(Math.sin(a) * 3.8, ((i % 3) - 1) * 0.8, Math.cos(a) * 3.8 - 1.5)
    return { pos: wall.lerp(ring, blend), turn: -ang * (1 - blend) + a * blend } }
  // the camera
  const dolly = 1 - Math.pow(1 - Math.min(1, t / 2.2), 3); let pos = new THREE.Vector3(Math.sin(t * 0.6) * 0.25 - 1.2 * (1 - dolly), Math.cos(t * 0.45) * 0.16 + 0.6 * (1 - dolly), REST_Z + 4 * (1 - dolly)), look = new THREE.Vector3(0, 0, -3);
  if (blend > 0) { const yaw = (t - o0) * 0.3 - 0.45; pos.lerp(new THREE.Vector3(Math.sin(yaw) * 8.2, 1.5, Math.cos(yaw) * 8.2 - 1.5), blend); look.lerp(new THREE.Vector3(0, 0, -1.5), blend) }
  const find = (text: string) => slots.find((el) => (el.textContent || "").includes(text));
  for (const m of plan) { if (m[1] !== "cam" || t < m[0]) continue; const el = m[2] ? find(m[2]) : null, u = exIO(seg(t, m[0], m[0] + m[4]))
    const tp = el ? place(el, slots.indexOf(el)).pos : new THREE.Vector3(0, 0, blend > 0 ? -1.5 : 0), to = tp.clone().add(new THREE.Vector3(0, 0.1, REST_Z / m[3])); pos.lerp(to, u); look.lerp(tp, u) }
  camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  // each card, projected: where it lands on screen, how big, how far, how turned from the camera
  const poses = new Map<HTMLElement, any>();
  slots.forEach((el, i) => { const { pos: p, turn } = place(el, i), hm = homeOf.get(el)!, a = p.clone().project(camera), b = p.clone().add(new THREE.Vector3(1, 0, 0)).project(camera)
    const sx = ((a.x + 1) / 2) * W, sy = ((1 - a.y) / 2) * H, scale = (Math.abs(b.x - a.x) / 2 * W) / PX, facing = Math.abs(Math.cos(turn - Math.atan2(camera.position.x - p.x, camera.position.z - p.z)))
    poses.set(el, { dx: sx - hm.x, dy: sy - hm.y, sx: scale * (0.35 + 0.65 * facing), sy: scale, rot: 0, z: -camera.position.distanceTo(p) }) });
  w.__filmPose = (el: HTMLElement) => poses.get(el) ?? null; w.__filmPlace?.(); }

film.__filmWorld = (THREE: any) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200); camera.position.set(0, 0, REST_Z);
  // the backdrop: the grainy drifting blocks and the dot grid, drawn into a canvas each frame
  const bgC = Object.assign(document.createElement("canvas"), { width: 960, height: 540 }), bgT = new THREE.CanvasTexture(bgC); bgT.colorSpace = THREE.SRGBColorSpace;
  const lo = Object.assign(document.createElement("canvas"), { width: 240, height: 135 }), lg = lo.getContext("2d")!, img = lg.createImageData(240, 135);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgT })); far.position.z = -30; far.scale.set(30 * 2 * Math.tan(20 * Math.PI / 180) * (W / H) * 1.5, 30 * 2 * Math.tan(20 * Math.PI / 180) * 1.5, 1); scene.add(far);
  // the nearer layer: a sparse grid of dots on its own plane, so the camera's moves show depth
  const dC = Object.assign(document.createElement("canvas"), { width: 1024, height: 576 }), dg = dC.getContext("2d")!; dg.fillStyle = "rgba(255,255,255,0.10)";
  for (let y = 16; y < 576; y += 48) for (let x = 16; x < 1024; x += 48) { dg.beginPath(); dg.arc(x, y, 1.6, 0, 7); dg.fill() }
  const dT = new THREE.CanvasTexture(dC); dT.colorSpace = THREE.SRGBColorSpace;
  const near = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dT, transparent: true })); near.position.z = -12; near.scale.set(12 * 2 * Math.tan(20 * Math.PI / 180) * (W / H) * 1.6, 12 * 2 * Math.tan(20 * Math.PI / 180) * 1.6, 1); scene.add(near);
  const tick = () => { const t = film.__filmT ?? performance.now() / 1000, inv = !!film.__filmInv, d = img.data;
    for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) { const bx = Math.floor(x / 6) * 6, by = Math.floor(y / 6) * 6;
      const n = Math.sin(bx * 0.018 + t * 0.35) * 0.9 + Math.sin(by * 0.03 - t * 0.28) * 0.8 + Math.sin((bx - by) * 0.012 + t * 0.2) * 0.7 + Math.sin(Math.hypot(bx - 150, by - 60) * 0.03 - t * 0.4) * 0.6;
      const soft = Math.sin(x * 0.02 + t * 0.35) * 0.9 + Math.sin(y * 0.03 - t * 0.28) * 0.8, k = (y * 240 + x) * 4, grain = hash(x + Math.floor(t * 15) * 7, y + Math.floor(t * 15) * 3);
      let v = n > 0.35 ? 17 + Math.max(0, soft) * 9 + grain * 11 : 6 + grain * 4; if (inv) v = 255 - v * 2.2; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255 }
    lg.putImageData(img, 0, 0); const g = bgC.getContext("2d")!; g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, 960, 540); g.imageSmoothingEnabled = true;
    for (let i = 0; i < 6; i++) { const f = Math.floor(t * 1.5 + i * 0.7), life = (t * 1.5 + i * 0.7) % 1; if (hash(i, f) < 0.35) continue; const s = (5 + hash(i, 3) * 11) * (life > 0.85 ? 0 : 1); g.fillStyle = "#54d483"; g.beginPath(); g.roundRect(hash(i, f + 1) * 960 - s / 2, hash(i + 9, f) * 540 - s / 2, s, s, 0.01); g.fill() }
    bgT.needsUpdate = true;
    shoot(THREE, camera, t) };
  return { scene, camera, tick };
};
document.documentElement.dataset.kitTheme = "dark";
(globalThis as { __filmCompose?: unknown }).__filmCompose = true;   // main.ts: no platform screen; our composition instead
await import("./app/main.ts");
