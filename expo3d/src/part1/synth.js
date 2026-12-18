// Part 2's sound effects (src/sfx.js: tiks' crisp / glass recipes, pure synthesis, no sample files), rendered offline into
// buffers so Part 1's player can schedule them like any other sound. A sound is named 'synth:<recipe>:<arg>', e.g.
// 'synth:pop', 'synth:land:good', 'synth:whoosh:1.2', 'synth:wipe:squares'. Random choices are seeded by the name, so a
// sound is the same on every load. Raised 12 dB into a limiter (Part 2 ran them at 0.3 under its voice).
const SR = 48000
const STEP = [1, 1.25, 1.5, 2, 2.5, 3, 4]
const seeded = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h += 0x6d2b79f5; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 } }

// how long each recipe rings (s)
export function synthLen(name) { const [, r, a] = name.split(':'), n = parseFloat(a)
  return { tick: 0.05, pop: 0.1, land: 0.2, whoosh: (n || 0.35) + 0.1, riser: (n || 0.8) + 0.1, impact: 0.2, glitch: (n || 0.2) + 0.05, wipe: 0.45, reveal: 1.35, upwipe: 1.1, sidewipe: 1.1 }[r] || 0.5 }

export function renderSynth(name) {
  const [, recipe, arg] = name.split(':'), len = synthLen(name), ctx = new OfflineAudioContext(2, Math.ceil(SR * len), SR), rnd = seeded(name)
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.1; lim.connect(ctx.destination)
  const mk = ctx.createGain(); mk.gain.value = 4; mk.connect(lim)   // +12 dB: up to Part 1's level (its sounds are normalised files), the balance between them kept
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80; hp.connect(mk); const fx = hp
  const n2 = SR * 2, white = ctx.createBuffer(1, n2, SR), pink = ctx.createBuffer(1, n2, SR), w = white.getChannelData(0), p = pink.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < n2; i++) { const x = rnd() * 2 - 1; w[i] = x; b0 = 0.99886 * b0 + x * 0.0555179; b1 = 0.99332 * b1 + x * 0.0750759; b2 = 0.969 * b2 + x * 0.153852; b3 = 0.8665 * b3 + x * 0.3104856; b4 = 0.55 * b4 + x * 0.5329522; b5 = -0.7616 * b5 - x * 0.016898; p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362) * 0.11; b6 = x * 0.115926 }
  const out = (node, pan = 0) => { const q = ctx.createStereoPanner(); q.pan.value = Math.max(-1, Math.min(1, pan)); node.connect(q); q.connect(fx); return q }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.001, t + a + d) }
  const noise = (t, dur, buf = pink) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t, rnd()); s.stop(t + dur + 0.05); return s }
  const tone = (type, f, t, dur) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + 0.05); return o }
  const bp = (f, q) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; return b }
  const grain = (t, l, f, lv, pan) => { const o = tone('triangle', f, t, l), g = ctx.createGain(); env(g, t, 0.001, lv, l); o.connect(g); out(g, pan) }
  const whoosh = (t, dur, from, to, level) => { const n = noise(t, dur), f = bp(4000, 1.6), g = ctx.createGain(), q = ctx.createStereoPanner()
    f.frequency.setValueAtTime(4000, t); f.frequency.exponentialRampToValueAtTime(700, t + dur)
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.3 * level, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    q.pan.setValueAtTime(from, t); q.pan.linearRampToValueAtTime(to, t + dur); n.connect(f); f.connect(g); g.connect(q); q.connect(fx) }
  const glitch = (t, dur, level) => { const pan = (rnd() - 0.5) * 0.8, f0 = 660 * STEP[Math.floor(rnd() * 4)]
    for (let x = 0; x < dur;) { const l = 0.006 + rnd() * 0.02, rep = 1 + Math.floor(rnd() * 3), f = f0 * STEP[Math.floor(rnd() * 5)]; for (let r = 0; r < rep && x < dur; r++) { if (rnd() > 0.2) grain(t + x, l, f, 0.1 * level, pan); x += l + 0.006 } } }
  const t = 0.002
  if (recipe === 'tick') { const n = noise(t, 0.012, white), f = bp(5000 + rnd() * 1500, 3), g = ctx.createGain(); env(g, t, 0.0015, 0.35, 0.008); n.connect(f); f.connect(g); out(g, (rnd() - 0.5) * 0.5) }
  else if (recipe === 'pop') { const o = tone('triangle', 1000, t, 0.05), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(260, t + 0.05); env(g, t, 0.0015, 0.32, 0.048); o.connect(g); out(g) }
  else if (recipe === 'land') {
    if (arg === 'good') [[880, 0, 0.06], [1320, 0.05, 0.09]].forEach(([f, d, l]) => { const o = tone('triangle', f, t + d, l), g = ctx.createGain(); env(g, t + d, 0.0015, 0.28, l); o.connect(g); out(g) })
    else if (arg === 'bad') { const o = tone('triangle', 280, t, 0.09), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(180, t + 0.09); env(g, t, 0.0015, 0.3, 0.09); o.connect(g); out(g)
      const n = noise(t, 0.06), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 600; env(ng, t, 0.001, 0.25, 0.06); n.connect(lp); lp.connect(ng); out(ng) }
    else { const o = tone('sine', 1040, t, 0.06), g = ctx.createGain(); env(g, t, 0.0015, 0.24, 0.06); o.connect(g); out(g) } }
  else if (recipe === 'whoosh') whoosh(t, parseFloat(arg) || 0.35, -0.6, 0.6, 1)
  else if (recipe === 'riser') { const dur = parseFloat(arg) || 0.8
    for (let x = 0; x < dur;) { const k = x / dur, gap = 0.08 * (1 - k) + 0.012; grain(t + x, 0.012, 1100 * STEP[Math.min(6, Math.floor(k * 7))], 0.06 + 0.12 * k, 0); x += gap }
    const n = noise(t, dur), f = bp(2000, 1.2), g = ctx.createGain(); f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur)
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.12, t + dur); g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.04); n.connect(f); f.connect(g); out(g) }
  else if (recipe === 'impact') { const n = noise(t, 0.12), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 900; env(ng, t, 0.002, 0.4, 0.11); n.connect(lp); lp.connect(ng); out(ng)
    const o = tone('sine', 110, t, 0.12), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(70, t + 0.12); env(g, t, 0.002, 0.3, 0.12); o.connect(g); out(g) }
  else if (recipe === 'glitch') glitch(t, parseFloat(arg) || 0.2, 1)
  else if (recipe === 'wipe') {
    if (arg === 'snake') for (let i = 0; i < 9; i++) grain(t + i * 0.045, 0.012, 1320 * STEP[i % 3], 0.1, -0.8 + i * 0.2)
    else if (arg === 'dither') glitch(t, 0.3, 0.7)
    else if (arg === 'squares') [0, 0.07, 0.14, 0.21].forEach((d, i) => grain(t + d, 0.02, 990 * STEP[3 - i], 0.12, i % 2 ? 0.3 : -0.3))
    else glitch(t, 0.25, 0.8)
    whoosh(t, 0.35, -0.5, 0.5, 0.7) }
  else if (recipe === 'reveal') { for (let i = 0; i < 20; i++) grain(t + 0.05 + Math.pow(rnd(), 0.7) * 1.2, 0.01, 1760 * STEP[Math.floor(rnd() * 4)], 0.06, (rnd() - 0.5) * 1.2); whoosh(t, 1.0, 0, 0, 0.4) }
  else if (recipe === 'upwipe') { whoosh(t, 1.0, 0, 0, 0.7); glitch(t + 0.45, 0.15, 0.5) }   // sfx.js sideWipe(), centred: this wipe runs up the frame
  else if (recipe === 'sidewipe') { whoosh(t, 1.0, -0.9, 0.9, 0.7); glitch(t + 0.45, 0.15, 0.5) }   // sfx.js sideWipe(): across the frame, a glitch riding the band
  return ctx.startRendering()
}
