// A small compositing engine with the After Effects / Effectcraft model the scene scripts were written for:
// compositions hold layers (top first), layers have in/out points, a start time, and keyframed transform properties.
// Nested comps draw as vectors through their transform (so a 4K desktop zoomed to 490% stays sharp), shape mattes are clips.
import { Look } from './three_stage.js'
export const FPS = 30

// ---- properties: a value, keyframes [t, v, interp], or an expression fn(t)
export class Prop {
  constructor(v) { this.v = v; this.keys = null; this.fn = null }
  setValue(v) { this.v = v; return this }
  get value() { return this.v }
  setValueAtTime(t, v) { (this.keys ||= []); const i = this.keys.findIndex((k) => Math.abs(k[0] - t) < 1e-6); if (i >= 0) this.keys[i][1] = v; else { this.keys.push([t, v, 'linear']); this.keys.sort((a, b) => a[0] - b[0]) } return this }
  get numKeys() { return this.keys ? this.keys.length : 0 }
  hold() { if (this.keys) this.keys.forEach((k) => (k[2] = 'hold')); return this }
  ease(i) { if (this.keys && this.keys[i]) this.keys[i][2] = 'ease'; return this }   // ease into and out of key i
  set expression(src) { this.fn = typeof src === 'function' ? src : compileExpr(src) }
  at(t) {
    if (this.fn) return this.fn(t)
    const K = this.keys; if (!K || !K.length) return this.v
    if (t <= K[0][0]) return K[0][1]; if (t >= K[K.length - 1][0]) return K[K.length - 1][1]
    let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++
    const a = K[i], b = K[i + 1]; if (a[2] === 'hold' || typeof a[1] === 'string' || typeof a[1] === 'boolean') return a[1]
    let u = (t - a[0]) / (b[0] - a[0]); if (a[2] === 'ease' || b[2] === 'ease') u = easeIO(u, a[2] === 'ease', b[2] === 'ease')
    return lerp(a[1], b[1], u)
  }
}
const easeIO = (u, out, inn) => { const p = 2.6, e1 = out ? 1 - Math.pow(1 - u, p) : u, e2 = inn ? Math.pow(u, p) : u; return out && inn ? (u < 0.5 ? Math.pow(2 * u, p) / 2 : 1 - Math.pow(2 - 2 * u, p) / 2) : out ? e1 : e2 }
const lerp = (a, b, u) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u)
// AE-style expression strings ("var s=104+1.6*time;[s,s]"): the last statement is the value
function compileExpr(src) { const s = src.trim().replace(/;\s*$/, ''), j = s.lastIndexOf(';'); return new Function('time', (j >= 0 ? s.slice(0, j + 1) : '') + 'return (' + (j >= 0 ? s.slice(j + 1) : s) + ')') }

// ---- assets: images, svgs and videos, loaded before a scene is built so sizes are known
const IMG = new Map(), VID = new Map()
export const assetURL = (rel) => '/@fs/C:/Users/0/Videos/launch/relate/claudeCode/' + rel
export function loadImage(rel) {
  if (IMG.has(rel)) return IMG.get(rel)
  const im = new Image(); im.decoding = 'async'; const p = new Promise((ok, no) => { im.onload = () => ok(im); im.onerror = () => no(new Error('missing ' + rel)) }); im.src = assetURL(rel)
  const a = { kind: 'image', rel, el: im, ready: p, width: 0, height: 0 }; p.then(() => { a.width = im.naturalWidth || 300; a.height = im.naturalHeight || 150 }); IMG.set(rel, a); return a
}
export async function preload(rels) { await Promise.all(rels.map((r) => loadImage(r).ready)) }
export function image(rel) { const a = IMG.get(rel); if (!a || !a.width) throw new Error('image not preloaded: ' + rel); return a }
// a video source: `url` is what plays (the proxy while editing), width/height the real camera size used for layout
export function video(rel, url, w, h) { const k = rel; if (!VID.has(k)) VID.set(k, { kind: 'video', rel, url: url || assetURL(rel), width: w, height: h }); return VID.get(k) }

// ---- layers and comps
let UID = 0
export class Layer {
  constructor(comp, kind, name) {
    this.id = ++UID; this.comp = comp; this.kind = kind; this.name = name || kind; this.enabled = true
    this.inPoint = 0; this.outPoint = comp.duration; this.startTime = 0
    this.position = new Prop([0, 0]); this.anchor = new Prop([0, 0]); this.scale = new Prop([100, 100]); this.rotation = new Prop(0); this.opacity = new Prop(100)
    this.parent = null; this.blend = 'source-over'; this.blur = 0; this.exposure = 0; this.matte = null; this.isMatte = false; this.adjustment = false; this.audio = false
  }
  span(a, b) { this.opacity.setValueAtTime(0, a <= 0 ? 100 : 0); if (a > 0) this.opacity.setValueAtTime(a, 100); if (b) this.opacity.setValueAtTime(b, 0); this.opacity.hold(); return this }
  setTrackMatte(m) { this.matte = m; m.isMatte = true; m.enabled = false; return this }
  moveBefore(o) { const L = this.comp.layers; L.splice(L.indexOf(this), 1); L.splice(L.indexOf(o), 0, this); return this }
  moveAfter(o) { const L = this.comp.layers; L.splice(L.indexOf(this), 1); L.splice(L.indexOf(o) + 1, 0, this); return this }
  moveToEnd() { const L = this.comp.layers; L.splice(L.indexOf(this), 1); L.push(this); return this }
  moveToBeginning() { const L = this.comp.layers; L.splice(L.indexOf(this), 1); L.unshift(this); return this }
  remove() { const L = this.comp.layers; L.splice(L.indexOf(this), 1) }
}
export class Comp {
  constructor(name, w, h, dur, bg) { this.name = name; this.width = w; this.height = h; this.duration = dur; this.bg = bg || null; this.layers = []; this.markers = [] }
  add(kind, name, init) { const L = new Layer(this, kind, name); Object.assign(L, init || {}); this.layers.unshift(L); return L }
  // a source (comp, image or video) as a layer, anchored at its centre like AE
  addSource(src, name) { const L = this.add(src instanceof Comp ? 'comp' : src.kind, name || src.name || src.rel?.split('/').pop(), { src }); L.anchor.setValue([src.width / 2, src.height / 2]); L.position.setValue([this.width / 2, this.height / 2]); if (src instanceof Comp) L.outPoint = Math.min(this.duration, src.duration); return L }
  layer(n) { return typeof n === 'number' ? this.layers[n - 1] : this.layers.find((l) => l.name === n) }
}

// ---- drawing
const css = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`
// every rectangle is a rounded one (a 0.01 px corner looks square): Chrome drops plain square rect paths drawn under a
// deep zoom inside a clipped nested comp (the invite's highlights and link underline vanished), rounded ones always draw
function rrect(ctx, w, h, r) { r = Math.max(0.01, Math.min(r || 0, w / 2, h / 2)); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r) }
function shapePath(ctx, L, t) {
  const s = L.shape
  if (s.type === 'rect') { const sz = s.size.at(t); rrect(ctx, sz[0], sz[1], s.round.at(t)) }
  else if (s.type === 'ellipse') { const sz = s.size.at(t); ctx.beginPath(); ctx.ellipse(0, 0, sz[0] / 2, sz[1] / 2, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (s.trim ?? 1)) }   // trim: part of the circle (a spinner)
  else if (s.type === 'dots') { ctx.beginPath(); for (const p of s.points) { ctx.moveTo(p[0] + p[2], p[1]); ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2) } }   // many dots, one layer (Log's map clusters)
  else { ctx.beginPath(); for (const pts of s.paths) { pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (s.closed) ctx.closePath() } }
}
function applyTransform(ctx, L, t) {
  const p = L.position.at(t), a = L.anchor.at(t), s = L.scale.at(t), r = L.rotation.at(t)
  ctx.translate(p[0], p[1]); if (r) ctx.rotate((r * Math.PI) / 180); ctx.scale(s[0] / 100, s[1] / 100); ctx.translate(-a[0], -a[1])
}
const devScale = (ctx) => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b) }

// The renderer. `media` answers a video layer with an element at the right source time (see Media below).
export class Renderer {
  constructor(media) { this.media = media; this.scratch = [] }
  // draw comp at time t into ctx, whose current transform maps comp px to the canvas
  drawComp(ctx, comp, t, depth = 0, rate = 1) {
    if (comp.bg && depth === 0) { ctx.fillStyle = css(comp.bg); ctx.fillRect(0, 0, comp.width, comp.height) }
    const L = comp.layers
    for (let i = L.length - 1; i >= 0; i--) {
      const l = L[i]; if (!l.enabled || l.isMatte || t < l.inPoint || t >= l.outPoint) continue
      if (l.adjustment) { this.adjust(ctx, comp, l, t, i, depth, rate); continue }
      this.drawLayer(ctx, l, t, depth, rate)
    }
  }
  // camera motion blur (AE's 180 deg shutter): when the layer's move carries the picture more than ~1.5 px within half a frame,
  // its comp is drawn once and laid down at several sub-frame positions of the move, averaged. Returns false if it didn't move.
  motionBlur(ctx, l, t, base, lt, depth, rate) {
    const sh = 0.5 / FPS, W = l.src.width, H = l.src.height, pts = [[0, 0], [W, 0], [0, H], [W, H], [W / 2, H / 2]]
    const M = (ts) => { ctx.setTransform(base); applyTransform(ctx, l, ts); return ctx.getTransform() }
    const m0 = M(t - sh / 2), m1 = M(t + sh / 2); let disp = 0; for (const [x, y] of pts) { const a = m0.transformPoint({ x, y }), b = m1.transformPoint({ x, y }); disp = Math.max(disp, Math.hypot(a.x - b.x, a.y - b.y)) }
    if (disp < 1.5) { ctx.setTransform(base); applyTransform(ctx, l, t); return false }
    // drawn once at the frame's own resolution (in screen space, with a margin for what the move brings in), then laid down at
    // each sub-frame position relative to this frame, so a deep push-in stays as sharp as the frame without blur
    const mt = M(t), cw = ctx.canvas.width, chh = ctx.canvas.height, pad = Math.ceil(Math.min(400, disp * 1.2))
    const off = (l._mbCv ||= document.createElement('canvas')); if (off.width !== cw + 2 * pad || off.height !== chh + 2 * pad) { off.width = cw + 2 * pad; off.height = chh + 2 * pad }
    const o = off.getContext('2d'), ct = l.remap ? l.remap.at(t) : lt * (l.stretch ? 100 / l.stretch : 1); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height)
    o.setTransform(new DOMMatrix().translate(pad, pad).multiply(mt)); if (l.src.bg) { o.fillStyle = css(l.src.bg); o.fillRect(0, 0, W, H) }
    this.drawComp(o, l.src, ct, depth + 1, rate * (l.stretch ? 100 / l.stretch : 1))
    const inv = mt.inverse(), n = Math.max(3, Math.min(32, Math.ceil(disp / 2))), a0 = ctx.globalAlpha
    for (let k = 0; k < n; k++) { ctx.setTransform(M(t - sh / 2 + (sh * k) / (n - 1)).multiply(inv).translate(-pad, -pad)); ctx.globalAlpha = a0 / (k + 1); ctx.drawImage(off, 0, 0) }   // a running average
    ctx.globalAlpha = a0; return true
  }
  drawLayer(ctx, l, t, depth, rate = 1) {
    const op = l.opacity.at(t) / 100; if (op <= 0.001) return
    ctx.save(); ctx.globalAlpha *= op; ctx.globalCompositeOperation = l.blend
    if (l.matte) { ctx.save(); applyTransform(ctx, l.matte, t); shapePath(ctx, l.matte, t); ctx.restore(); ctx.clip() }
    const chain = []; for (let p = l.parent; p; p = p.parent) chain.unshift(p); for (const p of chain) applyTransform(ctx, p, t)
    const base = l.motionBlur && l.kind === 'comp' ? ctx.getTransform() : null
    applyTransform(ctx, l, t)
    const f = []; if (l.blur) f.push(`blur(${(l.blur * devScale(ctx) * 0.5).toFixed(2)}px)`); if (l.exposure) f.push(`brightness(${Math.pow(2, l.exposure).toFixed(3)})`); if (l.saturate != null) f.push(`saturate(${l.saturate})`); if (l.contrast != null) f.push(`contrast(${l.contrast})`); if (f.length) ctx.filter = f.join(' ')
    const lt = t - l.startTime
    switch (l.kind) {
      case 'shape': {
        shapePath(ctx, l, t); const s = l.shape
        if (s.fill) { ctx.fillStyle = css(s.fill); ctx.fill() }
        if (s.stroke) { ctx.strokeStyle = css(s.stroke); ctx.lineWidth = s.strokeWidth; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke() } break }
      case 'text': {
        const d = l.text, str = d.str.at(t); ctx.font = `${d.size}px "${d.font}"`; ctx.fillStyle = css(d.color); ctx.textAlign = d.just === 'c' ? 'center' : d.just === 'r' ? 'right' : 'left'; ctx.textBaseline = 'alphabetic'
        if (d.tracking) ctx.letterSpacing = d.tracking + 'px'; if (d.hscale && d.hscale !== 1) ctx.scale(d.hscale, 1); ctx.fillText(str, 0, 0); break }
      case 'image': ctx.drawImage(l.src.el, 0, 0, l.src.width, l.src.height); break
      case 'draw': l.draw(ctx, lt, this); break   // drawn by a function of the layer's own time (p2title.js)
      case 'video': { const el = this.media && this.media.frame(l, lt, rate); if (el && el.readyState >= 2) ctx.drawImage(el, 0, 0, l.src.width, l.src.height); break }
      case 'stage': { const cv = l.stage.render(this, lt, 1920, 1080); ctx.drawImage(cv, 0, 0, l.comp.width, l.comp.height); break }   // a Three.js 3D stage
      case 'comp': {
        if (base && this.motionBlur(ctx, l, t, base, lt, depth, rate)) break   // a camera move: shutter-blurred
        // isolate: the comp is drawn in its own canvas (at 2x) and laid down as one picture, so its blend modes (a matte made with
        // destination-in, say) only act inside it
        // a comp layer with a blend mode is drawn the same way, then blended as one picture (its own layers would each reset the mode)
        if (l.isolate || (l.blend && l.blend !== 'source-over')) { const W = l.src.width, H = l.src.height, q = l.isolate ? 2 : 1, off = (l._isoCv ||= document.createElement('canvas')); if (off.width !== W * q) { off.width = W * q; off.height = H * q }
          const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(q, 0, 0, q, 0, 0)
          this.drawComp(o, l.src, l.remap ? l.remap.at(t) : lt * (l.stretch ? 100 / l.stretch : 1), depth + 1, rate); ctx.drawImage(off, 0, 0, W, H); break }
        // the whip (AE Motion Tile, mirrored, + Directional Blur): the picture thrown sideways with mirrored copies either side,
        // smeared along the throw. l.whip(t) -> [dx px, blur length px]
        if (l.whip) { const [dx, bl] = l.whip(t); if (dx || bl) { const W = l.src.width, H = l.src.height, off = (this._whipCv ||= document.createElement('canvas')); if (off.width !== W) { off.width = W; off.height = H }
            const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.fillStyle = '#000'; o.fillRect(0, 0, W, H); this.drawComp(o, l.src, lt * (l.stretch ? 100 / l.stretch : 1), depth + 1, rate)
            const n = bl > 2 ? 6 : 0, a0 = ctx.globalAlpha; for (let k = -n; k <= n; k++) { const x = dx + (n ? (k / n) * bl * 0.5 : 0); ctx.globalAlpha = a0 / (2 * n + 1) * (n ? 1 : 1)
              for (const m of [-1, 0, 1]) { ctx.save(); ctx.translate(x + m * W, 0); if (m) { ctx.translate(W, 0); ctx.scale(-1, 1) } ctx.drawImage(off, 0, 0, W, H); ctx.restore() } }
            ctx.globalAlpha = a0; break } }
        if (l.look) { const cv = (l._look ||= new Look()).render(this, l.src, lt * (l.stretch ? 100 / l.stretch : 1), l.look); ctx.drawImage(cv, 0, 0, l.src.width, l.src.height); break }   // through the screen look
        if (!l.collapse) { const W = l.src.width, H = l.src.height; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip() }
        const ct = l.remap ? l.remap.at(t) : lt * (l.stretch ? 100 / l.stretch : 1)
        if (l.src.bg) { ctx.fillStyle = css(l.src.bg); ctx.fillRect(0, 0, l.src.width, l.src.height) }
        this.drawComp(ctx, l.src, ct, depth + 1, rate * (l.stretch ? 100 / l.stretch : 1)); break }
    }
    ctx.restore()
  }
  // an adjustment layer: everything under it in this comp, drawn again through its filter
  adjust(ctx, comp, l, t, idx, depth, rate = 1) {
    if (typeof l.exposure === 'function') { const ex = l.exposure(t); if (ex <= 0.001) return; return this.adjustOnce(ctx, comp, l, t, idx, depth, rate, ex) }
    if (l._static === undefined) l._static = comp.layers.slice(idx + 1).every((x) => (x.kind === 'shape' || x.kind === 'text') && ![x.position, x.anchor, x.scale, x.rotation, x.opacity].some((p) => p.keys || p.fn))
    if (l._static && l._cache) { ctx.save(); ctx.globalAlpha *= l.opacity.at(t) / 100; ctx.drawImage(l._cache, 0, 0, comp.width, comp.height); ctx.restore(); return }
    return this.adjustOnce(ctx, comp, l, t, idx, depth, rate, l.exposure)
  }
  adjustOnce(ctx, comp, l, t, idx, depth, rate, exposure) {
    const f = []; if (l.blur) f.push(`blur(${(l.blur * 0.5).toFixed(2)}px)`); if (exposure) f.push(`brightness(${Math.pow(2, exposure).toFixed(3)})`); if (!f.length) return
    const sc = Math.min(1, 1920 / comp.width), w = Math.ceil(comp.width * sc), h = Math.ceil(comp.height * sc)
    const off = (this.scratch[depth] ||= new OffscreenCanvas(w, h)); off.width = w; off.height = h; const o = off.getContext('2d'); o.setTransform(sc, 0, 0, sc, 0, 0)
    const sub = { ...comp, layers: comp.layers.slice(idx + 1), bg: comp.bg }; o.filter = 'none'; this.drawComp(o, sub, t, 0, rate)
    ctx.save(); ctx.globalAlpha *= l.opacity.at(t) / 100; ctx.filter = f.map((x) => x.replace(/blur\(([\d.]+)px\)/, (_, v) => `blur(${(+v * sc).toFixed(2)}px)`)).join(' ')
    ctx.drawImage(off, 0, 0, comp.width, comp.height); ctx.restore()
    if (l._static) { const keep = new OffscreenCanvas(w, h), k = keep.getContext('2d'); k.filter = ctx.filter === 'none' ? f.map((x) => x.replace(/blur\(([\d.]+)px\)/, (_, v) => `blur(${(+v * sc).toFixed(2)}px)`)).join(' ') : 'none'; k.drawImage(off, 0, 0); l._cache = keep }
  }
}

// ---- video playback: one <video> per layer (the same take can show at two times at once). While scrubbing it seeks;
// while playing it runs freely and is pulled back only when it drifts.
export class Media {
  constructor(onFrame) { this.els = new Map(); this.playing = false; this.onFrame = onFrame; this.used = new Set() }
  el(l) {
    let v = this.els.get(l.id); if (v) return v
    v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = l.src.url; v.addEventListener('seeked', () => this.onFrame && this.onFrame()); this.els.set(l.id, v); return v
  }
  frame(l, st, rate = 1) {
    // a trimmed recording (footage/trim): its own seconds mapped to where they sit in the trimmed file
    const v = this.el(l); this.used.add(l.id); st = Math.max(0, st); if (l.src.map) st = l.src.map(st)
    if (this.playing) {
      // never jump while playing (a jump reads as a random cut): start from the primed position, then steer the speed
      if (v.paused) { if (Math.abs(v.currentTime - st) > 0.1) v.currentTime = st; v.playbackRate = rate; v.play().catch(() => {}) }
      else { const drift = v.currentTime - st; if (Math.abs(drift) > 1.0 * rate) v.currentTime = st; else v.playbackRate = rate * Math.max(0.9, Math.min(1.1, 1 - drift * 0.8)) }   // rate: the speed of the comp it's in
    } else { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - st) > 0.5 / FPS && !v.seeking) v.currentTime = st }
    return v
  }
  // a clip that comes on soon: load it and park it at the frame it starts on, so the cut lands on a ready picture
  prime(l, st) { const v = this.el(l); this.used.add(l.id); if (l.src.map) st = l.src.map(Math.max(0, st)); if (v.paused && !v.seeking && Math.abs(v.currentTime - Math.max(0, st)) > 0.06) v.currentTime = Math.max(0, st) }
  // after a frame: pause videos that are no longer on screen
  // after a frame: pause what's off screen, and close any player unused for 1.5 s so its decoder is free (browsers only
  // decode so many videos at once: left open, later shots ran out and their footage went missing or glitched)
  sweep() { const now = performance.now(); for (const [id, v] of this.els) { if (this.used.has(id)) { v._last = now; continue } if (!v.paused) v.pause()
      if (now - (v._last || now) > 1500) { v.removeAttribute('src'); v.load(); this.els.delete(id) } else v._last ||= now }
    this.used.clear() }
  setPlaying(p) { this.playing = p; if (!p) for (const v of this.els.values()) v.pause() }
  // every video seeked and decoded (for exact stills and capture)
  async settle() { await Promise.all([...this.els.values()].map((v) => (v.seeking || v.readyState < 2 ? new Promise((ok) => { const f = () => { v.removeEventListener('seeked', f); v.removeEventListener('loadeddata', f); ok() }; v.addEventListener('seeked', f); v.addEventListener('loadeddata', f); setTimeout(ok, 1500) }) : null))) }
}

// ---- every video layer showing at comp time t (through nested comps): fn(layer, its source time)
export function videosAt(comp, t, fn) {
  for (const l of comp.layers) { if (!l.enabled && !l.isVox || t < l.inPoint || t >= l.outPoint) continue
    if (!l.isVox && !l.isMatte && l.opacity && l.opacity.at(t) <= 0) continue   // hidden (span() turns a layer off with opacity): don't decode it
    if (l.kind === 'video') fn(l, t - l.startTime)
    else if (l.kind === 'stage') { for (const p of l.stage.planes) if (t - l.startTime >= (p.inPoint ?? -1e9) && t - l.startTime < (p.outPoint ?? 1e9)) videosAt(p.src, t - l.startTime - (p.startTime || 0), fn) }
    else if (l.kind === 'comp' && !l.isVox) videosAt(l.src, l.remap ? l.remap.at(t) : (t - l.startTime) * (l.stretch ? 100 / l.stretch : 1), fn) }
}

// ---- every sound in a comp tree at master time: [{ key, url, at, from, to }]  (VOX layers carry audio = true and a line key)
// k: how many master seconds one of this comp's seconds lasts (a stretched comp plays faster or slower: its sounds land
// where its picture does)
export function soundsIn(comp, offset = 0, clipA = -Infinity, clipB = Infinity, out = [], k = 1) {
  for (const l of comp.layers) {
    const a = Math.max(l.inPoint, (clipA - offset) / k), b = Math.min(l.outPoint, (clipB - offset) / k); if (b <= a) continue
    if (l.kind === 'sound') out.push({ key: l.key, url: l.src.url, at: offset + k * l.inPoint, end: offset + k * l.outPoint, from: offset + k * a, to: offset + k * b, src0: l.inPoint - l.startTime, gain: l.gain ?? 1, sfx: !!l.sfx, pan: l.pan || 0, panTo: l.panTo ?? null, rate: l.rate || 1 })
    else if (l.kind === 'comp') { const s = l.stretch ? l.stretch / 100 : 1; soundsIn(l.src, offset + k * l.startTime, offset + k * a, offset + k * b, out, k * s) }
  }
  return out
}
