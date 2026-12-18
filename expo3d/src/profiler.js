// The Watch Dogs profiler, rebuilt for our talking heads (reference/wd_gameplay/wd1_profiler.mp4, 2:00-9:40; Watch Dogs 1).
// What it is in the game, top to bottom: a tiny black tag "Profiler_App v0.2xx[beta]", a square portrait in a black frame,
// the name in a white box ("Welles, Brant"), a bigger white box with a notch pointing back at the portrait holding the one
// striking line, then black strips with "Age:" / "Occupation:". Corner brackets snap onto the face with a diamond reticle.
// It reveals as scrambled text ("Carv__X", "Patterson%X") resolving into the real words, and skews as it glitches in.
// Ours: same parts, our sans and green, on a transparent canvas; bent through the same lens as the shots (lt.html).
//   lt.html?ui=prof&who=matt | mandeep  (&bg=1 previews over a still)
const GREEN = '#54d483', PAPER = '#fafafa', INK = '#0c0c0c', F = '"Helvetica Neue", Helvetica, Arial, sans-serif', W = 1920, H = 1080
const clamp01 = (u) => Math.max(0, Math.min(1, u)), seg = (t, a, b) => clamp01((t - a) / (b - a)), ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
export const PDUR = 6
// face = where the head sits in the talking-head frame (fractions of the frame); r = the face's half height in px at 1920. Fact and Known for lines come from our own
// Discord chats (log search): Matt to Mandeep "Software doesn't matter selling to people does"; the team: "I hate when matt
// tells me what to do", Mandeep: "i dont mind it / as long i can make money"; Matt on Mandeep: "communicate our crazy ideas
// into simple and understandable actions"
export const PROFILES = {
  matt: { face: [0.52, 0.27], r: 250, img: '/people/matt_face.jpg', name: 'Don, Matthew', fact: "Software doesn't matter. Selling does.", rows: ['Occupation: Co-creator, CheatingKit', 'Known for: Telling everyone what to do'] },
  mandeep: { face: [0.49, 0.265], r: 170, img: '/people/mandeep_face.jpg', name: 'Singh, Mandeep', fact: 'Turns our crazy ideas into actual plans', rows: ['Occupation: Co-creator, CheatingKit', "Known for: Doesn't mind, as long as he gets paid"] },
}
const imgs = {}
export function loadProfile(who) { const P = PROFILES[who]; return new Promise((res) => { const i = new Image(); i.onload = res; i.onerror = res; i.src = P.img; imgs[who] = i }) }

// scrambled text resolving left to right, as the profiler's does
const JUNK = '%X_$/*#!x'
function scram(s, t, t0, cps = 26) { const n = (t - t0) * cps; return [...s].map((c, i) => (c === ' ' ? ' ' : i < n - 3 ? c : i < n ? JUNK[Math.floor(hash(i, Math.floor(t * 20)) * JUNK.length)] : '')).join('') }

export function drawProfiler(g, who, t) { const P = PROFILES[who]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); if (!P) return
  const out = seg(t, PDUR - 0.45, PDUR), fx = P.face[0] * W, fy = P.face[1] * H, glitchOff = out > 0 && hash(Math.floor(t * 24), 7) < 0.5
  if (out >= 1) return
  // corner brackets snapping onto the face (big and loose, then tight), a diamond reticle in the middle
  const bu = ex(seg(t, 0.1, 0.45)), s = 420 - 190 * bu, L = 34; if (t > 0.1 && !glitchOff) { g.strokeStyle = PAPER; g.lineWidth = 3; g.globalAlpha = Math.min(1, bu * 1.5)
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = fx + sx * s / 2, y = fy + sy * s / 2; g.beginPath(); g.moveTo(x, y - sy * L); g.lineTo(x, y); g.lineTo(x - sx * L, y); g.stroke() }
    const d = 14; g.lineWidth = 2; for (const [sx, sy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { g.beginPath(); g.moveTo(fx + sx * d * 1.6 - sy * d * 0.6, fy + sy * d * 1.6 + sx * d * 0.6); g.lineTo(fx + sx * d, fy + sy * d); g.lineTo(fx + sx * d * 1.6 + sy * d * 0.6, fy + sy * d * 1.6 - sx * d * 0.6); g.stroke() } g.globalAlpha = 1 }
  // the card hangs below and beside the head, over the body, as the game's does; it skews in from a glitch and settles
  const t0 = 0.55; if (t < t0 || glitchOff) return; const cu = ex(seg(t, t0, t0 + 0.35)), jit = t < t0 + 0.4 && hash(Math.floor(t * 30), 3) < 0.4 ? (hash(Math.floor(t * 30), 5) - 0.5) * 40 : 0
  const SC = 0.8, Y = Math.min(H - 300, fy + P.r * 1.2 + 140)   // bottom right, wholly below the chin (X is set once the card's width is known)
  // the card is drawn flat into its own buffer, then projected turned 22 degrees in depth, hinged on its left edge (the
  // right side swings towards the camera), as the game's cards sit in perspective; it skews in from a glitch and settles inside that
  const main = g, CW = 1200, CH = 420, OY = 140, cc = drawProfiler.cc || (drawProfiler.cc = document.createElement('canvas')); cc.width = CW; cc.height = CH; g = cc.getContext('2d')
  g.save(); g.translate(0, OY)
  // every box comes in the kinetic way (act 1's kinetic(), after "You built it"): it starts as a thin extruded slab turned
  // side-on, swings flat while the slab's depth collapses behind it, the type heavy as it lands and settling a weight lighter
  const slab = (x, y, w, h, u, face, side, content) => { if (u <= 0) return; const k = 1 - ex(u), depth = k * h * 0.42, turn = 0.38 + 0.62 * (1 - k * k), N = Math.ceil(depth / 2.2)
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(turn, 1); for (let n = N; n >= 1; n--) { g.fillStyle = side; g.fillRect(-w / 2 + (n / N) * depth * 0.9, -h / 2 + (n / N) * depth * 0.35, w, h) }
    g.fillStyle = face; g.fillRect(-w / 2, -h / 2, w, h); g.translate(-w / 2, -h / 2); content(u < 0.55 ? 800 : null); g.restore() }
  const at = (a0) => seg(t, a0, a0 + 0.4)
  const QL = (() => { const w = P.fact.split(' '); if (P.fact.length < 22) return [P.fact]; let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')] })()
  g.font = `600 42px ${F}`; const qW = Math.max(...QL.map((l) => g.measureText(l).width)), fh = 64 + (QL.length - 1) * 48
  // behind the card, as in the game (wd1_profiler.mp4 4:36, behind "Age: 57"): a translucent checker of dark and light
  // squares that breaks up into loose squares towards its edges; it grows out with the card
  // it starts at the photo's right edge (x = 190) and is gone before the end of the white quote; faint, top and bottom
  // edges dissolve too
  { g.font = `600 42px ${F}`; const qEnd = 212 + 22 + qW + 40, x0 = 190, x1 = x0 + (qEnd - x0) * 0.78, y0 = -150, y1 = 160, sq = 14, gu = ex(seg(t, t0, t0 + 0.6))
    for (let y = y0; y < y1; y += sq) for (let x = x0; x < x1; x += sq) { const fr = (x1 - x) / (x1 - x0), ey = Math.min(y - y0, y1 - y) / 70, keep = Math.min(1, fr * 1.6, ey) - hash(x * 0.37, y * 0.71) * 0.5
      if (keep <= 0 || hash(x, y + 3) > gu * 1.1) continue; const dark = ((x - x0) / sq + (y - y0) / sq) % 2 === 0
      g.fillStyle = dark ? `rgba(12,12,12,${0.2 * Math.min(1, keep * 1.4)})` : `rgba(250,250,250,${0.035 * Math.min(1, keep * 1.4)})`; g.fillRect(x, y, sq, sq) } }
  // the tiny app tag
  slab(0, -132, 200, 40, at(t0), INK, '#2a2a2a', () => { g.fillStyle = PAPER; g.font = `600 15px ${F}`; g.textBaseline = 'middle'; g.fillText('Profiler_App', 8, 11); g.fillStyle = GREEN; g.fillText('v0.2  ck[beta]', 8, 29) })
  // portrait: black frame, the photo, as a slab too
  const pw = 190, im = imgs[who], CUT = 30; slab(0, -86, pw, pw, at(t0 + 0.06), INK, '#2a2a2a', () => { if (im && im.complete && im.naturalWidth) { g.save(); g.beginPath(); g.moveTo(6 + CUT - 6, 6); g.lineTo(pw - 6, 6); g.lineTo(pw - 6, pw - 6 - CUT + 6); g.lineTo(pw - 6 - CUT + 6, pw - 6); g.lineTo(6, pw - 6); g.lineTo(6, 6 + CUT - 6); g.closePath(); g.clip(); g.drawImage(im, 6, 6, pw - 12, pw - 12); g.restore() }
    // cut the frame's own top-left and bottom-right corners away (the triangles)
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-1, -1); g.lineTo(CUT, -1); g.lineTo(-1, CUT); g.closePath(); g.moveTo(pw + 1, pw + 1); g.lineTo(pw - CUT, pw + 1); g.lineTo(pw + 1, pw - CUT); g.closePath(); g.fill(); g.restore() })
  // name box: white, black type
  const nx = pw + 14; g.font = `500 36px ${F}`; const nw = g.measureText(P.name).width + 32
  slab(nx, -86, nw, 52, at(t0 + 0.16), PAPER, '#7a7a7a', (hv) => { g.fillStyle = INK; g.font = `${hv || 500} 36px ${F}`; g.textBaseline = 'middle'; g.fillText(P.name, 16, 27) })
  // the fact box: bigger, white, one or two lines; the notch pointing back at the portrait lands once it is flat
  const fw = qW + 40, fu = at(t0 + 0.3)
  if (fu >= 0.7) { g.fillStyle = PAPER; g.beginPath(); g.moveTo(nx, 6); g.lineTo(nx + 23, -14); g.lineTo(nx + 23, 26); g.closePath(); g.fill() }
  slab(nx + 22, -26, fw, fh, fu, PAPER, '#7a7a7a', (hv) => { g.fillStyle = INK; g.font = `${hv || 600} 42px ${F}`; g.textBaseline = 'middle'; QL.forEach((l, i) => g.fillText(l, 18, 33 + i * 48)) })
  // the black strips
  P.rows.forEach((r, k) => { g.font = `500 28px ${F}`; const rw = g.measureText(r).width + 30
    slab(nx, -26 + fh + 14 + k * 44, rw, 40, at(t0 + 0.5 + k * 0.14), 'rgba(12,12,12,0.92)', '#2a2a2a', (hv) => { g.fillStyle = PAPER; g.font = `${hv || 500} 28px ${F}`; g.textBaseline = 'middle'; g.fillText(r, 14, 21) }) })
  g.restore()
  // projection: rotate the card plane about its left edge by ANG, right side coming forward; each 4 px column is placed and scaled by perspective
  const ANG = 22 * Math.PI / 180, FOC = 1600, sn = Math.sin(ANG), cs = Math.cos(ANG), px = (x) => x * cs * (FOC / (FOC - x * sn)) * SC
  // bottom right, below the face: it starts just right of the face's centre line and is pulled in from the frame edge if
  // the finished card (measured once, not mid-reveal) would run off
  g.font = `500 28px ${F}`; const fullW = Math.max(nx + nw, nx + 22 + fw + 10, ...P.rows.map((r) => nx + g.measureText(r).width + 30))
  const wp = px(fullW), X = Math.max(40, Math.min(fx + 40, W - 90 - wp)) + jit
  // a sharp shadow: the card's silhouette in black, no blur, offset down-right, projected the same way and drawn first
  const shc = drawProfiler.shc || (drawProfiler.shc = document.createElement('canvas')); shc.width = CW; shc.height = CH; const sg = shc.getContext('2d'); sg.drawImage(cc, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = 'rgba(0,0,0,0.2)'; sg.fillRect(0, 0, CW, CH)
  for (const [src, ox, oy] of [[shc, 14, 14], [cc, 0, 0]])
  for (let x = 0; x < CW; x += 4) { const k0 = FOC / (FOC - x * sn), k1 = FOC / (FOC - (x + 4) * sn), x0 = X + x * cs * k0 * SC, x1 = X + (x + 4) * cs * k1 * SC, k = (k0 + k1) / 2 * SC
    main.drawImage(src, x, 0, 4, CH, x0 + ox, Y - OY * k + oy, Math.max(0.5, x1 - x0 + 0.4), CH * k) } }
