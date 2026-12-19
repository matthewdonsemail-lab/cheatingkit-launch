// Expo shots in Three.js (WebGPURenderer; falls back to WebGL2 if WebGPU is off). Renders at exactly 1920x1080.
//   ?shot=02          pick a shot (see SHOTS)       ?t=1.5   hold one moment      ?play=0  don't auto-play
//   window.__seek(t)  render exactly time t (used by capture.mjs); window.__shots lists the ids
import * as THREE from 'three/webgpu'
import { glyphAtlas } from './look.js'
import { Shot } from './shot.js'
import { CtosShot } from './ctos.js'
import { FlatShot } from './flat.js'
import * as SFX from './sfx.js'
import { RectShot } from './rects.js'
import { OrbitShot } from './orbit.js'
import { RecordsShot } from './records.js'
import { RingsShot } from './rings.js'
import { PlatformsShot } from './platforms.js'
import { NewsShot } from './news.js'
import { ShapesShot } from './wordshapes.js'
import { Act1Shot } from './act1.js'
import { CkShot } from './ckshots.js'
import { DecompileShot } from './decompile.js'
import { ExplainShot, CamShot } from './explain.js'
import { makePost } from './post.js'

export const SHOTS = {
  '01': { kind: 'explain' },
  '013d': { kind: 'ck', ck: 'forget', shape: 'terminal', tile: 'stack', thumb: 'links', tags: [['session', 'new'], ['goal', '3 days ago'], ['limit', 'yesterday'], ['harness', 'codex'], ['prompt', 'continue', true]] },
  '01b': { shape: 'orbit', tile: 'links', thumb: 'gate', yaw: 0.9, swing: 0.6, tags: [['question', 'same'], ['refused', 'before'], ['details', 'added', true], ['context', 'who · why'], ['model', 'can help']] },
  '02': { kind: 'explain' },
  '023d': { kind: 'ck', ck: 'capture', shape: 'stack', tile: 'links', thumb: 'network', tags: [['capture', 'claude code · codex · hermes'], ['supply', '≤ 4,500 chars', true], ['index', 'minilm + fts5'], ['normalize', 'sqlite'], ['retrieve', 'by meaning']] },
  '03': { kind: 'explain' },
  '033d': { kind: 'ck', ck: 'restore', shape: 'links', tile: 'stack', thumb: 'lock', yaw: 0.9, swing: 0.6, tags: [['context', '2 sources'], ['ids', 'kept'], ['goal', 'earlier session'], ['prompt', 'unchanged'], ['correction', 'counts', true]] },
  'camMatt': { kind: 'cam', who: 'matt' },
  'camMandeep': { kind: 'cam', who: 'mandeep' },
  'title': { kind: 'explain' },
  '04': { kind: 'explain' },
  '043d': { shape: 'gate', tile: 'orbit', thumb: 'lock', tags: [['gate', 'enforce', true], ['ask', '422'], ['scope', 'checked'], ['block', '403'], ['allow', 'forwarded']] },
  '05': { kind: 'explain' },
  '053d': { shape: 'cubes', tile: 'stack', thumb: 'model', yaw: 0.7, swing: 0.6, tags: [['local', 'no gpu', true], ['cpu', 'only'], ['gliner 2.5', '303.9 mb'], ['sqlite', 'yours'], ['minilm', '23.7 mb']] },
  '06': { kind: 'explain' },
  '063d': { shape: 'bars', tile: 'gate', thumb: 'split', yaw: -0.4, tags: [['with context', 'answered', true], ['idea', 'not test results'], ['alone', 'refused'], ['explain a crash', 'answered'], ['harmful', 'still blocked']] },
  '07': { kind: 'explain' },
  '073d': { shape: 'split', tile: 'links', thumb: 'bars', yaw: 0.5, swing: 0.6, tags: [['report', 'confirmed', true], ['noise', 'none'], ['priority', 'most serious first'], ['retest', 'done'], ['fix', 'steps']] },
  '08': { kind: 'explain' },
  '083d': { shape: 'network', tile: 'orbit', thumb: 'gyro', yaw: -0.45, tags: [['matt', 'open source'], ['sales team', 'none'], ['mandeep', 'reverse engineering'], ['venture-backed', 'welcome'], ['team', 'direct', true]] },
  '09': { shape: 'lock', tile: 'gate', thumb: 'lens', tags: [['public', 'the lesson'], ['risky details', 'private'], ['team', 'everything', true], ['method', 'held back'], ['company', 'held back']] },
  'res': { kind: 'ck', ck: 'research' },
  'pap': { kind: 'explain' },
  'pap3d': { kind: 'ck', ck: 'papers' },
  'dec': { kind: 'decompile' },
  '10': { kind: 'flat' },
  '10c': { kind: 'ctos' },
  '11': { kind: 'rects' },
  '12': { kind: 'orbit' },
  '13': { kind: 'records' },
  '14': { kind: 'rings' },
  '15': { kind: 'platforms' },
  '16': { kind: 'news' },
  '17': { kind: 'shapes' },
  '18': { kind: 'act1' },
  '10s': { kind: 'scan', shape: 'lens', tile: 'lock', thumb: 'lens', tags: [['secrets', '238', true], ['names', 'held back'], ['apps', '54'], ['cves', '1,168'], ['critical / high', '583']] },
}

const q = new URLSearchParams(location.search)
const POSTER = +(q.get('fps') || 12)
// ?reel=part2 plays Part 2 in story order: act 1 (ctOS intro), news montage, SECRETS, the findings, then CyberKit
// part2 follows the script (storyboard doc, Part 2 beats 1-9); BEAT says which beat each shot sits under
const REELS = { part2: '09,07,11,dec,12,01,01b,02,03,06,04,05,17,10,13,14,15,08,18,16,10c' }
const BEAT = { '09': '1 Who we are', '07': '2 Did we contact you / 6 Report', '11': '3a Red team', '10s': '3b Decompile (old)', 'dec': '3b Decompile', '12': '3b Decompile', '01': '3c Frontier models', '01b': '3c Frontier models', '02': '3c Frontier models', '03': '3c Frontier models',
  '06': '3c Frontier models', '04': '3c The gate', '05': '5 Open · local models', '17': '4 The proof', '10': '4 The proof', '13': '4 The proof', '14': '4 The proof', '15': '4 The proof', '08': '7 Who we work with', '18': '8 The stakes', '16': '8 The stakes', '10c': '9 Close (spare)' }
if (REELS[q.get('reel')]) q.set('reel', REELS[q.get('reel')])
// ?script=N plays the whole Part 2 script in order (public/storyboard.json, from docs/part2-script.md): consecutive lines over
// the same shot are one step; on-camera lines show the speaker's photo; captions at the bottom (a page overlay)
// ?sb=<name> plays public/<name>.json instead (the sizzle intro: ?script=0&sb=sizzle); a line's audio plays with its step
const SB_NAME = /^[a-z0-9_]+$/i.test(q.get('sb') || '') ? q.get('sb') : 'storyboard'
const SCRIPT = q.has('script') ? await (await fetch('/' + SB_NAME + '.json')).json() : null
if (SCRIPT) window.__noCap = true   // the spoken line is the only caption
if (SCRIPT) window.__sfx = SFX   // shots fire their sounds through this (only from the shot on screen: window.__sfxLive)
const STEPS = []; let stepI = 0
if (SCRIPT) { SCRIPT.forEach((l) => { const key = (l.shot && l.shot !== 'title' ? 'shot:' + l.shot : l.who === 'Title' ? 'title' : 'cam:' + l.who) + '|' + l.sec, last = STEPS[STEPS.length - 1]
    if (last && last.key === key) last.lines.push(l); else STEPS.push({ key, shot: key.startsWith('shot:') ? l.shot : null, kind: key.split('|')[0], lines: [l] }) })
  STEPS.forEach((x) => { if (x.kind === 'cam:Matt' && x.lines[0].sec.startsWith('4.')) { x.shot = '10'; x.kind = 'shot:10'; x.part = [13.65, 16.55] } })   // the fund that rejected us: over the funds scene
  stepI = Math.max(0, Math.min(STEPS.length - 1, +q.get('script') || 0)); const st = STEPS[stepI]
  q.set('shot', st.shot || (STEPS.slice(stepI).find((x) => x.shot) || STEPS.find((x) => x.shot)).shot) }
let id = q.get('shot') || (q.get('reel') ? q.get('reel').split(',')[0] : '02')
const renderer = new THREE.WebGPURenderer({ antialias: true })
renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false)
document.body.appendChild(renderer.domElement)
await renderer.init()
await Promise.all([document.fonts.load('400 30px "OpenTUI Mono"'), document.fonts.load('700 30px "OpenTUI Mono"')])
const EXK = { '01': 'forget', '02': 'context', '03': 'system', '04': 'gate', '05': 'models', '06': 'chart', 'pap': 'papers', '08': 'agency', 'title': 'title', '07': 'report' }
const makeShot = (id) => SHOTS[id].kind === 'cam' ? new CamShot(SHOTS[id].who) : SHOTS[id].kind === 'explain' ? new ExplainShot(EXK[id]) : SHOTS[id].kind === 'decompile' ? new DecompileShot() : SHOTS[id].kind === 'ck' ? new CkShot(SHOTS[id].ck) : SHOTS[id].kind === 'act1' ? new Act1Shot() : SHOTS[id].kind === 'shapes' ? new ShapesShot() : SHOTS[id].kind === 'news' ? new NewsShot() : SHOTS[id].kind === 'platforms' ? new PlatformsShot() : SHOTS[id].kind === 'rings' ? new RingsShot() : SHOTS[id].kind === 'records' ? new RecordsShot() : SHOTS[id].kind === 'orbit' ? new OrbitShot() : SHOTS[id].kind === 'rects' ? new RectShot() : SHOTS[id].kind === 'flat' ? new FlatShot() : SHOTS[id].kind === 'ctos' ? new CtosShot(glyphAtlas(), SHOTS[id]) : new Shot(glyphAtlas(), SHOTS[id])
let shot = makeShot(id)
let post = makePost(renderer, shot.scene, shot.camera)
document.title = `expo ${id} · ${renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2'}`

async function frame(t) {
  window.__sfxLive = window.__sfxForce != null ? window.__sfxForce : !!SCRIPT && capTo === 'B'   // __sfxForce: the merged player (part1.html) turns the shot's sounds on while it plays
  // posterize time: the scene animates on held frames (12 fps); grain, tears and the leak still move every frame
  const fps = SHOTS[id].kind === 'scan' || SHOTS[id].kind === 'ctos' || ['flat', 'rects', 'orbit', 'records', 'rings', 'platforms', 'news', 'shapes', 'act1'].includes(SHOTS[id].kind) ? 30 : POSTER, tp = Math.floor(t * fps) / fps,   // the demonstration runs fluid (no posterize)
   fx = (shot.prepare && await shot.prepare(tp), shot.preRender && shot.preRender(tp, renderer), shot.update(tp)), u = post.u
  if (SCRIPT && playing) { fx.block = 0; fx.tear = 0; const st2 = stepTr(stepE); if (st2) Object.assign(fx, st2) }   // the cut between script steps
  if (window.__fxExtra) Object.assign(fx, window.__fxExtra)   // the merged player (part1.html): the glow, grain and exposure on its cuts
  u.time.value = t; u.flare.value = fx.flare; u.focus.value = fx.focus; u.range.value = fx.range; u.bokeh.value = fx.bokeh
  const flat = ['flat', 'cam', 'explain', 'decompile', 'rects', 'orbit', 'records', 'rings', 'platforms', 'news', 'shapes', 'act1', 'ck'].includes(SHOTS[id].kind); u.leakAmt.value = flat ? 0 : 1; u.bloomAmt.value = ['act1', 'ck'].includes(SHOTS[id].kind) ? 0 : SHOTS[id].kind === 'shapes' ? 0.04 : flat ? 0.1 : 0.3
  u.frame.value = Math.floor(t * 30); u.trType.value = fx.trType || 0; u.trP.value = fx.trP || 0; u.trSide.value = fx.trSide || 0; if (post.u.trDir) post.u.trDir.value = fx.trDir || 0; post.u.oled.value = fx.oled ?? 1; post.u.crt.value = fx.crt ?? 0.6;   // the screen look on every shot (Kinahan: the subpixel mask over the whole comp); a shot can turn it off if (fx.bloomUp !== undefined) u.bloomAmt.value = fx.bloomUp; u.expo.value = fx.expo; u.block.value = Math.floor(fx.block * 12) / 12;
  // spherize: a light bulge all the time; on a cut its size, strength and centre jump to new values every frame, then settle
  const fr = Math.floor(t * 30), h = (a) => { const n = Math.sin(fr * 12.9898 + a * 78.233) * 43758.5453; return n - Math.floor(n) }, hit = Math.max(0, 1 - fx.cutAge / 0.3)
  u.sphAmt.value = 0.06 + hit * (0.08 + h(1) * 0.1); u.sphRad.value = 1.4 - hit * h(2) * 0.25
  u.prism.value = 0.012 + hit * (0.012 + h(5) * 0.016)
  u.sphX.value = hit * (h(3) - 0.5) * 0.12; u.sphY.value = hit * (h(4) - 0.5) * 0.08; u.tear.value = fx.tear; u.invert.value = fx.invert; u.grain.value = SHOTS[id].kind === 'shapes' ? 0.045 : flat ? 0.075 : fx.final ? 0.11 : 0.08 + 0.2 * Math.pow(t / shot.dur, 1.4); u.grain.value += fx.grainUp || 0
  post.pipeline.render()
  if (window.__grab) window.__grab(renderer.domElement)   // the merged player copies the frame here, in the same task as the render (WebGPU frames are gone after it)
  if (SCRIPT) afterRender()   // the cut between steps reads the canvas here, in the same task as the render
  await new Promise((r) => requestAnimationFrame(r))
}
window.__seek = async (t) => { playing = false; await frame(t); return true }
window.__shots = Object.keys(SHOTS); window.__dur = shot.dur; window.__backend = renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2'

let playing = q.get('play') !== '0' && !q.has('t'), start = performance.now()
if (q.has('t')) await frame(+q.get('t'))
const reel = q.get('reel') ? q.get('reel').split(',') : null
// in the reel, a label bottom left says which shot this is (a page overlay, never in a capture)
const NAMES = { '18': 'Act 1 · ctOS intro', '16': 'News montage', '17': 'SECRETS letters → keys by platform', '10c': 'ctOS · first version', '10': 'Findings · Unkey style', '10s': 'Scan', 'dec': 'Decompile: how we read a file', '11': 'Rectangles', '12': 'Orbit',
  '13': 'Records', '14': 'Rings', '15': 'Platforms', '01': 'Session', '01b': 'Refused, then context', '02': 'Capture', '03': 'Links', '04': 'Gate', '05': 'Local model', '06': 'With context', '07': 'Report', '08': 'Team', '09': 'The lesson' }
if (reel) { const el = document.createElement('div'); el.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:9;background:#fafafa;color:#0c0c0c;font:700 22px "Helvetica Neue",Helvetica,Arial,sans-serif;padding:8px 14px;letter-spacing:0.5px'
  el.textContent = `#${reel.indexOf(id) + 1} of ${reel.length}  ·  ${NAMES[id] || SHOTS[id].kind || ''}  ·  Beat ${BEAT[id] || '-'}  ·  ?shot=${id}   ← →`; document.body.appendChild(el) }
// arrow keys step through the reel: right / down next shot, left / up previous
if (reel) addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault()
  const n = reel[(reel.indexOf(id) + d + reel.length) % reel.length]; location.search = `?shot=${n}&reel=${reel.join(',')}` })
// the script reel's overlays: a photo for on-camera lines, the title card, and the caption (the speaker's name on a green
// highlight, then the line in white that turns black over white backgrounds, via a difference blend)
const SPK = { Matt: 'Matthew', Mandeep: 'Mandeep' }, words = (s) => s.split(/\s+/).length
const chunks = (text) => { const out = []; text.split(/(?<=[.,;:?!])\s+/).forEach((ph) => { const w = ph.split(/\s+/); const n = Math.ceil(w.length / 7); for (let i = 0; i < n; i++) out.push(w.slice(Math.round(i * w.length / n), Math.round((i + 1) * w.length / n)).join(' ')) }); return out.filter(Boolean) }
let CH = [], stepDur = 0, capEl = null, capName = null, capText = null, ovEl = null, labEl = null, trEl = null, riserFired = false, shotT0 = performance.now(), curPart = null, curRate = 1
const F = '"Helvetica Neue",Helvetica,Arial,sans-serif', built = new Map(), overlays = new Map()
// a shot built and loaded ahead (its post chain too), so the cut to it is a swap, not a page load
const buildShot = (sid) => { if (!built.has(sid)) built.set(sid, (async () => { const s2 = makeShot(sid); await s2.ready; const p2 = makePost(renderer, s2.scene, s2.camera); if (renderer.compileAsync) try { await renderer.compileAsync(s2.scene, s2.camera) } catch (e) {} warmQ.push({ s: s2, p: p2, id: sid }); return { s2, p2 } })()); return built.get(sid) }
// the on-camera / title overlay for a step, made ahead and kept hidden until its step
const makeOverlay = (i) => { if (overlays.has(i)) return overlays.get(i); const st = STEPS[i]; if (st.shot || st.kind === 'title') return null
  const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:8;background:transparent;display:none;align-items:center;justify-content:center'
  if (st.kind === 'title') ov.innerHTML = `<div style="font:700 7vw ${F};color:#fafafa">Cheating<span style="background:#54d483;color:#0c0c0c;padding:0 .12em">Kit</span></div>`
  else { const who = st.lines[0].who, w = who === 'Matt' ? 'matt' : 'mandeep', first = STEPS.findIndex((x) => x.kind === 'cam:' + who) === i, pv0 = STEPS[(i - 1 + STEPS.length) % STEPS.length]
    if (pv0.kind === st.kind && !first) { overlays.set(i, null); ov.remove(); return null }   // the same person stays on camera: it just carries on
    const pv = STEPS[(i - 1 + STEPS.length) % STEPS.length], pw = pv.kind.startsWith('cam:') && pv.lines[0].who !== who ? (pv.lines[0].who === 'Matt' ? 'matt' : 'mandeep') : null
    // straight from the other speaker on camera: our side wipe across to this one; otherwise the reveal (the full intro the first time)
    const src = (pw ? `/lt.html?who=${w}&ui=wipe&from=live${first ? '&lt=1' : ''}&play=0&t=0` : `/lt.html?who=${w}&ui=${first ? 'one' : 'reveal'}&play=0&t=0&from=${i > 0 && !pv.kind.startsWith('cam:') ? 'live' : 'black'}`) + '&live=1'
    ov.innerHTML = `<iframe src="${src}" style="width:100%;height:100%;border:0;background:transparent" allowtransparency="true"></iframe>` }
  placeOv(ov); document.body.appendChild(ov); overlays.set(i, ov); return ov }
const PART = { '18': { '4.': [21, 27.5], '6.': [0, 15.5] }, '10': { '4.': [3.5, 13.1] },
  '15': { '4.': [2.0, 7.8] },      // shot 18: the platform tiles (MongoDB, Box, CircleCI, GitLab) to the hub of 84 high-severity keys
  '14': { '4.': [1.0, 7.6] },      // shot 19: the lock, 20 of 54 lit, the ribbon of held-back names, the CVE readout
  '11': { '5.': [0.6, 7.0] },      // shot 22: the picture breaking into rectangles and draining to data
  '16': { '6.': [[4.2, 12.5], [20.6, 23.0]] } }   // shot 25: ASD (AI breaches in minutes, no attacker named), then Canada's Cyber Centre ("AI is making cyber attacks faster")
const segsOf = (p) => (p ? (Array.isArray(p[0]) ? p : [p]) : null), lenOf = (p) => segsOf(p).reduce((a, [x, y]) => a + y - x, 0)
// through the cut out: past the part's end it keeps running on into what follows in the shot (masked by the wipe), never pinned
const runPart = (p, se, dur) => { const S = segsOf(p), tot = lenOf(p); return se < tot ? atPart(p, se) : Math.min(S[S.length - 1][1] + (se - tot), dur - 1e-3) }
const atPart = (p, se) => { const S = segsOf(p); for (const [x, y] of S) { if (se < y - x) return x + se; se -= y - x } const l = S[S.length - 1]; return l[1] - 1e-3 }   // shot 10: the 54-app grid through to the 238 mosaic (flat.js CUTS)   // [from, to] in act 1 for the proof (server room) and the stakes (attacks)
const partOf = (st) => st.part || st.lines[0].part || (st.shot && PART[st.shot] ? PART[st.shot][st.lines[0].sec.slice(0, 2)] || null : null)
const sidOf = (st) => st.kind === 'title' ? 'title' : st.shot || (st.kind.startsWith('cam:') ? (st.lines[0].who === 'Matt' ? 'camMatt' : 'camMandeep') : null)
const trCv = document.createElement('canvas'); trCv.width = 1920; trCv.height = 1080; trCv.style.cssText = 'position:fixed;z-index:7;pointer-events:none;display:none;margin:0;right:auto;bottom:auto;max-width:none;max-height:none'   /* not the page's canvas rule: locked to the picture's 16:9 rect */; document.body.appendChild(trCv)
const snapA = document.createElement('canvas'); snapA.width = 1920; snapA.height = 1080; const liveB = document.createElement('canvas'); liveB.width = 1920; liveB.height = 1080; let cutT0 = -1, snapReq = false, capTo = 'B', cutPrev = null, cutAcc = 0, cutLast = 0, warmQ = []
const small = document.createElement('canvas'), WIPES = ['snake', 'dither', 'squares', 'pixelize'], CUT = 0.5
// during a cut both shots render live, each copied off the canvas right after its render (same task): the outgoing into A,
// the incoming into B; the wipe composites them, as shot 4 does between its sections
function afterRender() { if (capTo === 'W') return; if (snapReq) { snapA.getContext('2d').drawImage(renderer.domElement, 0, 0, 1920, 1080); snapReq = false }
  if (capTo === 'A') snapA.getContext('2d').drawImage(renderer.domElement, 0, 0, 1920, 1080); else if (cutT0 >= 0) liveB.getContext('2d').drawImage(renderer.domElement, 0, 0, 1920, 1080) }
const cutLayer = () => { const R = renderer.domElement.getBoundingClientRect(); Object.assign(trCv.style, { left: `${R.left}px`, top: `${R.top}px`, width: `${R.width}px`, height: `${R.height}px` })
  if (cutT0 < 0) return; const nowT = performance.now(), dt = Math.min(1 / 30, (nowT - (cutLast || nowT)) / 1000); cutLast = nowT; cutAcc += dt; const p = cutAcc / CUT; if (p >= 1) { cutT0 = -1; cutPrev = null; trCv.style.display = 'none'; return }
  trCv.style.display = 'block'; const g = trCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); FlatShot.prototype[WIPES[stepI % WIPES.length]].call({ g, small }, snapA, liveB, p) }
async function goStep(i) { i = (i + STEPS.length) % STEPS.length; const st = STEPS[i], sid = sidOf(st)
  const wipeIt = STEPS[stepI] && !isCam(stepI) && !isCam(i), prevKeep = { s: shot, p: post, id, t0: shotT0, part: curPart, rate: curRate }
  const part = partOf(st); if (sid && sid !== id) { const { s2, p2 } = await buildShot(sid); shot = s2; post = p2; id = sid; shotT0 = performance.now() } else if (part) shotT0 = performance.now()
  if (wipeIt) { cutPrev = prevKeep; cutT0 = performance.now(); cutAcc = 0; cutLast = 0; SFX.impact(); SFX.wipe(WIPES[i % WIPES.length]) }
  else if (isCam(i) && makeOverlay(i)) { (STEPS[(i - 1 + STEPS.length) % STEPS.length].kind.startsWith('cam:') ? SFX.sideWipe : SFX.reveal)() }
  else if (STEPS[stepI] && isCam(stepI) && !isCam(i)) { SFX.impact(0.7); SFX.whoosh(0.4) }
  riserFired = false
  if (window.__vo) window.__vo.pause(); { const au = st.lines.find((l) => l.audio); if (au) { window.__vo = new Audio(au.audio); window.__vo.play().catch(() => {}) } }
  stepI = i; history.replaceState(null, '', `?script=${i}${SB_NAME !== "storyboard" ? "&sb=" + SB_NAME : ""}`); document.title = `expo script ${i + 1} · ${id}`
  CH = []; let tc = 0; st.lines.forEach((l) => chunks(l.text).forEach((c) => { const d = Math.max(1.0, words(c) / 2.7); CH.push({ who: l.who, c, t0: tc, t1: tc + d }); tc += d })); curPart = part; if (st.kind === 'title') CH = [], tc = 0; const vis = st.shot || st.kind === 'title' ? (part ? lenOf(part) : shot.dur) : 0
  // when the picture runs longer than the line, the subtitles spread across it (up to 1.8x), so they don't race ahead and hang
  const k = tc > 0 && vis > tc ? vis / tc : 1;   /* the line spread evenly across the whole picture */ CH.forEach((c) => { c.t0 *= k; c.t1 *= k }); tc *= k
  stepDur = Math.max(tc + 0.3, vis || 2.5)
  // a shot that can't run on past its end plays a little slower to fill a longer line, so it's still moving at the cut (never a held frame)
  curRate = st.shot && !shot.runsOn ? Math.min(1, vis / stepDur) : 1   // the whole shot plays, then holds its last frame 1.2 s before the cut out starts   // the shot plays through once; the step ends when the shot and the line are both done
  if (ovEl) ovEl.style.display = 'none'; ovEl = makeOverlay(i); if (ovEl) { const fr = ovEl.querySelector('iframe'), cw = fr && fr.contentWindow; if (cw && cw.__setFrom && fr.src.includes('from=live')) cw.__setFrom(snapA); if (cw && cw.__ready && cw.__seek) cw.__seek(0); placeOv(ovEl); ovEl.style.display = 'flex' }   // its iframe is loaded already (paused); the loop drives it from 0, so the transition always plays whole
  labEl.textContent = `SHOT ${i + 1} of ${STEPS.length} · ${st.shot ? '' : st.kind === 'title' ? 'title · ' : 'on camera · '}${st.lines[0].sec.split(' · ')[0]}   ← →  r restart   (id ${sid || '-'})`
  playing = true; start = performance.now()
  // get the next steps ready while this one plays
  for (let k = 1; k <= 3; k++) { const n = sidOf(STEPS[(i + k) % STEPS.length]); if (n) { buildShot(n); break } } makeOverlay((i + 1) % STEPS.length); makeOverlay((i + 2) % STEPS.length) }
if (SCRIPT) { built.set(id, Promise.resolve({ s2: shot, p2: post }))
  capEl = document.createElement('div'); capEl.style.cssText = `position:fixed;transform:translate(-50%,-50%);z-index:10;text-align:center;white-space:nowrap;font:500 24px/1.2 ${F};color:#fafafa;text-shadow:0.05em 0.08em 0 rgba(0,0,0,0.55),0 0.1em 0.6em rgba(0,0,0,0.75)`
  capName = document.createElement('span'); capName.style.cssText = 'color:#54d483;font-weight:700;margin-right:.4em;text-shadow:0 0 0.35em rgba(84,212,131,0.85),0 0 0.9em rgba(84,212,131,0.55),0.05em 0.08em 0 rgba(0,0,0,0.55)'
  capText = document.createElement('span'); capEl.append(capName, capText); document.body.appendChild(capEl)
  labEl = document.createElement('div'); labEl.style.cssText = `position:fixed;left:16px;top:16px;z-index:10;background:#fafafa;color:#0c0c0c;font:700 16px ${F};padding:6px 12px`; document.body.appendChild(labEl)
  trEl = document.createElement('div'); trEl.style.cssText = `position:fixed;left:16px;top:52px;z-index:10;font:700 15px ${F};padding:5px 12px;border:2px solid #fafafa`; document.body.appendChild(trEl)
  addEventListener('keydown', (e) => { if (e.key === 'r' || e.key === 'R') { e.preventDefault(); snapReq = true; setTimeout(() => goStep(0), 60); return }   // r: back to the very beginning
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); snapReq = true; setTimeout(() => goStep(stepI + d), 60) })
  const sh = document.createElement('div'); sh.textContent = 'press any key or click for sound'; sh.style.cssText = `position:fixed;right:16px;top:16px;z-index:10;background:#54d483;color:#0c0c0c;font:700 15px ${F};padding:6px 12px`; document.body.appendChild(sh)
  SFX.armAudio(() => sh.remove())
  await goStep(stepI) }
let switching = false, stepE = 0
// what each cut is meant to be: how step i comes in, and how it goes out
const trIn = (i) => { const st = STEPS[i], pv = STEPS[(i - 1 + STEPS.length) % STEPS.length]; if (!st.kind.startsWith('cam:')) return isCam(i - 1) ? 'cut in (from camera)' : `${WIPES[i % WIPES.length]} wipe, both moving`
  const first = STEPS.findIndex((x) => x.kind === st.kind) === i; if (pv.kind === st.kind && !first) return 'none · same person, carries on'; return pv.kind.startsWith('cam:') && pv.lines[0].who !== st.lines[0].who ? (first ? 'side wipe + intro' : 'side wipe') : first ? 'reveal + intro' : 'reveal' }
const trOut = (i) => isCam(i) || isCam(i + 1) ? 'none (next one transitions in)' : `${WIPES[(i + 1) % WIPES.length]} wipe`
const showTr = (e) => { if (!trEl) return; const inW = isCam(stepI) ? 1.9 : CUT, outA = stepDur - 0.45, live = e < inW && !trIn(stepI).startsWith('none') ? `IN · ${trIn(stepI)}` : !isCam(stepI) && !isCam(stepI + 1) && false ? '' : ''
  trEl.style.background = live ? '#54d483' : '#0c0c0c'; trEl.style.color = live ? '#0c0c0c' : '#fafafa'
  trEl.textContent = live ? `▶ TRANSITION ${live}` : `in: ${trIn(stepI)}  ·  out: ${trOut(stepI)}  ·  next cut in ${Math.max(0, stepDur - e).toFixed(1)}s` }
function isCam(k) { const x = STEPS[(k + STEPS.length) % STEPS.length]; return !!x && x.kind.startsWith('cam:') }
const stepTr = (e) => { if (isCam(stepI)) return null; const out = isCam(stepI + 1) ? 0 : seg2(e, stepDur - 0.45, stepDur), inn = 1 - seg2(e, 0, 0.3), b = Math.max(Math.sin(Math.PI * Math.min(1, out * 1.6)), inn)
  if (out > 0) return { bloomUp: 1.6 * Math.pow(b, 3), grainUp: 0.3 * b * b, expo: 0.6 * b }
  if (inn > 0) return { bloomUp: 1.6 * Math.pow(b, 3), grainUp: 0.3 * b * b, expo: 0.6 * b }
  return null }
const seg2 = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
// overlays sit exactly on the 16:9 picture, from the frame they appear
function placeOv(el) { const R = renderer.domElement.getBoundingClientRect(); Object.assign(el.style, { inset: 'auto', left: `${R.left}px`, top: `${R.top}px`, width: `${R.width}px`, height: `${R.height}px` }) }
const caption = (e) => { const R = renderer.domElement.getBoundingClientRect(); capEl.style.top = `${R.top + R.height * 955 / 1080}px`; capEl.style.left = `${R.left + R.width / 2}px`; capEl.style.fontSize = `${R.width * 36 / 1920}px`; if (ovEl) Object.assign(ovEl.style, { inset: 'auto', left: `${R.left}px`, top: `${R.top}px`, width: `${R.width}px`, height: `${R.height}px` })
  const cur = CH.find((c) => e < c.t1) || CH[CH.length - 1]; if (!cur) { capName.style.display = 'none'; capText.textContent = ''; return }
  SFX.duck(cur.who !== 'Title'); if (cur.who === 'Title') { capName.style.display = 'none'; capText.textContent = cur.c } else { capName.style.display = ''; capName.textContent = SPK[cur.who] || cur.who; capText.textContent = cur.c } }
const loop = async () => { if (playing) { const e = (performance.now() - start) / 1000
    if (SCRIPT) { stepE = e; caption(e); showTr(e); cutLayer(); if (!riserFired && !isCam(stepI) && !isCam(stepI + 1) && e > stepDur - 0.8) { riserFired = true; SFX.riser(0.8) } if (isCam(stepI + 1) && e > stepDur - 0.12) snapReq = true; { const fr = ovEl && ovEl.querySelector('iframe'), cw = fr && fr.contentWindow; if (cw && cw.__ready && cw.__seek) try { cw.__seek(Math.min(e, cw.__dur)) } catch (err) { console.warn('overlay', err) } } if (ovEl && !isCam(stepI) && e > stepDur - 0.5 && ovEl.style.display !== 'none') ovEl.style.display = 'none'; if (e >= stepDur && !switching) { switching = true; { const se = (performance.now() - shotT0) / 1000 * curRate; snapReq = true; await frame(curPart ? atPart(curPart, se) : shot.runsOn ? se : Math.min(se, shot.dur - 1e-3)) }   // the exact last frame, captured, so the next transition starts from what was on screen
      await goStep(stepI + 1); switching = false } else { if (warmQ.length && cutT0 < 0 && !shot.prepare) { const w = warmQ.shift(); if (w.s !== shot) { const keep = [shot, post, id]; shot = w.s; post = w.p; id = w.id; capTo = 'W'; const pt = PART[w.id] ? segsOf(Object.values(PART[w.id])[0])[0][0] : 0; await frame(pt + 0.5); capTo = 'B'; [shot, post, id] = keep } } if (cutPrev) { const keep = [shot, post, id], pe = (performance.now() - cutPrev.t0) / 1000 * (cutPrev.rate || 1); shot = cutPrev.s; post = cutPrev.p; id = cutPrev.id; capTo = 'A'; await frame(cutPrev.part ? runPart(cutPrev.part, pe, shot.dur) : shot.runsOn ? pe : Math.min(pe, shot.dur - 1e-3)); capTo = 'B'; [shot, post, id] = keep } const se = (performance.now() - shotT0) / 1000 * curRate; await frame(curPart ? atPart(curPart, se) : shot.runsOn ? se : Math.min(se, shot.dur - 1e-3)) } requestAnimationFrame(loop); return }
    if (reel && e >= shot.dur) { const n = reel[(reel.indexOf(id) + 1) % reel.length]; location.search = `?shot=${n}&reel=${reel.join(',')}`; return }
    await frame(reel ? Math.min(e, shot.dur - 1e-3) : e % shot.dur) } requestAnimationFrame(loop) }
loop()
// space: replay; 1-9/0: shots
addEventListener('keydown', (e) => { if (e.key === ' ') { playing = true; start = performance.now() } })
if (shot.ready) await shot.ready
window.__ready = true
