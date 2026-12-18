// Expo shots in Three.js (WebGPURenderer; falls back to WebGL2 if WebGPU is off). Renders at exactly 1920x1080.
//   ?shot=02          pick a shot (see SHOTS)       ?t=1.5   hold one moment      ?play=0  don't auto-play
//   window.__seek(t)  render exactly time t (used by capture.mjs); window.__shots lists the ids
import * as THREE from 'three/webgpu'
import { glyphAtlas } from './look.js'
import { Shot } from './shot.js'
import { CtosShot } from './ctos.js'
import { FlatShot } from './flat.js'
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
import { makePost } from './post.js'

export const SHOTS = {
  '01': { kind: 'ck', ck: 'forget', shape: 'terminal', tile: 'stack', thumb: 'links', tags: [['session', 'new'], ['goal', '3 days ago'], ['limit', 'yesterday'], ['harness', 'codex'], ['prompt', 'continue', true]] },
  '01b': { shape: 'orbit', tile: 'links', thumb: 'gate', yaw: 0.9, swing: 0.6, tags: [['question', 'same'], ['refused', 'before'], ['details', 'added', true], ['context', 'who · why'], ['model', 'can help']] },
  '02': { kind: 'ck', ck: 'capture', shape: 'stack', tile: 'links', thumb: 'network', tags: [['capture', 'claude code · codex · hermes'], ['supply', '≤ 4,500 chars', true], ['index', 'minilm + fts5'], ['normalize', 'sqlite'], ['retrieve', 'by meaning']] },
  '03': { kind: 'ck', ck: 'restore', shape: 'links', tile: 'stack', thumb: 'lock', yaw: 0.9, swing: 0.6, tags: [['context', '2 sources'], ['ids', 'kept'], ['goal', 'earlier session'], ['prompt', 'unchanged'], ['correction', 'counts', true]] },
  '04': { shape: 'gate', tile: 'orbit', thumb: 'lock', tags: [['gate', 'enforce', true], ['ask', '422'], ['scope', 'checked'], ['block', '403'], ['allow', 'forwarded']] },
  '05': { shape: 'cubes', tile: 'stack', thumb: 'model', yaw: 0.7, swing: 0.6, tags: [['local', 'no gpu', true], ['cpu', 'only'], ['gliner 2.5', '303.9 mb'], ['sqlite', 'yours'], ['minilm', '23.7 mb']] },
  '06': { shape: 'bars', tile: 'gate', thumb: 'split', yaw: -0.4, tags: [['with context', 'answered', true], ['idea', 'not test results'], ['alone', 'refused'], ['explain a crash', 'answered'], ['harmful', 'still blocked']] },
  '07': { shape: 'split', tile: 'links', thumb: 'bars', yaw: 0.5, swing: 0.6, tags: [['report', 'confirmed', true], ['noise', 'none'], ['priority', 'most serious first'], ['retest', 'done'], ['fix', 'steps']] },
  '08': { shape: 'network', tile: 'orbit', thumb: 'gyro', yaw: -0.45, tags: [['matt', 'open source'], ['sales team', 'none'], ['mandeep', 'reverse engineering'], ['venture-backed', 'welcome'], ['team', 'direct', true]] },
  '09': { shape: 'lock', tile: 'gate', thumb: 'lens', tags: [['public', 'the lesson'], ['risky details', 'private'], ['team', 'everything', true], ['method', 'held back'], ['company', 'held back']] },
  'res': { kind: 'ck', ck: 'research' },
  'pap': { kind: 'ck', ck: 'papers' },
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
const id = q.get('shot') || (q.get('reel') ? q.get('reel').split(',')[0] : '02')
const renderer = new THREE.WebGPURenderer({ antialias: true })
renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false)
document.body.appendChild(renderer.domElement)
await renderer.init()
await Promise.all([document.fonts.load('400 30px "OpenTUI Mono"'), document.fonts.load('700 30px "OpenTUI Mono"')])
const shot = SHOTS[id].kind === 'decompile' ? new DecompileShot() : SHOTS[id].kind === 'ck' ? new CkShot(SHOTS[id].ck) : SHOTS[id].kind === 'act1' ? new Act1Shot() : SHOTS[id].kind === 'shapes' ? new ShapesShot() : SHOTS[id].kind === 'news' ? new NewsShot() : SHOTS[id].kind === 'platforms' ? new PlatformsShot() : SHOTS[id].kind === 'rings' ? new RingsShot() : SHOTS[id].kind === 'records' ? new RecordsShot() : SHOTS[id].kind === 'orbit' ? new OrbitShot() : SHOTS[id].kind === 'rects' ? new RectShot() : SHOTS[id].kind === 'flat' ? new FlatShot() : SHOTS[id].kind === 'ctos' ? new CtosShot(glyphAtlas(), SHOTS[id]) : new Shot(glyphAtlas(), SHOTS[id])
const post = makePost(renderer, shot.scene, shot.camera)
document.title = `expo ${id} · ${renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2'}`

async function frame(t) {
  // posterize time: the scene animates on held frames (12 fps); grain, tears and the leak still move every frame
  const fps = SHOTS[id].kind === 'scan' || SHOTS[id].kind === 'ctos' || ['flat', 'rects', 'orbit', 'records', 'rings', 'platforms', 'news', 'shapes', 'act1'].includes(SHOTS[id].kind) ? 30 : POSTER, tp = Math.floor(t * fps) / fps,   // the demonstration runs fluid (no posterize)
   fx = (shot.prepare && await shot.prepare(tp), shot.preRender && shot.preRender(tp, renderer), shot.update(tp)), u = post.u
  u.time.value = t; u.flare.value = fx.flare; u.focus.value = fx.focus; u.range.value = fx.range; u.bokeh.value = fx.bokeh
  const flat = ['flat', 'decompile', 'rects', 'orbit', 'records', 'rings', 'platforms', 'news', 'shapes', 'act1', 'ck'].includes(SHOTS[id].kind); u.leakAmt.value = flat ? 0 : 1; u.bloomAmt.value = ['act1', 'ck'].includes(SHOTS[id].kind) ? 0 : SHOTS[id].kind === 'shapes' ? 0.04 : flat ? 0.1 : 0.3
  u.frame.value = Math.floor(t * 30); u.trType.value = fx.trType || 0; u.trP.value = fx.trP || 0; u.trSide.value = fx.trSide || 0; if (post.u.trDir) post.u.trDir.value = fx.trDir || 0; post.u.oled.value = fx.oled ?? 1; post.u.crt.value = fx.crt ?? 0.6;   // the screen look on every shot (Kinahan: the subpixel mask over the whole comp); a shot can turn it off if (fx.bloomUp !== undefined) u.bloomAmt.value = fx.bloomUp; u.expo.value = fx.expo; u.block.value = Math.floor(fx.block * 12) / 12;
  // spherize: a light bulge all the time; on a cut its size, strength and centre jump to new values every frame, then settle
  const fr = Math.floor(t * 30), h = (a) => { const n = Math.sin(fr * 12.9898 + a * 78.233) * 43758.5453; return n - Math.floor(n) }, hit = Math.max(0, 1 - fx.cutAge / 0.3)
  u.sphAmt.value = 0.06 + hit * (0.08 + h(1) * 0.1); u.sphRad.value = 1.4 - hit * h(2) * 0.25
  u.prism.value = 0.012 + hit * (0.012 + h(5) * 0.016)
  u.sphX.value = hit * (h(3) - 0.5) * 0.12; u.sphY.value = hit * (h(4) - 0.5) * 0.08; u.tear.value = fx.tear; u.invert.value = fx.invert; u.grain.value = SHOTS[id].kind === 'shapes' ? 0.045 : flat ? 0.075 : fx.final ? 0.11 : 0.08 + 0.2 * Math.pow(t / shot.dur, 1.4); u.grain.value += fx.grainUp || 0
  post.pipeline.render()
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
const loop = async () => { if (playing) { const e = (performance.now() - start) / 1000
    if (reel && e >= shot.dur) { const n = reel[(reel.indexOf(id) + 1) % reel.length]; location.search = `?shot=${n}&reel=${reel.join(',')}`; return }
    await frame(reel ? Math.min(e, shot.dur - 1e-3) : e % shot.dur) } requestAnimationFrame(loop) }
loop()
// space: replay; 1-9/0: shots
addEventListener('keydown', (e) => { if (e.key === ' ') { playing = true; start = performance.now() } })
if (shot.ready) await shot.ready
window.__ready = true
