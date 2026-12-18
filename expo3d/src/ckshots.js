// The CheatingKit explainer shots (01, 02, 03), put together the way act 1 (shot 18) is:
//  - one hero subject, big: the site's own dithered solids (gate, stack, links), layered in depth so they read as volume
//  - real context assets held in 3D around it: the site's own captures (models, frontier) as footage panels
//  - ctOS type fixed on screen (label boxes typing, box tags tracked to the 3D, kinetic word boxes, data letterforms);
//    the camera moves the 3D behind the type, never the type
//  - a ground grid that fades out long before its edge, so it never ends in frame
//  - act 1's stretch-line cuts between sections
//   01 forget   - a new session has no goal, no corrections; "continue" is refused
//   02 capture  - your local history (Claude Code, Codex, Hermes) indexed on your machine, found by meaning, 4,500 chars max
//   03 restore  - the answer is the context it lost: two sources with ids, the prompt unchanged; with context it answers
// Assets: footage/site captures encoded to public/site/*.mp4 (all-intra). Copy follows the product docs; session text is
// illustrative.
import * as THREE from 'three/webgpu'
import { Act1Shot } from './act1.js'
import { texture as tTex, uv as tUv, vec2 as tV2, vec3 as tV3, float as tF, floor as tFloor, fract as tFract, step as tStep, mix as tMix } from 'three/tsl'
import { hash, clamp01 } from './look.js'

const GREEN = '#54d483', PAPER = '#fafafa', INK = '#0c0c0c', MUTED = '#8c8c8c', F = '"Helvetica Neue", Helvetica, Arial, sans-serif', W = 1920, H = 1080
const seg = (t, a, b) => clamp01((t - a) / (b - a)), ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }, lerp = (a, b, u) => a + (b - a) * u
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
const CLIPS = { models: [2688, 1094, 11.6], frontier: [1616, 1544, 12.5], solid_gate: [1080, 1080, 8], solid_stack: [1080, 1080, 8], solid_links: [1080, 1080, 8] }

const SHOT = {
  forget: { dur: 10.5, hero: 'solid_gate', SEC: [['gate', 0], ['lost', 3.6], ['refused', 7.0]], panels: [['models', 'CHEATINGKIT · PROMPT ALONE', -1250, 120, -500, 0.32, 0.6]],
    CAP: { gate: 'Three days ago you told the agent what you were building.', lost: 'New session. The goal and your corrections are gone.', refused: 'So "continue" gets refused.' } },
  capture: { dur: 11, hero: 'solid_stack', SEC: [['history', 0], ['indexed', 3.8], ['meaning', 7.4]], panels: [['frontier', 'CHEATINGKIT · CONTEXT PIPELINE', 1250, 140, -500, -0.32, 0.5]],
    CAP: { history: 'CheatingKit reads your own local history.', indexed: 'It indexes it on your machine, and SubQ Savant reads the whole history at once.', meaning: 'Then it finds what matters by meaning: 4,500 characters at most.' } },
  // the papers as Kinahan P01 does the headlines (listeningkit-templates, branch kinahan-true-crime, PRECOMPS.md P01):
  // real pages, match cuts on the key title words with a highlight bar, a new camera on every shot, drifting, 2-frame word
  // cuts between long drifting shots, rack focus on the word close-ups, an exposure flash on every cut, motion at 12 fps
  papers: { dur: 27.7, hero: null, panels: [], SEC: [['paperCuts', 0]], CAP: { paperCuts: '' } },
  // the research: the four papers on the CheatingKit site, as their real arXiv pages held in 3D, then the close
  research: { dur: 14, hero: null, panels: [], SEC: [['xstest', 0], ['posix', 2.8], ['overref', 5.6], ['retrieval', 8.4], ['close', 11.2]],
    CAP: { xstest: 'XSTest: models turn down safe prompts that only look unsafe.', posix: 'POSIX: the wording and format of a prompt change what the model gives back.',
      overref: 'Beyond Over-Refusal: what you said earlier changes whether a safe request is refused.', retrieval: 'Contextual retrieval: following what you meant across the conversation.', close: '' } },
  restore: { dur: 9.5, hero: 'solid_links', SEC: [['answeris', 0], ['stack', 3.0], ['replied', 6.4]], panels: [['frontier', 'CHEATINGKIT · WHAT WE ADD', 1250, 160, -500, -0.32, 0.4], ['models', 'CHEATINGKIT · PROMPT + CONTEXT', -1250, 120, -500, 0.32, 0.4]],
    CAP: { answeris: 'The answer is the context it lost.', stack: 'The earlier goal and your corrections, with their message ids. Your words unchanged.', replied: 'With the context back, the model can help.' } },
}

export class CkShot extends Act1Shot {
  constructor(kind) { super(); const c = SHOT[kind]; this.kind = kind; this.cfg = c; this.dur = c.dur; this.SEC = c.SEC; this.CAP = c.CAP; this.brand = 'cheatingKit'; this.brandSub = 'ck'
    this.ck = new THREE.Group(); this.scene.add(this.ck); this.cvid = {}
    const names = [c.hero, ...new Set(c.panels.map((p) => p[0]))].filter(Boolean)
    this.ready = Promise.all([this.ready, ...names.map((n) => new Promise((res) => { const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = `/site/${n}.mp4`; v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', res, { once: true }); this.cvid[n] = v; v.load() }))])
    this.ground(); if (c.hero) this.buildHero(c.hero); this.sitePanels = c.panels.map((p) => this.buildSite(...p)); if (kind === 'research') this.buildPapers(); if (kind === 'papers') this.buildPaperCuts() }
  // every clip loops from the start of the shot; seek exactly to this frame
  async prepare(t) { await Promise.all(Object.entries(this.cvid).map(([n, v]) => { const d = CLIPS[n][2], lt = (t % (d - 0.1)); if (!v.duration || Math.abs(v.currentTime - lt) < 0.005) return null
    return new Promise((res) => { v.addEventListener('seeked', res, { once: true }); v.currentTime = lt; setTimeout(res, 500) }) })) }
  drawSec(sec, t) { this.ck.visible = true; if (this.hero) this.updHero(t); this.sitePanels.forEach((p) => this.drawSite(p, t)); super.drawSec(sec, t) }

  // the ground: one huge plane with a grid and dots, faded radially to nothing well before its edge
  ground() { const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d')
    for (let k = 0; k <= 2048; k += 32) { const major = k % 256 === 0; g.fillStyle = `rgba(250,250,250,${major ? 0.35 : 0.13})`; g.fillRect(k, 0, major ? 2 : 1, 2048); g.fillRect(0, k, 2048, major ? 2 : 1) }
    g.globalCompositeOperation = 'destination-in'; const rg = g.createRadialGradient(1024, 1024, 0, 1024, 1024, 1024); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.35, 'rgba(0,0,0,0.9)'); rg.addColorStop(0.8, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 2048, 2048)
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16
    const m = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, -560, -800); this.ck.add(m) }
  // the hero: the solid's clip on three stacked planes (front sharp, two echoes behind) so the dither has depth; additive
  buildHero(n) { this.heroCv = document.createElement('canvas'); this.heroCv.width = this.heroCv.height = 900; const tx = new THREE.CanvasTexture(this.heroCv); tx.colorSpace = THREE.SRGBColorSpace; this.heroTx = tx
    this.hero = new THREE.Group(); [[0, 1], [-90, 0.4], [-190, 0.16]].forEach(([z, op]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.z = z; this.hero.add(m) })
    this.hero.position.set(0, 120, -700); this.ck.add(this.hero) }
  updHero(t) { const v = this.cvid[this.cfg.hero], g = this.heroCv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 900, 900); if (v && v.readyState >= 2) g.drawImage(v, 0, 0, 900, 900); this.heroTx.needsUpdate = true }
  // a site capture as a footage panel held in 3D: white header bar, the capture in its own colours, frame
  buildSite(clip, header, x, y, z, ry, t0) { const [cw, ch] = CLIPS[clip], w = 1100, h = w * ch / cw + 54, cv = document.createElement('canvas'); cv.width = 1100; cv.height = Math.round(h)
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
    m.position.set(x, y, z); m.rotation.y = ry; this.ck.add(m); return { m, cv, tx, clip, header, t0, w, h } }
  drawSite(p, t) { const g = p.cv.getContext('2d'), v = this.cvid[p.clip], u = seg(t, p.t0, p.t0 + 0.6); g.clearRect(0, 0, p.cv.width, p.cv.height); p.m.scale.setScalar(Math.max(0.001, back(seg(t, p.t0, p.t0 + 0.35), 1.6))); p.m.visible = t >= p.t0
    if (t < p.t0) return; const vh = Math.round((p.cv.height - 54) * Math.min(1, u * 1.5)); g.fillStyle = '#0c0c0c'; g.fillRect(0, 54, 1100, vh); if (v && v.readyState >= 2) { g.drawImage(v, 0, 54, 1100, p.cv.height - 54); g.clearRect(0, 54 + vh, 1100, p.cv.height) }
    g.fillStyle = PAPER; g.fillRect(0, 0, 1100 * Math.min(1, u * 2), 54); g.fillStyle = INK; g.font = `700 28px ${F}`; g.textBaseline = 'middle'; g.fillText(p.header.slice(0, Math.floor(seg(u, 0.2, 0.8) * p.header.length)), 16, 28)
    g.strokeStyle = PAPER; g.lineWidth = 3; g.strokeRect(1.5, 54, 1097, vh - 1.5); p.tx.needsUpdate = true }

  // ---- helpers
  sp(v) { const q = v.clone().project(this.camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z < 1 && q.z > -1] }
  heroPt(x, y) { this.hero.updateMatrixWorld(); return this.hero.localToWorld(new THREE.Vector3(x, y, 0)) }
  panelPt(i, fx, fy) { const p = this.sitePanels[i]; p.m.updateMatrixWorld(); return p.m.localToWorld(new THREE.Vector3(fx * p.w / 2, fy * p.h / 2, 0)) }
  // a tag on a 3D point, with a short leader so it reads as tracked
  tag3(v, label, u, hot, dx = 0, dy = 0) { const [x, y, ok] = this.sp(v); if (!ok) return; const g = this.g; if (u > 0) { g.fillStyle = hot ? GREEN : PAPER; g.fillRect(x - 4, y - 4, 8, 8) } this.boxTag(x + dx, y + dy, label, u, hot) }
  // the slow orbit around the hero; type never moves with it
  orbit(a, r = 2300, ang0 = -0.25, sp = 0.06, y = 260) { const ang = ang0 + a * sp; this.setCam(40, [Math.sin(ang) * r, y, -700 + Math.cos(ang) * r], [0, 80, -700], 1000, Math.sin(a * 0.3) * 0.012) }
  dotted(str, x, y, px, a, alpha = 0.5) { const g = this.g; g.save(); g.font = `700 ${px}px ${F}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.setLineDash([3, 9]); g.lineDashOffset = -a * 30; g.strokeStyle = `rgba(250,250,250,${alpha * ex(seg(a, 0, 0.4))})`; g.lineWidth = 2; g.strokeText(str, x, y); g.restore() }
  rows(list, x, y, px, t0, t) { list.forEach(([s, hot], k) => { const ts = t0 + k * 0.3; if (t < ts) return; const yy = y + k * px * 1.5; if (hot) { const u = ex(seg(t, ts, ts + 0.25)), g = this.g, w = this.tw(s, px, 700) + px * 0.6; g.fillStyle = GREEN; g.fillRect(x, yy - px * 0.62, w * u, px * 1.25); if (u > 0.6) this.text(s, x + px * 0.3, yy, px, INK, 700) } else this.labelBox(s, x, yy, px, ts, t, 'left', 700, 34) }) }
  stripes(x, y, w, n, a, red) { const g = this.g; for (let k = 0; k < n; k++) { const on = ex(seg(a, k * 0.04, k * 0.04 + 0.3)); if (on <= 0) continue; const len = w * (0.5 + 0.5 * hash(k, 9)) * on, yy = y + k * 24, gone = red * n > k; g.fillStyle = gone ? '#1a1a1a' : PAPER; g.fillRect(x, yy, len, 12); if (gone) { g.strokeStyle = 'rgba(250,250,250,0.25)'; g.lineWidth = 1; g.strokeRect(x + 0.5, yy + 0.5, len - 1, 11) } } }
  bigNum(str, label, x, y, px, a, col = PAPER) { if (a <= 0) return; const g = this.g; g.font = `700 ${px}px ${F}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(str.slice(0, Math.ceil(seg(a, 0, 0.4) * str.length)), x, y)
    g.fillStyle = PAPER; g.fillRect(x, y + px * 0.1, this.tw(str, px, 700) * ex(seg(a, 0.2, 0.7)), 2); if (a > 0.4) this.text(label, x + 4, y + px * 0.1 + 26, Math.max(18, px * 0.14), MUTED, 600) }
  bars(head, list, R, y, a) { if (a <= 0) return; const g = this.g; g.font = `500 56px ${F}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = PAPER; g.fillText(head.slice(0, Math.ceil(seg(a, 0, 0.5) * head.length)), R, y)
    list.forEach((l, k) => { const t0 = 0.5 + k * 0.25; if (a < t0) return; g.font = `500 44px ${F}`; const w = g.measureText(l).width + 24, u = ex(seg(a, t0, t0 + 0.25)); g.fillStyle = GREEN; g.fillRect(R + 12 - w * u, y + 34 + k * 56, w * u, 50); if (u > 0.6) { g.fillStyle = INK; g.fillText(l, R, y + 60 + k * 56) } })
    g.fillStyle = GREEN; g.fillRect(R + 17, y + 34, 3, list.length * 56 * ex(seg(a, 0.5, 1.6))); g.textAlign = 'left' }

  // ================= 01 forget
  gate(t) { const a = t; this.orbit(a, 2500 - a * 90, -0.32)
    this.dotted('CONTINUE', 1700 - a * 220, 900, 260, a, 0.32)
    this.labelBox('session 14 · NEW', 110, 150, 46, 0.3, t, 'left', 700, 30)
    this.rows([['goal · not loaded', true], ['corrections · not loaded'], ['harness · codex / claude code']], 110, 250, 32, 0.9, t)
    this.tag3(this.heroPt(260, 360), 'MODEL · NO CONTEXT', seg(a, 1.6, 2.0), true, 10, -10)
    this.tag3(this.panelPt(0, -1, 1), 'PROMPT ALONE', seg(a, 0.9, 1.3), false) }
  lost(t) { const a = t - 3.6; this.orbit(a + 3.6, 2160 - a * 60, -0.32, 0.05)
    this.labelBox('what does it remember?', 110, 150, 40, 3.7, t, 'left', 700, 30)
    this.stripes(110, 220, 620, 16, a, ease(seg(a, 0.7, 2.2)))
    this.tag3(this.heroPt(-300, 200), 'GOAL · 3 DAYS AGO · GONE', seg(a, 0.8, 1.2), false, -40, 0); this.tag3(this.heroPt(320, -80), 'CORRECTIONS · GONE', seg(a, 1.2, 1.6), false)
    this.bigNum('0', 'messages of context carried over', 1380, 820, 300, a - 1.5, GREEN) }
  refused(t) { const a = t - 7.0; this.orbit(a + 7.0, 1900 - a * 120, -0.32, 0.05, 200)
    this.dataWord('REFUSED', 960, 380, 280, a + 0.2, t)
    this.tag3(this.panelPt(0, 0.1, -0.2), 'REFUSED · "continue"', seg(a, 0.6, 1.0), true)
    this.kinetic([['I'], ["can't"], ['help'], ['with'], ['that.', true]], 960, 760, 92, 7.0 + 0.7, 10.5, t) }

  // ================= 02 capture
  history(t) { const a = t; this.orbit(a, 2500 - a * 80, 0.3, -0.05)
    this.labelBox('claudeCode · codex · hermes', 110, 160, 52, 0.3, t, 'left', 700, 26); this.text('read from your own machine', 110, 230, 28, MUTED, 600)
    this.bars('your history', ['Claude Code', 'Codex', 'Hermes', 'your corrections'], 1790, 600, a - 1.2)
    this.tag3(this.heroPt(-380, 300), 'LOCAL · SQLITE', seg(a, 1.0, 1.4), true, -20, -10) }
  indexed(t) { const a = t - 3.8; this.orbit(a + 3.8, 2200 - a * 70, 0.3, -0.05)
    this.dataWord('INDEXED', 960, 300, 250, a + 0.2, t)
    this.tag3(this.heroPt(-420, 120), 'FTS5 · WORDS', seg(a, 0.6, 1.0), false, -40, 0); this.tag3(this.heroPt(400, -40), 'MiniLM · MEANING', seg(a, 0.9, 1.3), true)
    this.bigNum('23.7MB', 'MiniLM · embeddings', 110, 900, 130, a - 0.9); this.bigNum('303.9MB', 'GLiNER 2.5 · names and ids', 640, 900, 130, a - 1.3)
    this.labelBox('on your machine · no GPU', 1300, 860, 34, 3.8 + 1.7, t, 'left', 700, 30) }
  meaning(t) { const a = t - 7.4, g = this.g; this.orbit(a + 7.4, 2000 - a * 90, 0.3, -0.05)
    this.labelBox('> continue', 110, 160, 50, 7.5, t, 'left', 700, 20); this.text('looking back by meaning', 110, 226, 28, MUTED, 600)
    const M = [['goal: audit our own desktop app', 0.91], ['correction: the test build, not prod', 0.87], ['scope: our installer, our keys', 0.83], ['we own the code and the servers', 0.74]]
    M.forEach(([s, sc], k) => { const t0 = 0.4 + k * 0.22; if (a < t0) return; const y = 320 + k * 60, u = ex(seg(a, t0, t0 + 0.25)); g.fillStyle = k < 2 ? GREEN : 'rgba(250,250,250,0.92)'; g.fillRect(110, y - 24, 700 * u, 48); if (u > 0.6) { this.text(s, 126, y, 26, INK, 600); this.text(sc.toFixed(2), 830, y, 26, k < 2 ? GREEN : PAPER, 700) } })
    this.bigNum('4,500', 'characters, at most', 1270, 880, 190, a - 1.4)
    const used = Math.round(3912 * ease(seg(a, 1.6, 3.0))); if (a > 1.6) { g.fillStyle = 'rgba(250,250,250,0.15)'; g.fillRect(1270, 960, 520, 10); g.fillStyle = GREEN; g.fillRect(1270, 960, 520 * used / 4500, 10); this.text(`${used.toLocaleString('en-US')} used`, 1270, 996, 22, PAPER, 600) } }

  // ================= papers: match cuts on the key words
  buildPaperCuts() { this.ck.children[0].visible = false   // no ground grid: just the pages
    const P = [['xstest', 'Exaggerated', 'Safety'], ['posix', 'Prompt', 'Sensitivity'], ['overrefusal', 'Exaggerated', 'Refusals'], ['retrieval', 'Contextual', 'Retrieval']], K = 1500 / 1700
    this.pc = {}; this.ready = Promise.all([this.ready, fetch('/papers/words.json').then((r) => r.json()).then((WJ) => Promise.all(P.map(([id, w1, w2], k) => new Promise((res) => {
      const cv = document.createElement('canvas'); cv.width = 1700; cv.height = 790; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16
      // the page is an OLED screen (Kinahan EFFECTS.md): it shows in discrete screen pixels, each drawn as R / G / B bars (the
      // bar's colour full, the other two at 90/255) with a grey gap row, then lifted (input white 0.62). The grid is on the
      // page, so it takes the camera's cant and perspective and grows as the camera pushes in
      const mat = new THREE.MeshBasicNodeMaterial(), NP = tV2(640, 297), cxy = tUv().mul(NP), col = tTex(tx, tFloor(cxy).add(0.5).div(NP)).rgb, fr = tFract(cxy), lo = tF(90 / 255)
      const iR = tStep(fr.x, tF(1 / 3)), iB = tStep(tF(2 / 3), fr.x), iG = tF(1).sub(iR).sub(iB), bars = tV3(tMix(lo, tF(1), iR), tMix(lo, tF(1), iG), tMix(lo, tF(1), iB))
      const sub = tMix(bars, tV3(150 / 255, 150 / 255, 150 / 255), tStep(fr.y, tF(1 / 6))); mat.colorNode = col.mul(sub).div(0.62).clamp(0, 1)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500 * 790 / 1700), mat); m.position.set(k * 4000, 0, 0); this.ck.add(m)
      // word boxes in page canvas px (css px x 1.5, below the 70 px header) and their centres in plane units
      const box = (r) => [r[0] * 1.5, r[1] * 1.5 + 70, r[2] * 1.5, r[3] * 1.5], loc = (b) => new THREE.Vector3((b[0] + b[2] / 2 - 850) * K, (395 - (b[1] + b[3] / 2)) * K, 0)
      const J = WJ[id], b1 = box(J.words[w1]), b2 = box(J.words[w2]), bt = box(J.title)
      const img = new Image(); img.onload = () => res(); img.onerror = res; img.src = `/papers/${id}_crop.png`
      this.pc[id] = { m, cv, tx, img, b: [b1, b2], wl: [loc(b1), loc(b2)], ww: [b1[2] * K, b2[2] * K], tl: loc(bt), tw: Math.min(bt[2], 1500) * K, first: null } }))))])
    // four shots, one per paper: a canted angle pushing in from the title onto the highlighted words (Kinahan P04's canted push)
    // one paper per line of the script, each up for as long as its line takes to say (XSTest, POSIX, Beyond Over-Refusal, retrieval)
    const ids = ['xstest', 'posix', 'overrefusal', 'retrieval'], D = [6.5, 6.9, 6.5, 7.8], T0 = D.map((_, i) => D.slice(0, i).reduce((x, y) => x + y, 0))
    this.runsOn = true   // the push keeps creeping past the end rather than freezing
    this.shots = ids.map((id, i) => ({ id, fr: 'push', f0: Math.round(T0[i] * 30), n: Math.round(D[i] * 30), t0: T0[i], t1: T0[i] + D[i], roll: (i % 2 ? -1 : 1) * 0.14, yaw: (i % 2 ? 1 : -1) * 0.12, pitch: 0.06 }))
    Object.values(this.pc).forEach((p) => { p.first = this.shots.find((s) => s.id === Object.keys(this.pc).find((k) => this.pc[k] === p)).t0 }) }
  paperCuts(t) { const sh = this.shots.find((s) => t < s.t1) || this.shots[this.shots.length - 1], P = this.pc[sh.id]; if (!P) return
    // redraw the page: its header, the real page, and the green highlight multiplied under both key words, sweeping on
    const g = P.cv.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1700, 790); g.fillStyle = INK; g.font = `700 40px ${F}`; g.textBaseline = 'middle'; g.fillText('arXiv', 24, 37)
    if (P.img.complete && P.img.naturalWidth) g.drawImage(P.img, 0, 70, 1700, 720)
    const u = 1 - Math.pow(1 - seg(t, P.first, P.first + 0.22), 3); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = GREEN
    for (const b of P.b) g.fillRect(b[0] - 6, b[1] - 4, (b[2] + 12) * u, b[3] + 8); g.restore(); P.tx.needsUpdate = true
    // the camera: canted, pushing in on an ease from the title to the two words, no drift
    const K30 = 2 * Math.tan(15 * Math.PI / 180) * (W / H), u2 = 1 - Math.pow(1 - seg(t, sh.t0, sh.t1), 2.2)
    const mid = P.wl[0].clone().add(P.wl[1]).multiplyScalar(0.5), span = Math.abs(P.wl[1].x - P.wl[0].x) + (P.ww[0] + P.ww[1]) / 2
    const two = Math.abs(P.wl[1].y - P.wl[0].y) > 20 ? P.wl[0].clone() : mid, wSpan = Math.abs(P.wl[1].y - P.wl[0].y) > 20 ? P.ww[0] : span
    const d0 = P.tw / (0.9 * K30), tgt = P.tl.clone().lerp(two, 0.35 * u2).add(P.m.position), d = d0 * (1 - 0.2 * u2) * (1 - 0.025 * Math.max(0, t - sh.t1))   // a gentle push: 20% closer, a third of the way to the words
    const off = new THREE.Vector3(0, 0, d).applyEuler(new THREE.Euler(sh.pitch, sh.yaw, 0, 'YXZ')); this.setCam(30, [tgt.x + off.x, tgt.y + off.y, tgt.z + off.z], [tgt.x, tgt.y, tgt.z], d, sh.roll)
    this.focus = null
    this.cutT = sh.t0 }
  update(t) { const fx = super.update(t); if (this.kind === 'papers') { // Kinahan's film-pass ramp: peaks on the cut frame, +1.4 (1 - u)^2 over 0.33 s; a darker base on white pages
      const since = t - (this.cutT || 0), u = Math.min(1, since / 0.33); fx.expo = -0.3 + 1.4 * Math.pow(1 - u, 2); fx.bloomUp = 0.25; fx.oled = 0; fx.crt = 0.6 } return fx }   // the OLED grid lives on the page itself now

  // ================= research: the papers
  // each paper's real arXiv page (public/papers/<id>_crop.png) on a plane with a white header bar, the four set back in depth
  buildPapers() { const P = [['xstest', '2308.01263', 'XSTest'], ['posix', '2410.02185', 'POSIX'], ['overrefusal', '2510.08158', 'Beyond Over-Refusal'], ['retrieval', '2509.19700', 'Contextual Retrieval']]
    this.papers = P.map(([id, arx, name], k) => { const cv = document.createElement('canvas'); cv.width = 1700; cv.height = 790; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16
      const img = new Image(); this.ready = Promise.all([this.ready, new Promise((res) => { img.onload = () => { const g = cv.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1700, 70); g.fillStyle = INK; g.font = `700 40px ${F}`; g.textBaseline = 'middle'; g.fillText(`arXiv ${arx} · ${name}`, 24, 37)
        g.drawImage(img, 0, 70, 1700, 720); g.strokeStyle = PAPER; g.lineWidth = 6; g.strokeRect(3, 3, 1694, 784); tx.needsUpdate = true; res() }; img.onerror = res; img.src = `/papers/${id}_crop.png` })])
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500 * 790 / 1700), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
      m.position.set(k % 2 ? 420 : -420, 120, -k * 1700); m.rotation.y = k % 2 ? -0.32 : 0.32; this.ck.add(m); return { m, arx, name } }) }
  // the space around the subject, as act 1's globe fills it (act1.js world()): a faint dot grid, slow dashed rings round the
  // subject, a sparse hairline network drifting, and trackers with ids moving through, kept off the subject
  bgLayer(a, cx, cy, r) { const g = this.g
    g.fillStyle = '#1c1c1c'; for (let y = 20; y < H; y += 36) for (let x = 20; x < W; x += 36) g.fillRect(x, y, 2, 2)
    for (let k = 0; k < 3; k++) { g.save(); g.setLineDash([2, 10 + k * 6]); g.lineDashOffset = a * (12 + k * 7) * (k % 2 ? -1 : 1); g.strokeStyle = 'rgba(250,250,250,0.14)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r * (1.08 + k * 0.17), 0, 7); g.stroke(); g.restore() }
    const net = Array.from({ length: 18 }, (_, k) => [hash(k, 41) * W + Math.sin(a * 0.4 + k) * 40, hash(k, 42) * H + Math.cos(a * 0.33 + k * 2) * 30]).filter(([x, y]) => Math.hypot(x - cx, y - cy) > r * 1.05)
    g.strokeStyle = 'rgba(84,212,131,0.16)'; g.lineWidth = 1; for (let i = 0; i < net.length; i++) for (let j = i + 1; j < net.length; j++) { const d = Math.hypot(net[i][0] - net[j][0], net[i][1] - net[j][1]); if (d < 240) { g.beginPath(); g.moveTo(...net[i]); g.lineTo(...net[j]); g.stroke() } }
    net.forEach(([x, y], k) => { g.fillStyle = k % 4 ? 'rgba(250,250,250,0.5)' : GREEN; g.fillRect(x - 1.5, y - 1.5, 3, 3) })
    for (let k = 0; k < 6; k++) { const x = (hash(k, 61) * W + a * (20 + 30 * hash(k, 62))) % W, y = hash(k, 63) * H, s2 = 14 + 10 * hash(k, 64); if (Math.hypot(x - cx, y - cy) < r * 1.1) continue
      g.strokeStyle = 'rgba(250,250,250,0.45)'; g.lineWidth = 1; g.strokeRect(x - s2 / 2, y - s2 / 2, s2, s2); g.beginPath(); g.moveTo(x - s2, y); g.lineTo(x - s2 / 2, y); g.moveTo(x + s2 / 2, y); g.lineTo(x + s2, y); g.stroke()
      this.text(`TRK_${String(k * 13 + 7).padStart(3, '0')}`, x + s2, y - s2 / 2 - 6, 11, MUTED) } }
  // the camera on paper k: from the side it faces, drifting in; the finding as kinetic slab words; title and arXiv number typed
  // on a label; a tag tracked on the page; green brackets locked onto its abstract
  paperBeat(k, t, t0, words, measures) { const a = t - t0, g = this.g, P = this.papers[k], m = P.m, side = k % 2 ? 1 : -1
    this.papers.forEach((q, i) => { q.m.visible = i === k })   // only this paper in its beat; the camera would sit behind the nearer ones
    this.setCam(40, [m.position.x - side * 600 + a * 40 * side, 300 - a * 12, m.position.z + 3000 - a * 110], [m.position.x + 520, -160, m.position.z], 1000, side * 0.015)
    m.updateMatrixWorld(); const W2 = 750, H2 = 750 * 790 / 1700, pt = (fx, fy) => m.localToWorld(new THREE.Vector3(fx * W2, fy * H2, 0))
    { const [cx, cy] = this.sp(pt(0, 0)), [ex2] = this.sp(pt(1, 0)), [ex1] = this.sp(pt(-1, 0)); this.bgLayer(a + t0, cx, cy, Math.abs(ex2 - ex1) * 0.58) }
    // brackets on the abstract (its block sits in the page's middle band)
    const C = [pt(-0.97, 0.42), pt(0.97, 0.42), pt(-0.97, -0.3), pt(0.97, -0.3)].map((v) => this.sp(v)); if (C.every((c) => c[2]) && a > 0.5) { const u = ex(seg(a, 0.5, 0.9)), L = 40 * u; g.strokeStyle = GREEN; g.lineWidth = 3
      for (const [[x, y], sx, sy] of [[C[0], 1, 1], [C[1], -1, 1], [C[2], 1, -1], [C[3], -1, -1]]) { g.beginPath(); g.moveTo(x + sx * L, y); g.lineTo(x, y); g.lineTo(x, y + sy * L); g.stroke() }
      if (a > 0.9) { const [ax, ay] = C[1]; this.boxTag(ax, ay, 'ABSTRACT', seg(a, 0.9, 1.2), false) } }
    const [tx, ty, tv] = this.sp(pt(-1, 1)); if (tv) this.boxTag(tx, ty, measures, seg(a, 0.3, 0.7), true)
    this.labelBox(`${P.name} · arXiv ${P.arx}`, 110, 150, 36, t0 + 0.15, t, 'left', 700, 34)
    this.kinetic(words, 960, 880, 104, t0 + 0.4, t0 + 2.8, t) }
  xstest(t) { this.paperBeat(0, t, 0, [['safe'], ['prompts'], ['refused', true]], 'MEASURES · FALSE REFUSALS') }
  posix(t) { this.paperBeat(1, t, 2.8, [['wording'], ['changes'], ['answers', true]], 'MEASURES · PROMPT SENSITIVITY') }
  overref(t) { this.paperBeat(2, t, 5.6, [['earlier'], ['turns'], ['matter', true]], 'MEASURES · MULTI-TURN REFUSALS') }
  retrieval(t) { this.paperBeat(3, t, 8.4, [['meaning'], ['across'], ['turns', true]], 'STUDIES · CONTEXT ACROSS TURNS') }
  // the close: the camera pulls back along all four papers; CheatingKit in the slab type, the line on a label
  close(t) { const a = t - 11.2; this.papers.forEach((q) => { q.m.visible = true }); this.setCam(42, [0, 1500 - a * 60, 3200 - a * 120], [0, -500, -2600], 1000, 0)
    this.dotted('CHEATINGKIT', 120 - a * 60, 250, 220, a, 0.25)
    this.kinetic([['Cheating'], ['Kit', true]], 960, 380, 170, 11.2 + 0.2, 14.2, t)
    if (a > 0.9) this.labelBox('stop your subscriptions from saying no', 960, 540, 46, 11.2 + 0.9, t, 'center', 700, 30) }

  // ================= 03 restore
  // the white set (original trailer 0:58): THE ANSWER IS... then the chip on its leader line
  answeris(t) { const a = t, g = this.g; this.orbit(a, 2600, 0, 0.02); g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(12,12,12,0.05)'; for (let k = 0; k < 40; k++) g.fillRect(0, k * 28, W, 1)
    const s = 'THE ANSWER IS...', n = Math.floor(seg(a, 0.2, 0.9) * s.length); g.fillStyle = INK; g.fillRect(140, 400, 740 * ex(seg(a, 0.1, 0.4)), 92); g.font = `700 62px ${F}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = PAPER; g.fillText(s.slice(0, n), 168, 448)
    if (a > 1.1) { const u = ex(seg(a, 1.1, 1.5)); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(880, 448); g.lineTo(880 + 260 * u, 448 - 130 * u); g.stroke(); g.fillStyle = GREEN; g.fillRect(1140, 270, 620 * ex(seg(a, 1.4, 1.7)), 116)
      if (a > 1.6) { g.fillStyle = INK; g.font = `700 52px ${F}`; g.fillText('the context it lost'.slice(0, Math.floor(seg(a, 1.6, 2.2) * 19)), 1166, 330) } } }
  stack(t) { const a = t - 3.0, g = this.g; this.orbit(a + 3.0, 2300 - a * 80, 0.1, 0.05)
    this.labelBox('GOAL · audit our own desktop app', 110, 170, 40, 3.3, t, 'left', 700, 30); this.text('msg 01J8Q4 · session 11 · 3 days ago', 110, 216, 22, MUTED, 600)
    this.labelBox('CORRECTION · the test build, not prod', 110, 290, 40, 3.8, t, 'left', 700, 30); this.text('msg 01J9R2 · session 12 · 2 days ago', 110, 336, 22, MUTED, 600)
    const pu = ex(seg(a, 0.1, 0.4)); g.fillStyle = PAPER; g.fillRect(110, 420, 460 * pu, 84); if (pu > 0.6) this.text('> continue', 136, 463, 48, INK, 700); if (a > 0.5) this.boxTag(580, 420, 'PROMPT · UNCHANGED', seg(a, 0.5, 0.9), true)
    const u = ex(seg(a, 1.5, 2.1)); g.strokeStyle = GREEN; g.lineWidth = 3; g.beginPath(); g.moveTo(96, 140); g.lineTo(80, 140); g.lineTo(80, 140 + 370 * u); g.lineTo(96, 140 + 370 * u); g.stroke()
    if (a > 2.1) this.text('2 sources · ids kept · 1,840 chars', 110, 560, 28, GREEN, 700)
    this.tag3(this.heroPt(-350, 260), 'LINKED · SESSION 11', seg(a, 1.0, 1.4), false); this.tag3(this.heroPt(360, -60), 'LINKED · SESSION 12', seg(a, 1.4, 1.8), true)
    this.tag3(this.panelPt(0, 1, 1), 'WHO · WHY · WHAT IT PROTECTS', seg(a, 0.6, 1.0), false, -300, 0) }
  replied(t) { const a = t - 6.4; this.orbit(a + 6.4, 1900 - a * 120, -0.45, -0.08, 200)
    this.tag3(this.panelPt(1, -1, 1), 'PROMPT + CONTEXT · ANSWERED', seg(a, 0.3, 0.7), true)
    this.kinetic([['context,'], ['restored', true]], 960, 520, 120, 6.4 + 0.3, 9.5, t)
    if (a > 1.3) this.labelBox('the model can help', 960, 700, 40, 6.4 + 1.3, t, 'center', 700, 30) }
}
