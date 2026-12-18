// The platforms scene: which services the exposed credentials were for. FUI style (the orbit scene's tilt camera and cut
// list): a hub of the 84 high-severity secrets wired to a tile per platform, each with its mark, key count and app count,
// lighting up largest first; a bar strip along the bottom; tilted close-ups read the biggest ones, then a wide tilt.
// Data from CyberKit data/cyberkit.db (2026-12-18), secrets grouped by kind: [label, logo, keys, apps]. These are
// credentials found in the installers; nothing here says any key was used or still works. Marks from Simple Icons
// (CC0); where Simple Icons has none, the name is set in type instead of a guessed mark.
import { OrbitShot } from './orbit.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', STEEL = '#484848'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
const PL = [['MongoDB', 'mongodb', 30, 4], ['Box', 'box', 18, 9], ['Google Gemini', 'googlegemini', 11, 4], ['CircleCI', 'circleci', 5, 1],
  ['GitHub', 'github', 4, 2], ['Aiven', null, 3, 2], ['Docker Hub', 'docker', 2, 2], ['GitLab', 'gitlab', 2, 2], ['Postgres', 'postgresql', 2, 1],
  ['ElevenLabs', 'elevenlabs', 1, 1], ['Google Cloud', 'googlecloud', 1, 1], ['MaxMind', null, 1, 1], ['Privacy', null, 1, 1], ['protocols.io', null, 1, 1],
  ['Shortcut', 'shortcut', 1, 1], ['T.LY', null, 1, 1]]
const HUB = [760, 520]
// tiles: the first eight big, in a ring of two arcs; the rest small along the right
const tile = (i) => i < 8 ? [[300, 170], [560, 120], [1000, 120], [1260, 170], [300, 860], [560, 910], [1000, 910], [1260, 860]][i].concat([230, 150])
  : [1560, 150 + (i - 8) * 100, 300, 84]

export class PlatformsShot extends OrbitShot {
  constructor() { super(); this.dur = 10.8; this.marks = {}
    this.ready = Promise.all([this.ready, ...PL.filter((p) => p[1]).map(([, f]) => new Promise((res) => { const im = new Image(); im.onload = () => { this.marks[f] = this.tint(im, true); res() }; im.onerror = res; im.src = `/logos/platforms/${f}.svg` }))]) }
  shotAt(t) { const T = (i, dx = 0, dy = 0) => () => { const [x, y, w, h] = tile(i); return [x + w / 2 + dx, y + h / 2 + dy] }
    const S = [
      [0.0, null],
      [2.3, { at: T(0), rot: [-0.9, -0.3], dir: [0.22, -0.05], d: 0.19 }],                 // MongoDB 30 keys, 4 apps
      [3.4, { at: T(1), rot: [-0.85, 0.32], dir: [-0.2, -0.06], d: 0.19 }],                // Box 18, 9 apps
      [4.5, { at: T(3), rot: [-0.95, -0.26], dir: [0.16, -0.08], d: 0.19 }],               // CircleCI
      [5.6, { at: T(7), rot: [-0.82, 0.36], dir: [-0.22, -0.05], d: 0.19 }],               // GitLab
      [6.7, { at: () => [HUB[0] + 40, HUB[1]], rot: [-0.9, -0.36], dir: [0.24, -0.04], d: 0.17 }], // the hub: 84 high
      [7.8, { at: () => [930, 520], rot: [-0.8, -0.36], dir: [0.18, -0.06], d: 0.66, wide: true }]]
    let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k][0]) i = k; return [S[i][1], t - S[i][0], i, (S[i + 1] ? S[i + 1][0] : this.dur) - S[i][0]] }
  // sound, mirroring the timeline below: hub lands and counts to 84; wires run out; each tile flickers on, its brackets lock,
  // its key count runs and lands; the bar strip rises; captions
  sounds(t) { const E = (u) => { u = Math.min(1, Math.max(0, u)); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }, P = (x) => (x - 960) / 1400
    this.sfxOnce('hub', t > 0.2, (S) => S.impact(0.5)); this.sfxCount('hubn', Math.round(84 * E((t - 0.5) / 1.3))); this.sfxOnce('hubd', t >= 1.8, (S) => S.land('bad', P(760)))
    for (let i = 0; i < 16; i++) { const t0 = 1.0 + i * 0.09, cx = i < 8 ? [415, 675, 1115, 1375][i % 4] : 1710
      this.sfxOnce('w' + i, t > 0.6 + i * 0.09, (S) => S.tick(0.6))
      this.sfxOnce('tl' + i, t > t0, (S) => { S.pop(1, P(cx)); S.glitch(0.06, 0.4) }); this.sfxOnce('lk' + i, t >= t0 + 0.3, (S) => S.tick())
      this.sfxOnce('kd' + i, t >= t0 + 1.0, (S) => S.land(i < 5 ? 'bad' : 'neutral', P(cx))) }
    for (let i = 0; i < 16; i++) this.sfxOnce('bar' + i, t > 1.4 + i * 0.05, (S) => S.tick(0.7))
    this.sfxOnce('cap', t > 2.0, (S) => S.pop(0.7)) }
  draw(t) { this.sounds(t);
    const g = this.g; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, W, H)
    g.fillStyle = '#1b1b1b'; const off = (t * 9) % 40; for (let y = 0; y < H; y += 40) for (let x = -40; x < W; x += 40) g.fillRect(x + off, y, 2, 2)
    // wires from the hub to each tile, drawing out largest first, packets running out along them
    PL.forEach((p, i) => { const [x, y, w, h] = tile(i), tx = i < 8 ? x + w / 2 : x, ty = i < 8 ? (y < HUB[1] ? y + h : y) : y + h / 2, t0 = 0.6 + i * 0.09, u = ease(seg(t, t0, t0 + 0.5))
      if (u <= 0) return; g.strokeStyle = i < 5 ? 'rgba(84,212,131,0.55)' : 'rgba(174,174,174,0.3)'; g.lineWidth = i < 5 ? 1.6 : 1; g.beginPath(); g.moveTo(HUB[0], HUB[1]); g.lineTo(HUB[0] + (tx - HUB[0]) * u, HUB[1] + (ty - HUB[1]) * u); g.stroke()
      if (u >= 1) for (let q = 0; q < Math.min(4, Math.ceil(p[2] / 6)); q++) { const k = (t * 0.6 + q / 4 + i * 0.13) % 1; g.fillStyle = GREEN; g.fillRect(HUB[0] + (tx - HUB[0]) * k - 2, HUB[1] + (ty - HUB[1]) * k - 2, 4, 4) } })
    // the hub
    const hu = seg(t, 0.2, 0.9); this.arc(HUB[0], HUB[1], 120, hu, true, t, GREEN, 1.4, 0.6); this.arc(HUB[0], HUB[1], 86, hu, false, t, PAPER, 1, 0.35)
    const pc = (t * 0.8) % 1; this.ring(HUB[0], HUB[1], 30 + pc * 130, GREEN, (1 - pc) * 0.4 * hu, 1.4)
    g.fillStyle = GREEN; g.beginPath(); g.arc(HUB[0], HUB[1], 12 * back(seg(t, 0.2, 0.5), 3), 0, 7); g.fill()
    if (hu > 0.4) { const n = Math.round(84 * ease(seg(t, 0.5, 1.8))); this.text(String(n), HUB[0] + 32, HUB[1] - 14, 40, PAPER, 700); this.text('high-severity secrets', HUB[0] + 34, HUB[1] + 18, 15, MUTED); this.text('found in the installers', HUB[0] + 34, HUB[1] + 38, 15, MUTED) }
    // the tiles
    PL.forEach(([name, f, keys, apps], i) => { const [x, y, w, h] = tile(i), t0 = 1.0 + i * 0.09, u = ex(seg(t, t0, t0 + 0.35)); if (u <= 0) return
      const fl = t < t0 + 0.35 && hash(i, Math.floor(t * 30)) < 0.4 ? 0.35 : 1; g.globalAlpha = u * fl; const big = i < 8, hot = i < 5
      g.fillStyle = 'rgba(14,17,15,0.95)'; g.fillRect(x, y, w, h); g.strokeStyle = hot ? GREEN : STEEL; g.lineWidth = 1.5; g.strokeRect(x, y, w, h)
      this.brackets(x - 6, y - 6, w + 12, h + 12, 12, seg(t, t0, t0 + 0.3), hot ? GREEN : STEEL)
      const m = f && this.marks[f], ms = big ? 54 : 40, mx = x + 16, my = big ? y + 18 : y + (h - ms) / 2
      if (m) g.drawImage(m, mx, my, ms, ms); else { g.strokeStyle = MUTED; g.lineWidth = 1; g.setLineDash([3, 4]); g.strokeRect(mx, my, ms, ms); g.setLineDash([]); this.text(name.slice(0, 2).toUpperCase(), mx + ms / 2, my + ms / 2 + 1, big ? 20 : 15, SOFT, 700, 'center') }
      const tx = big ? x + 16 : x + 16 + ms + 14; this.text(name, big ? x + 16 + ms + 14 : tx, big ? y + 45 : y + 26, big ? 22 : 17, PAPER, 700)
      const kn = Math.round(keys * ease(seg(t, t0 + 0.2, t0 + 1.0)))
      if (big) { this.text(String(kn), x + 16, y + h - 36, 38, hot ? GREEN : PAPER, 700); this.text(keys === 1 ? 'key' : 'keys', x + 16 + this.tw(String(kn), 38, 700) + 10, y + h - 30, 15, MUTED)
        this.text(`in ${apps} app${apps > 1 ? 's' : ''}`, x + w - 16, y + h - 30, 15, SOFT, 400, 'right') }
      else this.text(`${kn} key · ${apps} app`, tx, y + 54, 14, MUTED)
      g.globalAlpha = 1 })
    // the bar strip: all sixteen, sized by keys, plus the low-severity URI credentials
    const bx = 1040, by = 780; PL.forEach(([, , keys], i) => { const u = ex(seg(t, 1.4 + i * 0.05, 1.9 + i * 0.05)); g.fillStyle = i < 5 ? GREEN : STEEL; g.fillRect(bx + i * 26, by - Math.min(160, keys * 4.5) * u, 18, Math.min(160, keys * 4.5) * u) })
    if (t > 2.0) { this.text('high severity, by platform', bx, by + 20, 13, MUTED); this.text('+ 154 low-severity URI credentials, 11 apps', bx, by + 40, 13, MUTED); this.text('keys held back', bx, by + 60, 13, GREEN) }
  }
}
