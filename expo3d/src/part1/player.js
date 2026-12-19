// The app's browser pane drops plain rectangle fills (fillRect, rect + fill) on this page; round rects draw. Part 2's
// drawing code (the lower thirds, the profilers) fills with fillRect, so here it fills as a round rect of radius ~0.
{ const P = CanvasRenderingContext2D.prototype, rr = P.roundRect; P.fillRect = function (x, y, w, h) { const r = new Path2D(); r.roundRect(x, y, w, h, 0.01); this.fill(r) }; P.rect = function (x, y, w, h) { rr.call(this, x, y, w, h, 0.01) } }
// Part 1, played straight through in story order, like Part 2's ?script view. The label top left says which shot you're on.
//   ?t=S  open at exact time S (the address follows the playhead)   ?shot=N  start at shot N   ← →  shot   shift ← →  a second
//   , .  a frame   space  play / pause   r  the start   the timeline along the bottom: click or drag to any time   click or any key: sound on
//   window.__seek(t) renders exactly master time t (for capture)
import { Renderer, Media, soundsIn, videosAt, FPS } from './engine.js'
import { buildProject, PIECES, SIZZLE } from './project.js'
import { FADE_IN, FADE_OUT, FADE_OUT_FOR } from './takes.js'
import CAPS from './captions.json'

const $ = (s) => document.querySelector(s), cv = $('#cv'), ctx = cv.getContext('2d')
// the subtitle, styled exactly as Part 2's (src/main.js)
const FS = '"Satoshi-Medium","Helvetica Neue",Helvetica,Arial,sans-serif',   // subtitles in Satoshi (the speaker's name in Satoshi Bold)
  capEl = document.createElement('div'), capName = document.createElement('span'), capText = document.createElement('span')
capEl.style.cssText = `position:fixed;transform:translate(-50%,-50%);z-index:10;text-align:center;white-space:nowrap;font:500 24px/1.2 ${FS};color:#fafafa;text-shadow:0.05em 0.08em 0 rgba(0,0,0,0.55),0 0.1em 0.6em rgba(0,0,0,0.75);display:none`
capName.style.cssText = 'color:#54d483;font-family:"Satoshi-Bold","Helvetica Neue",sans-serif;font-weight:400;margin-right:.4em;text-shadow:0 0 0.35em rgba(84,212,131,0.85),0 0 0.9em rgba(84,212,131,0.55),0.05em 0.08em 0 rgba(0,0,0,0.55)'
capEl.append(capName, capText); document.body.appendChild(capEl)
const FONTS = [['Inter-Medium', 'Inter-500.woff2'], ['Inter-SemiBold', 'Inter-600.woff2'], ['Impact', 'impact.ttf'], ['OpenTUI Mono Bold', 'OpenTUIMono-Bold.woff2'], ['OpenTUI Mono', 'OpenTUIMono-Regular.woff2'], ['Satoshi-Medium', 'Satoshi-Medium.otf'], ['Satoshi-Bold', 'Satoshi-Bold.otf'], ['ProductSans-Regular', 'Product Sans Regular.ttf'], ['ProductSans-Bold', 'Product Sans Bold.ttf'], ['ArialMT', 'arial.ttf'], ['NotoSans-Regular', 'NotoSans-Regular.ttf'], ['NotoSans-Bold', 'NotoSans-Bold.ttf'], ['JetBrainsMono-Regular', 'JetBrainsMono-Regular.ttf']]
await Promise.all(FONTS.map(async ([n, f]) => { const ff = new FontFace(n, `url("/part1/fonts/${encodeURIComponent(f)}")`); await ff.load(); document.fonts.add(ff) }))

let P; try { P = await buildProject() } catch (e) { $('#err').textContent = e.stack; throw e }
const M = P.master, media = new Media(() => { if (!playing) draw() }), R = new Renderer(media)
const audio = new AudioContext(), buffers = new Map(); let voices = [], playing = false, t = 0, t0 = 0, a0 = 0
import { renderSynth } from './synth.js'   // Part 2's synthesized sound effects
const buf = (url) => { if (!buffers.has(url)) buffers.set(url, url.startsWith('synth:') ? renderSynth(url).catch(() => null) : fetch(url).then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b)).catch(() => null)); return buffers.get(url) }
// the clock: the audio clock once sound is on, the page clock before
import * as part2 from './scenes/part2.js'
import * as sizzle from './scenes/sizzle.js'
import * as logfilm from './scenes/logsearch.js'
import { FlatShot } from '../flat.js'
import { RDUR, WDUR, revealFx, wipeFx } from '../reveal.js'
import { p2Pic, p2Side, p2Reveal } from './p2title.js'
import { PROFILES } from '../profiler.js'
const now = () => (unlocked && audio.state === 'running' ? audio.currentTime : performance.now() / 1000)
let unlocked = false, GEN = 0   // GEN: which start() the scheduled sounds belong to
const q = new URLSearchParams(location.search), shotAt = (x) => Math.max(0, PIECES.findLastIndex((p) => x >= p.at - 1e-6))

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080)
  // park each coming clip on (within a frame of) the frame it starts on, not where it will be a second later
  try { R.drawComp(ctx, M, t); if (playing) { const first = new Map(); for (let ahead = 0.04; ahead <= 1.2; ahead += 0.04) videosAt(M, t + ahead, (l, st) => { if (!first.has(l.id)) first.set(l.id, [l, st]) }); for (const [l, st] of first.values()) media.prime(l, st) } } catch (e) { $('#err').textContent = e.stack } media.sweep()
  const i = shotAt(t), p = PIECES[i], standIn = P.scenes.find((s) => s.name === p.comp)?.standIn
  $('#lab').textContent = `SHOT ${i + 1} of ${PIECES.length} · ${p.label}${standIn ? ' (old render)' : ''}   ← →  space  , .  r`
  caption(); transition(shotOverlay()); logOverlay()
}
// Part 2's shots (its WebGPU reel, index.html?shot=<id>), on the steps that are shots: a page laid exactly over the picture,
// seeked to the shot's time with each frame. Two pages: the one showing, and the next shot loading behind it.
const P2 = PIECES.map((p) => ({ p, s: p.comp === 'PART 2 · master' ? part2.STEPS.find((x) => Math.abs(x.at - p.from) < 1e-3) : p.comp === 'SIZZLE · master' ? sizzle.STEPS.find((x) => Math.abs(x.at - p.from) < 1e-3) : null })).filter((x) => x.s && x.s.kind === 'shot')
const frames = (SIZZLE ? [0, 1, 2, 3, 4, 5] : [0, 1]).map(() => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;border:0;z-index:5;display:none;background:#000;pointer-events:none'; document.body.appendChild(f); return { f, id: null, ready: false, busy: false } })
const load = (fr, id) => { if (fr.id === id) return; fr.id = id; fr.ready = false; fr.f.src = `/index.html?shot=${id}&play=0&t=0`
  fr.f.onload = () => { const w = fr.f.contentWindow; w.__noCap = true; w.__sfx = liveSfx; w.__grab = (c) => { fr.grabs = (fr.grabs || 0) + 1; if (fr.f.style.display === 'block') shotCv.getContext('2d').drawImage(c, 0, 0, 1920, 1080) }; const chk = () => (w.__ready ? (fr.ready = true) : setTimeout(chk, 100)); chk() } }
function shotOverlay() { const k = P2.findIndex(({ p }) => t >= p.at - 1e-6 && t < p.at + p.len), r = cv.getBoundingClientRect()
  // the shot showing and the ones coming next (as many different shots as there are pages), each loaded into a page of its own
  const up = []; for (let j = k >= 0 ? k : P2.findIndex(({ p }) => p.at > t); j >= 0 && j < P2.length && up.length < frames.length; j++) { const id = P2[j].s.shot; if (!up.includes(id)) up.push(id) }
  for (const id of up) if (!frames.some((x) => x.id === id)) { const spare = frames.find((x) => !up.includes(x.id)); if (spare) load(spare, id) }
  if (k < 0) { frames.forEach((x) => (x.f.style.display = 'none')); return false }
  const { p, s } = P2[k], fr = frames.find((x) => x.id === s.shot); frames.forEach((x) => { if (x !== fr) x.f.style.display = 'none' }); if (!fr) return false
  Object.assign(fr.f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
  if (!fr.ready) { fr.f.style.display = 'none'; return false }
  fr.f.style.display = 'block'; const w = fr.f.contentWindow, e = (t - p.at) * 100 / (p.stretch || 100); w.__sfxForce = playing; w.__fxExtra = s.fx ? s.fx(t - p.at) : cutGlow(k, t - p.at, p.len); fr.want = s.time ? s.time(e, w.__dur) : part2.shotTime(s, e, w.__dur); if (!fr.busy && w.__seek) { fr.busy = true; const tt = fr.want; w.__seek(tt).finally(() => { fr.busy = false; fr.done = tt }) } return true }
// the reel's glow on its cuts (main.js stepTr): coming into a shot, and going out of one into another shot, the bloom swells,
// the grain rises and the exposure lifts, through the shot's own post chain
function cutGlow(k, e, len) { const nx = P2[k + 1], cam = !nx || Math.abs(nx.p.at - (P2[k].p.at + len)) > 0.05, out = cam ? 0 : Math.min(1, Math.max(0, (e - (len - 0.45)) / 0.45)), inn = 1 - Math.min(1, Math.max(0, e / 0.3))
  const b = Math.max(Math.sin(Math.PI * Math.min(1, out * 1.6)), inn); return b > 0.001 ? { bloomUp: 1.6 * b * b * b, grainUp: 0.3 * b * b, expo: 0.6 * b } : null }
// the same glow on our overlay's transitions (lt.html's lens pass): the bright parts bloom, the picture is graded towards our
// green, the exposure flashes; peaking mid-transition (reveal.js revealFx / wipeFx)
const bloomCv = Object.assign(document.createElement('canvas'), { width: 480, height: 270 })
function glow(g, fx) { g.setTransform(1, 0, 0, 1, 0, 0)
  if (fx.tint > 0.01) { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = Math.min(1, fx.tint); g.fillStyle = '#54d483'; g.fillRect(0, 0, 1920, 1080); g.restore() }
  if (fx.bloom > 0.01) { const b = bloomCv.getContext('2d'); b.clearRect(0, 0, 480, 270); b.filter = 'brightness(1.5) contrast(2.2) blur(6px)'; b.drawImage(g.canvas, 0, 0, 480, 270); b.filter = 'none'
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, fx.bloom * 0.45); g.drawImage(bloomCv, 0, 0, 1920, 1080); g.restore() }
  if (fx.expo > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, fx.expo * 0.25); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1920, 1080); g.restore() } }
// the shots' own sounds (Part 2 fires them from the shot on screen, window.__sfx, src/sfx.js), played into our effects bus from
// the same recipes rendered by synth.js; only while playing
const LIVE_FX = 0.2   // the shots' own pops, ticks and landings: on-screen foley, 12-16 dB under the voice (they fire while it talks)
const liveSfx = (() => { const play = (name, gain = 1, pan = 0) => { if (!playing || !unlocked) return; buf('synth:' + name).then((b) => { if (!b || !playing) return
    const src = audio.createBufferSource(), g = audio.createGain(), pn = audio.createStereoPanner(); src.buffer = b; g.gain.value = gain * LIVE_FX; pn.pan.value = Math.max(-1, Math.min(1, pan || 0)); src.connect(g).connect(pn).connect(fxBus()); src.start() }) }
  const r2 = (x) => (Math.round(x * 20) / 20).toFixed(2)
  return { pop: (l = 1, pan = 0) => play('pop', l, pan), land: (k = 'neutral', pan = 0) => play('land:' + k, 1, pan), tick: (l = 1) => play('tick', l), whoosh: (d = 0.35, f = 0, to = 0, l = 1) => play('whoosh:' + r2(d), l, (f + to) / 2),
    riser: (d = 0.8) => play('riser:' + r2(d)), impact: (l = 1) => play('impact', l), glitch: (d = 0.2, l = 1) => play('glitch:' + r2(d), l), wipe: (k) => play('wipe:' + k), reveal: () => play('reveal'), sideWipe: () => play('sidewipe'),
    duck() {}, armAudio() {}, initAudio() {}, audioReady: () => true } })()
const shotCv = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 })   // the shot on screen, its last frame (from its page's __grab)
// the steps' transitions (scenes/part2.js TRANS), on a canvas over the picture and under the subtitles, with Part 2's own
// drawing: the wipes (flat.js), the talking-head reveal and the side wipe (reveal.js). A is the frame before the cut, held;
// B is the incoming picture, live (for the reveal and side wipe, the take under the overlay, re-read every frame)
const trCv = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }); trCv.style.cssText = 'position:fixed;z-index:6;pointer-events:none;display:none;inset:auto;margin:0;max-width:none;max-height:none;aspect-ratio:auto'   /* not the page's canvas rule (centred, inset 0): it sits exactly on the picture */; document.body.appendChild(trCv)
const prevCv = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), snapA = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), snapB = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), small = document.createElement('canvas')
let trOn = null, picA = null, picB = null
const p2At = (x) => { const p = PIECES.find((q) => q.comp === 'PART 2 · master' && x >= q.at - 1e-6 && x < q.at + q.len); return p ? p.at - p.from : null }   // master time of PART 2's 0
function transition(showingShot) { const r = cv.getBoundingClientRect(); Object.assign(trCv.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
  const z = p2At(t), x = z == null ? null : part2.TRANS.find((q) => q.kind !== 'cut' && t >= z + q.at && t < z + q.at + q.len)
  if (!x) { trCv.style.display = 'none'; trOn = null } else { const e = t - z - x.at, g = trCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0)
    if (trOn !== x) { trOn = x; snapA.getContext('2d').drawImage(prevCv, 0, 0); if (x.kind !== 'wipe') picA = p2Pic(snapA, null) }
    // the incoming talking head is the live take, read again every frame: the tiles resolve into the moving picture itself, so
    // when the reveal lands there is nothing to fade (it was a held first frame, faded off)
    if (x.kind !== 'wipe') { snapB.getContext('2d').drawImage(cv, 0, 0); picB = p2Pic(snapB, picB) }
    trCv.style.display = 'block'
    if (x.kind === 'wipe') { const pw = Math.min(1, e / x.len), b = Math.sin(Math.PI * pw); FlatShot.prototype[x.wipe].call({ g, small }, snapA, showingShot ? shotCv : cv, pw); glow(g, { bloom: 1.6 * b * b * b, tint: 0, expo: 0.6 * b }) }
    else { const w = x.who.toLowerCase(), D = x.kind === 'side' ? WDUR : RDUR, e2 = Math.min(D, e * D / x.len); g.globalAlpha = 1   // Part 2's animation, played in the step's shorter time
      if (x.kind === 'side') p2Side(g, picA, picB, e2, D); else p2Reveal(g, picA, picB, e2, PROFILES[w].face, D)
      glow(g, x.kind === 'side' ? wipeFx(e2) : revealFx(e2))
    } }
  // the picture on screen now, for the next cut's A
  prevCv.getContext('2d').drawImage(showingShot ? shotCv : cv, 0, 0) }
// Cutaway 3 (scenes/logsearch.js): Log's real map app, laid out at 1920 x 1080 and scaled onto the picture, played by the
// scene's script with real pointer events (so its own glass, reveals, light ring, ripples and drag shear happen), in real
// time; loaded a few seconds ahead, reloaded if you go back before a move. On top: the camera (an exponential push onto a
// card, a focus pull mid-move) and the white flashes
const logBox = document.createElement('div'); logBox.style.cssText = 'position:fixed;z-index:7;overflow:hidden;pointer-events:none;visibility:hidden;background:#000;left:0;top:0;width:1920px;height:1080px'
const logFr = document.createElement('iframe'); logFr.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;border:0;transform-origin:0 0;background:#000'
const logFlash = document.createElement('div'); logFlash.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0'
logBox.append(logFr, logFlash); document.body.appendChild(logBox)
let logS = null
const logPiece = () => PIECES.find((p) => p.comp === 'LOG SEARCH · master')
const exIO = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2)
function logLoad() { logS = { ready: false, done: new Set(), last: -1e9, rects: new Map(), pt: { x: 960, y: 900 } }; const S = logS; logFr.src = '/logfilm.html?film&r=' + Date.now()
  logFr.onload = () => { const d = logFr.contentDocument, w = logFr.contentWindow, st = d.createElement('style'); st.textContent = '*{cursor:none!important}'; d.head.appendChild(st)
    w.__plan = logfilm.LOGFILM
    { const own = w.__filmGrab; S.grabs = 0; w.__filmGrab = (c) => { S.grabs++; if (own) own(c) } }   // frames the cutaway has drawn (render.mjs waits on them)
    setTimeout(() => (S.ready = true), 1200) } }
// the element a text is in, and the card (glass slot) around it
function logFind(text) { const d = logFr.contentDocument; if (!d) return null; const el = [...d.querySelectorAll('body *')].find((x) => x.children.length === 0 && (x.textContent || '').trim().includes(text)); if (!el) return null
  let c = el; while (c.parentElement && c.getBoundingClientRect().width < 160) c = c.parentElement; return c }
const logCenter = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }
function logPointer(type, x, y, buttons = 0) { const d = logFr.contentDocument, w = logFr.contentWindow; if (!d) return; const target = d.elementFromPoint(x, y) || d.body
  const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons, view: w }
  target.dispatchEvent(new w.PointerEvent(type, o)); if (type === 'pointerup') target.dispatchEvent(new w.MouseEvent('click', o)) }
function logGlide(from, to, ms, buttons) { const t0 = performance.now(); const step = () => { const u = Math.min(1, (performance.now() - t0) / ms), k = u * u * (3 - 2 * u); logPointer('pointermove', from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, buttons); if (u < 1) requestAnimationFrame(step) }; step() }
function logOverlay() { const p = logPiece(); if (!p) return; const e = t - p.at
  if (e < -5 || e > logfilm.DUR) { logBox.style.visibility = 'hidden'; if (e > logfilm.DUR + 3 || e < -15) logS = null; return }
  if (!logS) logLoad()   // loaded once: the page is a pure function of its time, so seeking anywhere in it is exact
  logS.last = e; const S = logS; if (e < 0 || !S.ready) { logBox.style.visibility = 'hidden'; return }
  const r = cv.getBoundingClientRect(), k = r.width / 1920; Object.assign(logBox.style, { visibility: 'visible', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
  const d = logFr.contentDocument, w = logFr.contentWindow
  // the script: each move once, in order (a jump forward plays the ones passed at once)
  logfilm.LOGFILM.forEach((m, i) => { const [at, kind] = m; if (e < at || S.done.has(i)) return; S.done.add(i)
    if (kind === 'reveal') w.__filmCompose && w.__filmCompose()
    else if (kind === 'home') w.__filmHome && w.__filmHome()
    else if (kind === 'move') { const el = logFind(m[2]); if (el) { const c = logCenter(el); logGlide(S.pt, c, 500, 0); S.pt = c } }
    else if (kind === 'open') { const el = logFind(m[2]); if (el) { const c = logCenter(el); logGlide(S.pt, c, 120, 0); S.pt = c; setTimeout(() => logPointer('pointerdown', c.x, c.y, 1), 130); setTimeout(() => logPointer('pointerup', c.x, c.y, 0), 240) } else w.__filmOpen && w.__filmOpen(m[2] === 'X' ? 'twitter' : m[2].toLowerCase()) }
    else if (kind === 'tap' && w.__filmRipple) { const slot = [...d.querySelectorAll('.cardSlot')].find((x) => (x.dataset.filmText || '').includes(m[2])); if (slot) w.__filmRipple(slot) }
    else if (kind === 'tap') { const el = logFind(m[2]); if (el) { const c = logCenter(el); logGlide(S.pt, c, 120, 0); S.pt = c; setTimeout(() => { logPointer('pointerdown', c.x, c.y, 1); setTimeout(() => logPointer('pointerup', c.x, c.y, 0), 110) }, 130) } }
    else if (kind === 'over') { const a = logFind(m[2]), b = logFind(m[3]); if (a && b) { const c = logCenter(a), o = logCenter(b), T = m[4] * 1000, t0 = performance.now()
        logPointer('pointermove', c.x, c.y); logPointer('pointerdown', c.x, c.y, 1); logGlide(c, o, 450, 1)
        // then it circles over the card under it, so the glass keeps bending it, and is let go
        setTimeout(() => { const loop = () => { const k = (performance.now() - t0 - 450) / (T - 550); if (k >= 1) { logPointer('pointerup', o.x, o.y, 0); S.pt = o; return }
          logPointer('pointermove', o.x + Math.sin(k * Math.PI * 3) * 70, o.y + Math.sin(k * Math.PI * 2) * 28, 1); requestAnimationFrame(loop) }; loop() }, 460) } }
    else if (kind === 'drag') { const el = logFind(m[2]); if (el) { const c = logCenter(el), to = { x: c.x + m[3], y: c.y + m[4] }; logPointer('pointermove', c.x, c.y); logPointer('pointerdown', c.x, c.y, 1); logGlide(c, to, m[5] * 1000, 1); setTimeout(() => logPointer('pointerup', to.x, to.y, 0), m[5] * 1000 + 40); S.pt = to } } })
  // the page does the 3D (its camera moves the cards and the world together) from the cutaway's time; the flashes on top,
  // and the backdrop flipping inverted on them and on the beats
  // no flashes and no inverting: the page's ground is calm
  w.__filmT = e; logFr.style.transform = `scale(${k})` }
// subtitles, as in Part 2: the speaker's name in green, the words in white, near the bottom (a page overlay, never in a capture).
// The chunk on screen is the one being said now (captions.json, timed to the real words); two people at once read "Both".
const SPK = { Matt: 'Matthew', Mandeep: 'Mandeep', Interviewer: 'Garry Chan' }
// the mix: voices, effects and music each on a bus, all into a gentle glue compressor and then a limiter (the stacked moments,
// like the meltdown's riser, never clip and never bury the voices)
let MB = null, VB = null, FB = null, MU = null, MOUT = null
function master() { if (!MB) { const glue = audio.createDynamicsCompressor(), lim = audio.createDynamicsCompressor(), out = audio.createGain()
    glue.threshold.value = -18; glue.knee.value = 8; glue.ratio.value = 2.5; glue.attack.value = 0.01; glue.release.value = 0.25
    lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1; out.gain.value = 1.15
    glue.connect(lim).connect(out).connect(audio.destination); MB = glue; MOUT = out } return MB }
function voiceBus() { if (!VB) { VB = audio.createGain(); VB.gain.value = 1; VB.connect(master()) } return VB }
function fxBus() { if (!FB) { FB = audio.createGain(); FB.gain.value = 0.8; FB.connect(master()) } return FB }
function musicBus() { if (!MU) { MU = audio.createGain(); MU.gain.value = 0.9; MU.connect(master()) } return MU }
const LINES = soundsIn(M).filter((s) => CAPS[s.key])
const STEMS = /[?&]rawlines=1/.test(location.search) ? null : ['matthew', 'mandeep', 'interviewer'].map((n) => `/part1/stems/${n}.m4a`)
// the sizzle page (sizzle.html): its own voice track is already enhanced; Part 2 plays the enhanced stems, shifted from the full
// film's timeline (Part 2's first line, p2_0, is 164.724 s into the stems) to where Part 2 sits here, from its first line on
const P2_0 = SIZZLE ? soundsIn(M).find((s) => s.key === 'p2_0' && !s.sfx) : null, STEM_SHIFT = P2_0 ? P2_0.at - 164.72391904761906 : 0, STEM_FROM = P2_0 ? P2_0.from : 0
// curses in the subtitles get the slab too: an ink box, green type scrambling, a deep green extrusion behind it
const SLABCSS = 'display:inline-block;background:#0c0c0c;color:#54d483;font-family:"NotoSans-Bold",sans-serif;padding:0 .22em;margin:0 .08em;line-height:1.15;box-shadow:.05em .03em 0 #143322,.1em .06em 0 #143322,.15em .09em 0 #143322,.2em .12em 0 #143322;text-shadow:none'
const SCR = '#$£*'
const slabbed = (str) => str.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/\b(fuck\w*)/gi, (w, _, i) => { const f = Math.floor(t * 15); return `<span style='${SLABCSS}'>${[...w].map((ch, j) => (ch === "'" ? ch : SCR[(Math.abs(Math.floor(Math.sin((j + 1) * 12.9898 + f * 78.233 + i) * 43758.5453)) % SCR.length)])).join('')}</span>` })
function caption() {
  const r = cv.getBoundingClientRect(); Object.assign(capEl.style, { top: `${r.top + (r.height * 955) / 1080}px`, left: `${r.left + r.width / 2}px`, fontSize: `${(r.width * 36) / 1920}px` })
  // u: time into the line's sound file (a line can start partway in)
  const on = []; for (const s of LINES) { if (t < s.from || t >= s.to) continue; const u = t - s.at + s.src0, c = CAPS[s.key].chunks.find((c) => u >= c[0] && u < c[1]); if (c && !on.some((x) => x[0] === (c[3] || CAPS[s.key].who) && x[1] === c[2])) on.push([c[3] || CAPS[s.key].who, c[2]]) }   // the same line twice (its tail running into the next piece) is one
  if (!on.length) { capEl.style.display = 'none'; return }
  const same = on.length > 1 && on.every((x) => x[1] === on[0][1]); capEl.style.display = ''
  capName.textContent = same ? 'Both' : SPK[on[0][0]] || on[0][0]; capText.innerHTML = slabbed(on[0][1])
}
// sound: every line from the playhead on, on the audio clock, with its fades
async function start(from) {
  // after a jump the footage there isn't loaded yet: park every clip on its frame first (at most 1.5 s), so it never starts frozen and runs behind
  stop(); const gen = ++GEN; t = from; draw(); await Promise.race([media.settle(), new Promise((ok) => setTimeout(ok, 1500))]); if (gen !== GEN) return
  playing = true; media.setPlaying(true); if (unlocked) await audio.resume(); if (gen !== GEN) return; t0 = t; a0 = now() + 0.15; const T0 = t0, A0 = a0
  // the voices: each speaker's cleaned track (Adobe Enhance Speech, from expo3d/tools/stems.py), the whole film long, in
  // place of the raw lines (?rawlines=1 plays the raw lines again)
  if (unlocked && STEMS) for (const url of STEMS) buf(url).then((b) => { if (!b || !playing || gen !== GEN) return
    const src = audio.createBufferSource(); src.buffer = b; src.connect(voiceBus()); const late = Math.max(0, audio.currentTime - A0)
    const st = Math.max(T0 + late, STEM_FROM); if (st - STEM_SHIFT < b.duration) { src.start(A0 + (st - T0), st - STEM_SHIFT); voices.push(src) } })
  if (unlocked) for (const s of soundsIn(M)) { if (s.to <= t0 || (STEMS && !s.sfx && (!SIZZLE || s.from >= STEM_FROM - 1e-3))) continue; buf(s.url).then((b) => { if (!b || !playing || gen !== GEN) return; const t0 = T0, a0 = A0
    // lines go through the voice bus (it dips under the bleeps); every sound can sit left or right (pan, or a pan move to panTo)
    // and play faster and higher (rate)
    const src = audio.createBufferSource(), g = audio.createGain(), pn = audio.createStereoPanner(), rate = s.rate || 1; src.buffer = b; src.playbackRate.value = rate; src.connect(g).connect(pn).connect(s.sfx ? fxBus() : voiceBus())
    // off: how far into the layer we start; the file is read from src0 (where the layer begins in its file) + off
    const begin = Math.max(s.from, t0), off = begin - s.at, fileOff = s.src0 + off * rate, dur = Math.min(s.to - begin, (b.duration - fileOff) / rate), when = a0 + (begin - t0), end = when + dur
    pn.pan.setValueAtTime(s.pan || 0, when); if (s.panTo != null) pn.pan.linearRampToValueAtTime(s.panTo, end)
    // fades only at the sound's own ends: where a piece of the edit ends mid-line (a J-cut, the line running on into the next
    // shot) the next piece carries it on, so no fade there (it was a dip in the first words of every Part 2 step)
    const fi = s.sfx ? 0.004 : FADE_IN, fo = s.to < (s.end ?? s.to) - 1e-3 ? 0.004 : s.sfx ? 0.03 : FADE_OUT_FOR[s.key] ?? FADE_OUT, lv = s.gain
    if (dur <= 0.02) return
    g.gain.setValueAtTime(off < fi ? 0 : lv, when); if (off < fi) g.gain.linearRampToValueAtTime(lv, when + fi - off); g.gain.setValueAtTime(lv, Math.max(when + 0.01, end - fo)); g.gain.linearRampToValueAtTime(0, end)
    const late = Math.max(0, audio.currentTime - when); if (dur - late > 0.02) { src.start(when + late, fileOff + late * rate, (dur - late) * rate); voices.push(src) } }) }
  // the bleeps: the voice drops out for each curse (the beep is an effect, so it plays on)
  if (unlocked) { const vb = voiceBus().gain, now0 = audio.currentTime; vb.cancelScheduledValues(0); vb.setValueAtTime(1, now0)
    for (const [a, b] of P.mutes || []) { if (b <= t0) continue; const wa = Math.max(now0 + 0.001, a0 + (a - t0)), wb = a0 + (b - t0); vb.setValueAtTime(1, Math.max(now0, wa - 0.012)); vb.linearRampToValueAtTime(0, wa); vb.setValueAtTime(0, wb); vb.linearRampToValueAtTime(1, wb + 0.03) } }
  if (unlocked) { music(t0, gen); music2(t0, gen) }
  const tick = () => { if (!playing) return; t = t0 + Math.max(0, now() - a0); if (t >= M.duration) { t = 0; start(0); return } draw(); requestAnimationFrame(tick) }; requestAnimationFrame(tick)
}
// the score: Beethoven's 5th, I. Allegro con brio (LPO), under all of Part 1 from its first bar at 0:00. It sits at MUSIC_UP
// and drops to MUSIC_DOWN under every line (0.2 s ramps), so it drives the gaps and never fights the talking
const MUSIC = '/part1/music/beethoven5.m4a', MUSIC_AT = 0, MUSIC_UP = 0.55, MUSIC_DOWN = 0.14, DUCK = 0.2
function talkSpans() { const sp = soundsIn(M).filter((s) => !s.sfx).map((s) => [s.from, s.to]).sort((a, b) => a[0] - b[0]), out = []
  for (const s of sp) { const l = out[out.length - 1]; if (l && s[0] <= l[1] + 0.5) l[1] = Math.max(l[1], s[1]); else out.push([...s]) } return out }
// Part 2's music (P.T. Adamczyk, "Never Looking Back", extended to 330 s: footage/music/part2): in from the title in shot 17, under every line (Part 2 is mostly voice, so it sits low and rises in the gaps), out at the end
// now the 5th again (the same recording as Part 1 and the sizzle), carrying on from where the sizzle's bed stops (44.7 s into it)
const MUSIC2 = '/part1/music/beethoven5.m4a', M2_FROM = 44.7, M2_UP = 0.34, M2_DOWN = 0.06,   /* under a line about 15 dB below the voice (measured), in the gaps about level with it */ M2_IN = 2.5, M2_OUT = 2.5
// it starts in shot 17, on "introducing CheatingKit" (the finale's title marker), as the Beethoven goes under
const m2Start = () => { const f = PIECES.find((p) => p.comp === 'FINALE · master'), F = f && P.scenes.find((c) => c.name === 'FINALE · master'), mk = F && F.markers && F.markers.find((m) => /introducing/.test(m[1]))
  return f && mk ? f.at + (mk[0] - f.from) * 100 / (f.stretch || 100) : (PIECES.find((p) => p.comp === 'PART 2 · master') || {}).at }
async function music2(from, gen) { const st = m2Start(); if (st == null) return; const b = await buf(MUSIC2); if (!b || !playing || gen !== GEN) return
  const start = st, end = M.duration, off = M2_FROM + Math.max(0, from - start); if (from >= end || off >= b.duration) return
  const src = audio.createBufferSource(), g = audio.createGain(); src.buffer = b; src.connect(g).connect(musicBus())
  const at = (x) => Math.max(audio.currentTime, a0 + (x - t0)), spans = talkSpans().filter((x) => x[1] > start), lv = (x) => (spans.some((q) => x >= q[0] && x < q[1]) ? M2_DOWN : M2_UP)
  const s0 = Math.max(from, start); g.gain.setValueAtTime(s0 - start < M2_IN ? 0.0001 : lv(s0), at(s0)); if (s0 - start < M2_IN) g.gain.linearRampToValueAtTime(lv(start + M2_IN), at(start + M2_IN))
  for (const [a, e] of spans) { if (e <= s0) continue
    if (a > s0 && a >= start + M2_IN) { g.gain.setValueAtTime(M2_UP, at(a - DUCK)); g.gain.linearRampToValueAtTime(M2_DOWN, at(a)) }
    g.gain.setValueAtTime(M2_DOWN, at(e)); g.gain.linearRampToValueAtTime(M2_UP, at(e + DUCK)) }
  g.gain.setValueAtTime(lv(end - M2_OUT), at(end - M2_OUT)); g.gain.linearRampToValueAtTime(0.0001, at(end))
  const late = Math.max(0, audio.currentTime - at(s0)); src.start(at(s0) + late, M2_FROM + Math.max(0, s0 - start) + late); src.stop(at(end)); voices.push(src) }
async function music(from, gen) { if (SIZZLE) return   // the sizzle has its own 5th (scenes/sizzle.js)
  const b = await buf(MUSIC); if (!b || !playing || gen !== GEN) return
  const src = audio.createBufferSource(), g = audio.createGain(); src.buffer = b; src.connect(g).connect(musicBus())
  const at = (x) => Math.max(audio.currentTime, a0 + (x - t0)), spans = talkSpans(), talking = spans.some((s) => from >= s[0] && from < s[1])
  g.gain.setValueAtTime(talking ? MUSIC_DOWN : MUSIC_UP, Math.max(audio.currentTime, at(from)))
  for (const [a, e] of spans) { if (e <= from) continue
    if (a > from) { g.gain.setValueAtTime(MUSIC_UP, at(a - DUCK)); g.gain.linearRampToValueAtTime(MUSIC_DOWN, at(a)) }
    g.gain.setValueAtTime(MUSIC_DOWN, at(e)); g.gain.linearRampToValueAtTime(MUSIC_UP, at(e + DUCK)) }
  const off = from - MUSIC_AT; if (off < 0 || off >= b.duration) return
  if (P.musicEnd != null && from >= P.musicEnd) return   // after the "3 weeks later" impact there is no music
  const late = Math.max(0, audio.currentTime - at(from)); src.start(at(from) + late, off + late); if (P.musicEnd != null) src.stop(at(P.musicEnd)); voices.push(src) }   // it stops dead on the impact
function stop() { playing = false; voices.forEach((v) => { try { v.stop() } catch {} }); voices = []; media.setPlaying(false) }
const go = (i) => start(PIECES[(i + PIECES.length) % PIECES.length].at)

const first = Math.max(0, Math.min(PIECES.length - 1, (+q.get('shot') || 1) - 1))
const unlock = () => { if (unlocked) return; unlocked = true; $('#snd').remove(); start(t) }
addEventListener('pointerdown', unlock)
// the timeline: the whole film along the bottom, a tick at every shot, the playhead; click or drag anywhere to go to that exact
// time. Keys: space play / pause, , and . a frame back / on (paused), shift + arrows a second, arrows a shot, r the start.
// ?t=<seconds> opens at that exact time
const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:16px;right:16px;bottom:10px;height:30px;z-index:20;cursor:pointer;user-select:none'
bar.innerHTML = '<div id="tlTrack" style="position:absolute;left:0;right:0;top:12px;height:6px;background:rgba(250,250,250,0.18)"></div><div id="tlFill" style="position:absolute;left:0;top:12px;height:6px;background:#54d483"></div><div id="tlHead" style="position:absolute;top:4px;width:2px;height:22px;background:#fafafa"></div><div id="tlTime" style="position:absolute;right:0;top:-18px;font:700 13px Helvetica,Arial,sans-serif;color:#fafafa;background:rgba(12,12,12,0.7);padding:1px 6px"></div>'
document.body.appendChild(bar)
PIECES.forEach((p) => { const k = document.createElement('div'); k.style.cssText = `position:absolute;top:8px;width:1px;height:14px;background:rgba(250,250,250,0.45);left:${(100 * p.at / M.duration).toFixed(3)}%`; k.title = p.label; bar.appendChild(k) })
const fmt = (x) => { const m = Math.floor(x / 60), s2 = x - m * 60, f = Math.floor((x % 1) * 30); return `${m}:${String(Math.floor(s2)).padStart(2, '0')}.${String(f).padStart(2, '0')}` }
const showTime = () => { const u = Math.max(0, Math.min(1, t / M.duration)); $('#tlFill').style.width = (u * 100).toFixed(3) + '%'; $('#tlHead').style.left = `calc(${(u * 100).toFixed(3)}% - 1px)`; $('#tlTime').textContent = `${fmt(t)} / ${fmt(M.duration)}  ·  shot ${shotAt(t) + 1}${playing ? '' : '  ·  paused'}` }
const timeAt = (ev) => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(M.duration - 1e-3, ((ev.clientX - r.left) / r.width) * M.duration)) }
let scrubbing = false
bar.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); scrubbing = true; bar.setPointerCapture(ev.pointerId); stop(); t = timeAt(ev); draw(); showTime() })
bar.addEventListener('pointermove', (ev) => { if (!scrubbing) return; t = timeAt(ev); draw(); showTime() })
bar.addEventListener('pointerup', (ev) => { if (!scrubbing) return; scrubbing = false; t = timeAt(ev); if (unlocked) start(t); else { draw(); showTime() } })
setInterval(showTime, 100)
// the address holds the exact time (?t=), so a reload or a link lands on that frame, not the start of its shot
let urlT = -1; setInterval(() => { const x = Math.round(t * 100) / 100; if (x !== urlT) { urlT = x; history.replaceState(null, '', `?${/[?&]sizzle=1/.test(location.search) ? "sizzle=1&" : ""}t=${x}`) } }, 250)
addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (!unlocked) { unlocked = true; $('#snd').remove(); if (!d && e.key !== 'r' && e.key !== ' ') return start(t) }
  if (e.key === ' ') { e.preventDefault(); if (playing) { stop(); draw() } else start(t) }
  else if (e.key === ',' || e.key === '.') { e.preventDefault(); stop(); t = Math.max(0, Math.min(M.duration - 1e-3, t + (e.key === '.' ? 1 : -1) / 30)); draw(); media.settle().then(draw) }
  else if (d && e.shiftKey) { e.preventDefault(); const x = Math.max(0, Math.min(M.duration - 1e-3, t + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1))); if (playing) start(x); else { t = x; draw() } }
  else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); go(0) } else if (d) { e.preventDefault(); go(shotAt(t) + d) }
})
t = q.has('t') ? Math.max(0, Math.min(M.duration - 1e-3, +q.get('t'))) : PIECES[first].at; start(t)   // plays silently until the first click / key (browsers block sound until then)
import { project } from './api.js'
window.__project = project; window.__media = media; window.__R = R
window.__seek = async (x) => { stop(); t = x; draw(); await media.settle(); draw(); return true }
// export (tools/render.mjs): ?export hides the controls (label, sound button, timeline); __exportAudio plays the whole film once
// from 0 in real time and records the final mix (after the limiter) as webm/opus, returned as base64; __frame(x) seeks to an
// exact time and waits for the footage and the overlays (Part 2's shots, the Log cutaway) to draw that frame
if (q.has('export')) { document.body.classList.add('export'); for (const id of ['lab', 'snd']) { const e = document.getElementById(id); if (e) e.style.display = 'none' } bar.style.display = 'none' }
window.__duration = () => M.duration
// every sound on the timeline with who speaks it (for the per-speaker stems: expo3d/tools/stems.py)
window.__sounds = () => ({ duration: M.duration, mutes: P.mutes || [], fadeIn: FADE_IN, fadeOut: FADE_OUT, sounds: soundsIn(M).map((s) => ({ key: s.key, url: s.url, at: s.at, from: s.from, to: s.to, end: s.end, src0: s.src0, rate: s.rate || 1, gain: s.gain, pan: s.pan || 0, sfx: !!s.sfx, who: (CAPS[s.key] && CAPS[s.key].who) || null, fadeOut: FADE_OUT_FOR[s.key] })) })
// where the audio clock says the playhead is (the picture can lag it when the page draws slowly)
const T_AUDIO = () => (playing ? t0 + Math.max(0, now() - a0) : t)
window.__exportT = () => Math.max(t, T_AUDIO())
window.__exportAudio = async () => {
  unlocked = true; await audio.resume(); master(); const dst = audio.createMediaStreamDestination(); MOUT.connect(dst)
  const rec = new MediaRecorder(dst.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 320000 }), chunks = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data); rec.start(1000); await start(0)
  await new Promise((ok) => { const iv = setInterval(() => { const at = Math.max(t, T_AUDIO()); if (at >= M.duration - 0.06) { clearInterval(iv); ok() } }, 50) })   // ends on the audio clock too, so a page that stops drawing (a hidden window) still finishes
  rec.stop(); await new Promise((ok) => (rec.onstop = ok)); stop()
  const buf = new Uint8Array(await new Blob(chunks).arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000)); return btoa(bin) }
// an overlay on screen at t that is still loading (a Part 2 shot's page, the Log cutaway's page): the frame waits for it
const overlayAt = () => { const k = P2.findIndex(({ p }) => t >= p.at - 1e-6 && t < p.at + p.len); if (k >= 0) { const fr = frames.find((x) => x.id === P2[k].s.shot); return fr ? (fr.ready ? 'ready' : 'loading') : 'loading' }
  const lp = logPiece(); if (lp) { const e = t - lp.at; if (e >= 0 && e <= logfilm.DUR) return logS && logS.ready ? 'ready' : 'loading' } return null }
const raf2 = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
// __poke: after a frame is drawn, the bottom-right pixel flips between rgb(0,0,0) and rgb(1,1,1) (invisible) and changes, so the screencast is sure to send
// a frame made after it, which holds the finished picture (render.mjs); returns when, as Date.now()
const pk = document.createElement('div'); pk.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;background:rgb(0,0,0);z-index:99;pointer-events:none'; document.body.appendChild(pk)
window.__poke = () => { pk.style.background = pk.style.background === 'rgb(0, 0, 0)' ? 'rgb(1, 1, 1)' : 'rgb(0, 0, 0)'; return Date.now() }
const grabsNow = () => { const k = P2.findIndex(({ p }) => t >= p.at - 1e-6 && t < p.at + p.len); if (k >= 0) return frames.find((x) => x.id === P2[k].s.shot)?.grabs || 0; return logS?.grabs || 0 }
window.__frame = async (x) => {
  await window.__seek(x); const c0 = grabsNow(); await raf2()
  for (let i = 0; i < 300 && overlayAt() === 'loading'; i++) { await new Promise((ok) => setTimeout(ok, 100)); await window.__seek(x) }
  // an overlay on screen draws on its own clock: wait for one frame from it since the seek (some draw during the seek itself)
  // a Part 2 shot: until the reel has finished seeking to exactly this frame's time (its seek is async; a draw asks again)
  const k = P2.findIndex(({ p }) => t >= p.at - 1e-6 && t < p.at + p.len), fr = k >= 0 && frames.find((y) => y.id === P2[k].s.shot)
  if (fr) { const t1 = performance.now(); while (fr.done !== fr.want && performance.now() - t1 < 3000) { await new Promise((ok) => setTimeout(ok, 4)); draw() } await raf2() }
  // the Log cutaway draws on its own clock: one frame from it since the seek
  else if (overlayAt()) { const t1 = performance.now(); while (grabsNow() <= c0 && performance.now() - t1 < 400) await new Promise((ok) => setTimeout(ok, 8)); await raf2() }
  return true }

// ?strobe: the page is embedded in tools/strobe/film/index.html, which Strobe renders. Strobe seeks that page;
// it sends each seek here, __frame draws that exact frame, and the answer tells Strobe the frame is finished
if (new URLSearchParams(location.search).has('strobe') && window.parent !== window) {
  window.__strobeLink = true
  const up = (m) => window.parent.postMessage(m, '*')
  addEventListener('message', async (e) => {
    const m = e.data || {}
    if (m.film !== 'seek') return
    while (typeof window.__frame !== 'function') await new Promise((ok) => setTimeout(ok, 50))
    try { await window.__frame(m.t) } catch (err) { console.error('strobe seek', err) }
    up({ film: 'done', seq: m.seq })
  })
  const dur = () => (typeof window.__duration === 'function' ? window.__duration() : window.__duration) || 0
  const hello = () => (typeof window.__frame === 'function' && dur() > 0 ? up({ film: 'ready', duration: dur() }) : setTimeout(hello, 100))
  hello()
}
