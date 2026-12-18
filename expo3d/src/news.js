// The news montage: a wall of nine broadcast monitors playing short excerpts of the December 2026 coverage, Australia then
// Canada, cut as tilted close-ups that each put one verified fact beside the footage, then a wide tilt.
// Footage: ABC News (Australia) and CBC / Global News (Canada), excerpts in public/news (see reference/news/sources.md for
// the source videos, facts and links). Rights: short excerpts used with commentary and an on-screen source tag; the
// final call on using broadcast footage is the user's. Every line on screen is in sources.md:
// - Woolworths about 14 million customers, online shopping offline into 2027 (ABC)
// - ASD chief Abigail Bradshaw: "There's literally hundreds of criminal cyber actors involved" (ABC live blog, 11 Dec)
// - ASD: attackers use AI tools to find vulnerabilities and breach networks within minutes (ABC / Wikipedia, early Dec)
// - no attacker named (PM, 10 Dec)
// - Canadian Cyber Centre, Preparing for a digital disruption (15 Dec): "AI is making cyber attacks faster", emergency cash
// - PM Carney: attacks up "probably another tenfold" (The Canadian Press, 15 Dec)
// Video frames are seeked exactly per rendered frame (prepare), so capture is deterministic.
import { OrbitShot } from './orbit.js'
import { hash, clamp01 } from './look.js'
import { ENV } from './news_env.js'
import { WORDS } from './news_words.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', STEEL = '#484848'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const CLIPS = ['au_sign', 'au_store', 'au_logo', 'au_bradshaw', 'au_keys', 'au_access', 'au_asd', 'ca_minister', 'ca_cash', 'ca_assessment', 'ca_commons', 'ca_g20']
// nine monitors: default clip, source tag
const MON = [['au_sign', 'ABC NEWS · AU'], ['au_bradshaw', 'ABC NEWS · AU'], ['ca_minister', 'CBC NEWS · CA'], ['au_keys', 'ABC NEWS · AU'], ['au_asd', 'ABC NEWS · AU'],
  ['ca_cash', 'CBC NEWS · CA'], ['au_store', 'ABC NEWS · AU'], ['ca_assessment', 'CBC NEWS · CA'], ['ca_g20', 'GLOBAL NEWS · CA']]
// the speakers: cut out of every frame (public/news/<clip>_cut.webm, VP9 with alpha), with a wall of white cards behind them
// carrying the words and numbers from their story; cards fill in as speech builds up and flip on each loud syllable.
const ROTO = {
  au_bradshaw: ['Woolworths', '14,000,000', 'customers', 'Australia Post', '5,000,000', 'Bunnings', '70,000', 'records', 'NAB', '5 hours', 'offline', 'Crown', '10,000', 'Boost Juice', '15,000', 'AI tools', 'minutes', 'hundreds', 'of actors', 'no one named'],
  ca_minister: ['emergency', 'cash', 'small bills', 'banking', 'outages', 'payments', 'AI', 'faster', 'more scalable', 'more convincing', 'printed', 'copies', 'offline', 'records', 'plan', 'prepare', 'Cyber Centre', '15 Dec 2026'],
  ca_g20: ['tenfold', 'in months', 'AI', 'cyber attacks', 'G20', 'Canada', 'faster', 'scalable', 'emergency', 'cash', 'outages', 'banking', 'prepare', 'warning', 'machine speed', 'minutes'] }
const PEAKS = Object.fromEntries(Object.entries(ENV).map(([k, e]) => [k, e.map((v, i) => (v > 0.55 && (e[i - 1] ?? 0) <= 0.55 ? i / 30 : null)).filter((x) => x !== null)]))
const mon = (i) => [110 + (i % 3) * 580, 118 + Math.floor(i / 3) * 318, 540, 300]
// the cut list: [start, monitor, clip, fact line 1, fact line 2]
const CUTS = [[0, null], [1.8, 0, 'au_sign', 'Woolworths', 'about 14 million customers'], [3.0, 6, 'au_logo', 'Woolworths online', 'offline into 2027'],
  [4.2, 1, 'au_bradshaw', 'ASD chief Abigail Bradshaw', 'Australian Signals Directorate'], [10.0, 3, 'au_keys', 'ASD warning', 'AI tools breach networks in minutes'],
  [11.2, 4, 'au_access', 'Australia, Nov-Dec 2026', 'no attacker named'], [12.5, 2, 'ca_minister', 'Defence Minister David McGuinty', 'Ottawa, December 2026'],
  [20.6, 5, 'ca_cash', 'Canadian Cyber Centre', 'keep some emergency cash'], [21.8, 7, 'ca_assessment', 'Cyber Centre', '"AI is making cyber attacks faster"'],
  [23.0, 8, 'ca_g20', 'PM Mark Carney, G20', 'Canada'], [30.4, 'wide']]

export class NewsShot extends OrbitShot {
  constructor() {
    super(); this.dur = 33.0; this.vid = {}
    this.ready = Promise.all([this.ready, ...CLIPS.map((c) => new Promise((res) => { const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true
      v.src = `/news/${c}.mp4`; v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', res, { once: true }); this.vid[c] = v; v.load() })),
      ...Object.keys(ROTO).map((c) => new Promise((res) => { const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true
        v.src = `/news/${c}_cut.webm`; v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', () => { delete this.vid[c + '_cut']; res() }, { once: true }); this.vid[c + '_cut'] = v; v.load() }))])
  }
  cutAt(t) { let i = 0; for (let k = 0; k < CUTS.length; k++) if (t >= CUTS[k][0]) i = k; return [CUTS[i], i] }
  // which clip each monitor shows at t, and at what local time
  plan(t) { const [c] = this.cutAt(t); return MON.map(([clip], i) => { const v = this.vid[clip], d = v && v.duration ? v.duration : 3
    if (c[1] === i) { const cv = this.vid[c[2]], cd = cv && cv.duration ? cv.duration : 3; return [c[2], Math.min(cd - 0.04, Math.max(0, t - c[0] + (ROTO[c[2]] ? 0 : 0.17)))] }
    return [clip, (t * 0.92 + i * 0.37) % (d - 0.05)] }) }
  async prepare(t) { const pl = this.plan(t), [c] = this.cutAt(t); if (c[2] && ROTO[c[2]] && this.vid[c[2] + '_cut']) pl.push([c[2] + '_cut', pl[c[1]][1]])
    await Promise.all(pl.map(([clip, lt]) => { const v = this.vid[clip]; if (!v || Math.abs(v.currentTime - lt) < 0.005) return null
    return new Promise((res) => { const done = () => res(); v.addEventListener('seeked', done, { once: true }); v.currentTime = lt; setTimeout(done, 500) }) })) }
  shotAt(t) { const [c, i] = this.cutAt(t), next = CUTS[i + 1] ? CUTS[i + 1][0] : this.dur, since = t - c[0], len = next - c[0]
    if (c[1] === null) return [null, since, 0, len]
    if (c[1] === 'wide') return [{ at: () => [960, 560], rot: [-0.75, -0.3], dir: [0.16, -0.05], d: 0.7, wide: true }, since, i, len]
    const [x, y, w, h] = mon(c[1]), lean = i % 2 ? 0.28 : -0.28
    return [{ at: () => [x + w / 2 + 30, y + h / 2 + 10], rot: [-0.45, lean], dir: [-lean * 0.6, -0.04], d: 0.42 }, since, i, len] }
  // the card wall behind a speaker: white cards in a grid; card k shows once the speech so far passes its share, and on each
  // loud syllable a third of the cards flip (a quick squash) to the next word
  cards(clip, lt, x, y, w, h, t) { const g = this.g, words = ROTO[clip], env = ENV[clip] || [], peaks = PEAKS[clip] || [], f = Math.min(env.length - 1, Math.floor(lt * 30))
    let cum = 0; for (let k = 0; k <= f; k++) cum += env[k] || 0
    g.fillStyle = '#0f0f0f'; g.fillRect(x, y, w, h); const cols = 4, rows = 5, cw = w / cols, ch = h / rows
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = r * cols + c, order = hash(k, 21) * 20; if (cum < 1 + order * 1.6) continue
      let flips = 0, last = -9; for (const p of peaks) if (p <= lt && hash(k, Math.round(p * 30)) < 0.34) { flips++; last = p }
      const word = words[(k * 7 + flips * 5) % words.length], age = lt - last, sq = age < 0.14 ? Math.abs(Math.cos(age / 0.14 * Math.PI)) : 1, pop = Math.min(1, (cum - 1 - order * 1.6) / 1.2)
      const cx = x + c * cw + cw / 2, cy = y + r * ch + ch / 2, bw = (cw - 8) * pop, bh = (ch - 8) * sq * pop, num = /[0-9]/.test(word)
      g.fillStyle = age < 0.14 ? '#d8ffe6' : '#f1f1ee'; g.fillRect(cx - bw / 2, cy - bh / 2, bw, bh)
      if (sq > 0.5 && pop > 0.6) this.text(word, cx, cy + 1, num ? 22 : word.length > 12 ? 13 : 16, num ? '#0c0c0c' : '#2a2a2a', 700, 'center', Math.min(1, (sq - 0.5) * 2)) } }
  // subtitles inside the shot: on the speaker's monitor, bottom centre of the footage, black box with a green outline;
  // the line in chunks, spoken words white, the current word green, the rest grey
  subtitle(clip, lt, x, y, w, h) { const g = this.g, words = WORDS[clip]; if (!words || !words.length) return
    const cur = words.findIndex((q) => lt < q[2]), at = cur < 0 ? words.length - 1 : cur, chunks = []; let line = []
    for (const q of words) { if (line.length && (line.map((z) => z[0]).join(' ') + ' ' + q[0]).length > 34) { chunks.push(line); line = [] } line.push(q) } if (line.length) chunks.push(line)
    const ch = chunks.find((l) => l.includes(words[at])) || chunks[0]; if (lt < words[0][1] - 0.15 || lt > words[words.length - 1][2] + 0.6) return
    this.font(22, 700); g.textBaseline = 'middle'; g.textAlign = 'left'; const full = ch.map((q) => q[0]).join(' '), tw = g.measureText(full).width, bw = tw + 30, bx = x + w / 2 - bw / 2, by = y + h - 52
    g.fillStyle = '#000'; g.fillRect(bx, by, bw, 38); g.strokeStyle = GREEN; g.lineWidth = 2; g.strokeRect(bx + 1, by + 1, bw - 2, 36)
    let px = bx + 15; for (const q of ch) { const s = q[0] + ' ', now = lt >= q[1] && lt < q[2] + 0.05; g.fillStyle = now ? GREEN : lt >= q[1] ? PAPER : '#5a5a5a'; g.fillText(s, px, by + 20); px += g.measureText(s).width } }
  // sound, mirroring the timeline below (the cuts are the orbit cut hook; the typed lines are labelBox's)
  sounds(t) { const P = (x) => (x - 960) / 1400
    for (let i = 0; i < 9; i++) { const t0 = 0.1 + i * 0.12, x = 110 + (i % 3) * 580 + 270; this.sfxOnce('mon' + i, t > t0, (S) => { S.glitch(0.12, 0.5); S.pop(0.8, P(x)) }) }
    CUTS.forEach((c, k) => { if (typeof c[1] === 'number') this.sfxOnce('br' + k, t > c[0] + 0.25, (S) => S.pop(0.8)) })
    this.sfxOnce('au', t > 1.8, (S) => S.land('neutral', P(1810))); this.sfxOnce('ca', t > 12.5, (S) => S.land('neutral', P(1810))) }
  draw(t) { this.sounds(t);
    const g = this.g; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, W, H)
    g.fillStyle = '#1b1b1b'; const off = (t * 9) % 40; for (let y = 0; y < H; y += 40) for (let x = -40; x < W; x += 40) g.fillRect(x + off, y, 2, 2)
    const [c, ci] = this.cutAt(t), P = this.plan(t)
    MON.forEach(([, tag], i) => { const [x, y, w, h] = mon(i), t0 = 0.1 + i * 0.12, u = ex(seg(t, t0, t0 + 0.4)); if (u <= 0) return
      const on = c[1] === i, flick = t < t0 + 0.45 && hash(i, Math.floor(t * 30)) < 0.45; g.globalAlpha = u * (flick ? 0.3 : 1)
      g.fillStyle = '#050505'; g.fillRect(x, y, w, h); const v = this.vid[P[i][0]]
      const cut = on && ROTO[P[i][0]] && this.vid[P[i][0] + '_cut'], cv = cut && this.vid[P[i][0] + '_cut']
      if (cv && cv.readyState >= 2) { this.cards(P[i][0], P[i][1], x, y + 22, w, h - 22, t); g.filter = 'saturate(0.6) contrast(1.08)'; g.drawImage(cv, x, y + 22, w, h - 22); g.filter = 'none' }
      else if (v && v.readyState >= 2) { g.filter = on ? 'saturate(0.55) contrast(1.06)' : 'saturate(0.25) contrast(1.05) brightness(0.75)'; g.drawImage(v, x, y + 22, w, h - 22); g.filter = 'none' }
      g.fillStyle = on ? 'rgba(84,212,131,0.05)' : 'rgba(84,212,131,0.08)'; g.fillRect(x, y + 22, w, h - 22)
      g.fillStyle = 'rgba(0,0,0,0.18)'; for (let s = y + 22; s < y + h; s += 4) g.fillRect(x, s, w, 1.5)
      if (on && WORDS[P[i][0]]) this.subtitle(P[i][0], P[i][1], x, y, w, h)
      g.fillStyle = on ? GREEN : '#1e1e1e'; g.fillRect(x, y, w, 22); this.text(tag, x + 10, y + 11, 12, on ? '#0c0c0c' : SOFT, 700)
      g.fillStyle = Math.floor(t * 2) % 2 ? '#ff4d4d' : '#5a1f1f'; g.beginPath(); g.arc(x + w - 70, y + 11, 4, 0, 7); g.fill(); this.text(`0${Math.floor(t)}:${String(Math.floor((t % 1) * 30)).padStart(2, '0')}`, x + w - 10, y + 11, 12, on ? '#0c0c0c' : MUTED, 400, 'right')
      g.strokeStyle = on ? GREEN : STEEL; g.lineWidth = on ? 2.5 : 1.5; g.strokeRect(x, y, w, h); if (on) this.brackets(x - 10, y - 10, w + 20, h + 20, 18, seg(t, c[0], c[0] + 0.25), GREEN)
      // the fact for this cut, typed on as a label over the bottom of the monitor
      if (on) { this.labelBox(c[3], x + 14, y + 46, 16, c[0] + 0.1, t, 'left', 700, 70); this.labelBox(c[4], x + 14, y + 76, 20, c[0] + 0.25, t, 'left', 700, 60) }
      g.globalAlpha = 1 })
    // section tags and the closing line
    const country = c[1] === null || c[1] === 'wide' ? null : CLIPS.indexOf(c[2]) < 7 ? 'AUSTRALIA' : 'CANADA'
    this.text('DECEMBER 2026 · AI-ASSISTED ATTACKS', 110, 70, 18, MUTED, 700); if (country) this.text(country, 1810, 70, 18, GREEN, 700, 'right')
    if (c[1] === 'wide') { this.labelBox('Australia and Canada, December 2026', 960, 470, 34, c[0] + 0.3, t, 'center', 700); this.labelBox('AI is speeding up the attacks', 960, 530, 44, c[0] + 0.9, t, 'center', 700) }
  }
}
