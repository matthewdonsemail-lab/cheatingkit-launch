// Sound design for the script reel, synthesized live with Web Audio (no sample files), following on-screen events.
// The recipes follow tiks (github.com/rexa-developer/tiks, MIT: "Procedural UI sounds for the web. Zero audio files.
// Pure synthesis"), its crisp / glass themes: a master at 0.3 into a transparent limiter at -3 dB; every sound tiny
// (10-150 ms), linear attack then exponential decay; pink noise through a band-pass for clicks and swooshes; clean
// triangle / sine tones (square waves are its "arcade" chiptune theme, which reads cartoony, so none here).
// Mix (from the sound-design research): effects under where the voice will sit, the bed well under and ducked while a line
// is spoken, low end trimmed under 80 Hz.
let ctx = null, master, fxBus, bedBus, duckGain, white, pink, started = false, lastTick = 0
const now = () => ctx.currentTime + 0.005, db = (d) => Math.pow(10, d / 20)

export function audioReady() { return !!ctx && ctx.state === 'running' }
export function initAudio() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return }
  ctx = new AudioContext()
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.1
  master = ctx.createGain(); master.gain.value = 0.3; master.connect(lim); lim.connect(ctx.destination)
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80
  fxBus = ctx.createGain(); fxBus.gain.value = 1; fxBus.connect(hp); hp.connect(master)
  duckGain = ctx.createGain(); duckGain.gain.value = 1; bedBus = ctx.createGain(); bedBus.gain.value = db(-22); bedBus.connect(duckGain); duckGain.connect(master)
  // white noise, and pink (Paul Kellet's filter) for the softer clicks and swooshes
  const n = ctx.sampleRate * 2; white = ctx.createBuffer(1, n, ctx.sampleRate); pink = ctx.createBuffer(1, n, ctx.sampleRate)
  const w = white.getChannelData(0), p = pink.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < n; i++) { const x = Math.random() * 2 - 1; w[i] = x; b0 = 0.99886 * b0 + x * 0.0555179; b1 = 0.99332 * b1 + x * 0.0750759; b2 = 0.969 * b2 + x * 0.153852; b3 = 0.8665 * b3 + x * 0.3104856; b4 = 0.55 * b4 + x * 0.5329522; b5 = -0.7616 * b5 - x * 0.016898; p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362) * 0.11; b6 = x * 0.115926 }
}
// browsers only start audio from a gesture; any key or click starts it
export function armAudio(onStart) { const go = () => { initAudio(); if (!started) { started = true; startBed(); onStart && onStart() } }; addEventListener('keydown', go); addEventListener('pointerdown', go) }

// ---- building blocks
const out = (node, pan = 0, bus = fxBus) => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node.connect(p); p.connect(bus); return p }
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.001, t + a + d) }
const noise = (t, dur, buf = pink) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t, Math.random()); s.stop(t + dur + 0.05); return s }
const tone = (type, f, t, dur) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + 0.05); return o }
const bp = (f, q) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; return b }
// a clean grain: a few ms of triangle at a fixed pitch (the unit of the digital textures)
const grain = (t, len, f, lv, pan) => { const o = tone('triangle', f, t, len), g = ctx.createGain(); env(g, t, 0.001, lv, len); o.connect(g); out(g, pan) }
const STEP = [1, 1.25, 1.5, 2, 2.5, 3, 4]

// typing: tiks' click, a 10 ms band-passed noise burst; sparse
export function tick(level = 1) { if (!audioReady()) return; const t = now(); if (t - lastTick < 0.07) return; lastTick = t
  const n = noise(t, 0.012, white), f = bp(5000 + Math.random() * 1500, 3), g = ctx.createGain(); env(g, t, 0.0015, 0.35 * level, 0.008); n.connect(f); f.connect(g); out(g, (Math.random() - 0.5) * 0.5) }
// an element appearing / locking: tiks' pop, crisp (triangle, 50 ms)
export function pop(level = 1, pan = 0) { if (!audioReady()) return; const t = now(), o = tone('triangle', 1000, t, 0.05), g = ctx.createGain()
  o.frequency.exponentialRampToValueAtTime(260, t + 0.05); env(g, t, 0.0015, 0.32 * level, 0.048); o.connect(g); out(g, pan) }
// a value landing. good: tiks' success (two short notes, up a fifth); bad: its error (a short low buzz with a soft thud);
// neutral: one short clean note
export function land(kind = 'neutral', pan = 0) { if (!audioReady()) return; const t = now()
  if (kind === 'good') { [[880, 0, 0.06], [1320, 0.05, 0.09]].forEach(([f, d, len]) => { const o = tone('triangle', f, t + d, len), g = ctx.createGain(); env(g, t + d, 0.0015, 0.28, len); o.connect(g); out(g, pan) }) }
  else if (kind === 'bad') { const o = tone('triangle', 280, t, 0.09), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(180, t + 0.09); env(g, t, 0.0015, 0.3, 0.09); o.connect(g); out(g, pan)
    const n = noise(t, 0.06), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 600; env(ng, t, 0.001, 0.25, 0.06); n.connect(lp); lp.connect(ng); out(ng, pan) }
  else { const o = tone('sine', 1040, t, 0.06), g = ctx.createGain(); env(g, t, 0.0015, 0.24, 0.06); o.connect(g); out(g, pan) } }
// a swoosh: tiks' swoosh (pink noise, band-pass sweeping down), stretched and panned across
export function whoosh(dur = 0.35, from = -0.6, to = 0.6, level = 1) { if (!audioReady()) return; const t = now(), n = noise(t, dur), f = bp(4000, 1.6), g = ctx.createGain(), p = ctx.createStereoPanner()
  f.frequency.setValueAtTime(4000, t); f.frequency.exponentialRampToValueAtTime(700, t + dur)
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.3 * level, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  p.pan.setValueAtTime(from, t); p.pan.linearRampToValueAtTime(to, t + dur); n.connect(f); f.connect(g); g.connect(p); p.connect(fxBus) }
// a build into a cut: clean grains getting denser and stepping up, under a soft rising air
export function riser(dur = 0.8) { if (!audioReady()) return; const t = now()
  for (let x = 0; x < dur;) { const k = x / dur, gap = 0.08 * (1 - k) + 0.012; grain(t + x, 0.012, 1100 * STEP[Math.min(6, Math.floor(k * 7))], 0.06 + 0.12 * k, 0); x += gap }
  const n = noise(t, dur), f = bp(2000, 1.2), g = ctx.createGain(); f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur)
  g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.12, t + dur); g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.04); n.connect(f); f.connect(g); out(g) }
// the hit on a cut: a soft low-passed noise thud with a little low body (through the effects bus, not straight out)
export function impact(level = 1) { if (!audioReady()) return; const t = now()
  const n = noise(t, 0.12), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 900; env(ng, t, 0.002, 0.4 * level, 0.11); n.connect(lp); lp.connect(ng); out(ng)
  const o = tone('sine', 110, t, 0.12), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(70, t + 0.12); env(g, t, 0.002, 0.3 * level, 0.12); o.connect(g); out(g) }
// a glitch: short clean grains at stepped pitches, some repeated (a stutter), quiet
export function glitch(dur = 0.2, level = 1) { if (!audioReady()) return; const t = now(), pan = (Math.random() - 0.5) * 0.8, f0 = 660 * STEP[Math.floor(Math.random() * 4)]
  for (let x = 0; x < dur;) { const len = 0.006 + Math.random() * 0.02, rep = 1 + Math.floor(Math.random() * 3), f = f0 * STEP[Math.floor(Math.random() * 5)]; for (let r = 0; r < rep && x < dur; r++) { if (Math.random() > 0.2) grain(t + x, len, f, 0.1 * level, pan); x += len + 0.006 } } }
// each wipe's character, all quiet and clean
export function wipe(kind) { if (!audioReady()) return; const t = now()
  if (kind === 'snake') for (let i = 0; i < 9; i++) grain(t + i * 0.045, 0.012, 1320 * STEP[i % 3], 0.1, -0.8 + i * 0.2)
  else if (kind === 'dither') glitch(0.3, 0.7)
  else if (kind === 'squares') [0, 0.07, 0.14, 0.21].forEach((d, i) => grain(t + d, 0.02, 990 * STEP[3 - i], 0.12, i % 2 ? 0.3 : -0.3))
  else glitch(0.25, 0.8)
  whoosh(0.35, -0.5, 0.5, 0.7) }
// the talking-head reveal: a scatter of soft high grains thinning out as the tiles resolve, over a little air
export function reveal() { if (!audioReady()) return; const t = now(); for (let i = 0; i < 20; i++) grain(t + 0.05 + Math.pow(Math.random(), 0.7) * 1.2, 0.01, 1760 * STEP[Math.floor(Math.random() * 4)], 0.06, (Math.random() - 0.5) * 1.2); whoosh(1.0, 0, 0, 0.4) }
// the side wipe between speakers: a swoosh across the frame with a glitch riding the band
export function sideWipe() { whoosh(1.0, -0.9, 0.9, 0.7); setTimeout(() => glitch(0.15, 0.5), 450) }

// ---- the bed: soft sines an octave and a fifth apart, slowly breathing, and a faint scatter of high grains
function startBed() { const t = now(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(bedBus)
  ;[110, 165, 220.5].forEach((f, i) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = [0.5, 0.25, 0.18][i]; o.connect(g); g.connect(lp); o.start(t) })
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.08; lg.gain.value = db(-22) * 0.4; lfo.connect(lg); lg.connect(bedBus.gain); lfo.start(t)
  const chatter = () => { if (!ctx) return; const x = now(); for (let i = 0; i < 3; i++) { const at = x + Math.random() * 2, o = tone('sine', 3000 + Math.random() * 2500, at, 0.02), g = ctx.createGain(); env(g, at, 0.002, 0.04, 0.02); o.connect(g); out(g, (Math.random() - 0.5) * 1.4, bedBus) } setTimeout(chatter, 2000) }; chatter() }
export function duck(on) { if (!audioReady()) return; duckGain.gain.setTargetAtTime(on ? db(-8) : 1, ctx.currentTime, 0.15) }

// diagnostics: the context's state and the level reaching the output
let an = null
export function state() { if (!ctx) return { ctx: 'none' }; if (!an) { an = ctx.createAnalyser(); an.fftSize = 2048; master.connect(an) } const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); return { ctx: ctx.state, peak: +pk.toFixed(3) } }
export function beep() { initAudio(); const t = now(), o = tone('sine', 440, t, 0.4), g = ctx.createGain(); g.gain.value = 0.2; o.connect(g); g.connect(master) }
