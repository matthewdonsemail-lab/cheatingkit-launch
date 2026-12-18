// Beat 3b, decompile: "How we read a file", the CheatingKit site's binary explorer (CheatingKit-frontend
// src/components/visuals/BinaryExplorer.jsx) as a flat, straight-on comp in shot 10's style. A sample app that updates
// itself, no source code: the finished file's bytes in a hex grid on the left, a read head sweeping one part at a time
// (Header, Code, Imports, Text), the bytes it has read turning green; on the right the question for that part types in,
// then what it found, and the missing piece lights green. Same parts, questions and answers as the site.
import { FlatShot } from './flat.js'
import { Act1Shot } from './act1.js'
import { hash, clamp01 } from './look.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', MUTED = '#8c8c8c', INK = '#0c0c0c', F = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const seg = (t, a, b) => clamp01((t - a) / (b - a)), ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const typed = (s, t, at, cps = 30) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)))

const PARTS = [
  { name: 'Header', size: 32, seed: 'MZ', ask: 'What is it?', lines: [['Type', 'Windows app'], ['Built for', '64-bit PCs'], ['Job', 'Installs updates']] },
  { name: 'Code', size: 64, ask: 'What does it do?', lines: [['1', 'Download a file'], ['2', 'Run the file'], ['Missing', 'Nothing checks it first', true]] },
  { name: 'Imports', size: 32, seed: 'WININET.dll SHELL32.dll', ask: 'What does it lean on?', lines: [['WININET', 'Talks to the internet'], ['SHELL32', 'Starts programs'], ['Missing', 'Nothing that checks a signature', true]] },
  { name: 'Text', size: 64, seed: 'https://update.acme.example/latest', ask: 'What did they leave in?', lines: [['Address', 'update.acme.example/latest'], ['Option', '/silent'], ['Means', 'It can install with no prompt', true]] },
]
const EACH = 2.7, READ = 1.0
// the bytes: readable parts use their real characters, the rest repeatable filler (as the site does)
let st = 7
const BYTES = PARTS.flatMap(({ size, seed = '' }, part) => Array.from({ length: size }, (_, i) => { st = (st * 73 + 41) % 65521
  const v = i < seed.length ? seed.charCodeAt(i) : st % 5 === 0 ? 0 : st % 256; return { part, at: i / size, text: v.toString(16).padStart(2, '0').toUpperCase(), idle: st % 11 === 0 } }))

export class DecompileShot extends FlatShot {
  constructor() { super(); this.dur = PARTS.length * EACH + 0.3 }
  update(t) { const g = this.g, step = Math.min(PARTS.length - 1, Math.floor(t / EACH)), lt = t - step * EACH, head = lt / READ, P = PARTS[step]
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = INK; g.fillRect(0, 0, W, H)
    // the camera: a slow drift with a small punch on each new part, straight on
    const z = 1 + 0.025 * (1 - Math.exp(-lt / 0.25)) + 0.006 * lt, dx = Math.sin(t * 0.3) * 10 - 6 * t, dy = Math.cos(t * 0.27) * 6
    g.setTransform(z, 0, 0, z, W / 2 * (1 - z) + dx, H / 2 * (1 - z) + dy)
    // the faint dot grid every shot sits on
    g.fillStyle = '#1c1c1c'; for (let y = 20; y < H; y += 36) for (let x = 20; x < W; x += 36) g.fillRect(x, y, 2, 2)
    // title, top left
    this.labelBox('How we read a file.', 110, 120, 44, 0.1, t, 'left', 700, 30); this.text('a sample app that updates itself · no source code', 112, 180, 22, MUTED, 500)
    // the hex grid: 16 across; each part's bytes in their own run
    const X0 = 110, Y0 = 250, CW = 46, CH = 42
    BYTES.forEach((b, i) => { const x = X0 + (i % 16) * CW, y = Y0 + Math.floor(i / 16) * CH, read = b.part < step || (b.part === step && b.at <= head), edge = b.part === step && read && head < 1.05 && head - b.at < 0.08
      if (edge) { g.fillStyle = GREEN; g.fillRect(x - 4, y - 18, CW - 6, 34) }
      const col = edge ? INK : read ? (b.part === step ? GREEN : '#3d7a55') : b.idle && Math.floor(t * 3 + i) % 4 === 0 ? '#6a6a6a' : '#3a3a3a'
      g.font = `600 22px ${F}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(b.text, x, y) })
    // a bracket round the part being read, with its name
    const first = BYTES.findIndex((b) => b.part === step), last = first + P.size - 1, r0 = Math.floor(first / 16), r1 = Math.floor(last / 16), bu = ex(seg(lt, 0, 0.3))
    g.strokeStyle = PAPER; g.lineWidth = 2; const bx0 = X0 - 14, by0 = Y0 + r0 * CH - 26, bx1 = X0 + 16 * CW - 4, by1 = Y0 + r1 * CH + 22, L = 28 * bu
    for (const [x, y, sx, sy] of [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx0, by1, 1, -1], [bx1, by1, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * L, y); g.lineTo(x, y); g.lineTo(x, y + sy * L); g.stroke() }
    this.boxTag(bx1 - 8, by0 + 6, `${P.name.toUpperCase()} · ${P.size} BYTES`, seg(lt, 0.1, 0.5), true)
    // the arrow from the part being read to the question (shot 10's flow arrow)
    const ax0 = bx1 + 20, ay0 = (by0 + by1) / 2, ax1 = 1000, ay1 = 420, au = ease(seg(lt, 0.25, 0.75))
    if (au > 0) { const mx = ax0 + (ax1 - ax0) * au, my = ay0 + (ay1 - ay0) * au; g.strokeStyle = GREEN; g.lineWidth = 2; g.beginPath(); g.moveTo(ax0, ay0); g.lineTo(mx, my); g.stroke()
      if (au > 0.95) { const an = Math.atan2(ay1 - ay0, ax1 - ax0); g.fillStyle = GREEN; g.beginPath(); g.moveTo(ax1, ay1); g.lineTo(ax1 - 18 * Math.cos(an - 0.45), ay1 - 18 * Math.sin(an - 0.45)); g.lineTo(ax1 - 18 * Math.cos(an + 0.45), ay1 - 18 * Math.sin(an + 0.45)); g.closePath(); g.fill() } }
    // the part tabs, right top: the one being read in white with its progress bar
    PARTS.forEach((p, i) => { const x = 1020 + i * 190, y = 250, on = i === step; g.lineWidth = 2; g.strokeStyle = on ? PAPER : '#4a4a4a'; if (on) { g.fillStyle = PAPER; g.fillRect(x, y - 26, 176, 52) } else g.strokeRect(x, y - 26, 176, 52)
      this.text(p.name, x + 88, y + 1, 24, on ? INK : i < step ? GREEN : MUTED, 700, 'center'); if (on) { g.fillStyle = GREEN; g.fillRect(x, y + 30, 176 * clamp01(lt / EACH), 5) } })
    // the question, then the lines it found
    g.font = `700 64px ${F}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = PAPER; g.fillText(typed(P.ask, lt, 0.15, 34), 1020, 420)
    P.lines.forEach(([term, val, key], i) => { const at = READ * 0.55 + i * 0.45; if (lt < at) return; const y = 540 + i * 110, found = key && lt > at + 0.7, u = ex(seg(lt, at, at + 0.25))
      this.text(term.toUpperCase(), 1022, y - 30, 18, key ? GREEN : MUTED, 700)
      const vs = typed(val, lt, at + 0.1, 32); g.font = `600 40px ${F}`; const vw = g.measureText(val).width + 32
      if (found) { g.fillStyle = GREEN; g.fillRect(1010, y - 2, vw * ex(seg(lt, at + 0.7, at + 0.95)), 56) }
      g.globalAlpha = u; g.fillStyle = found ? INK : PAPER; g.fillText(vs, 1026, y + 27); g.globalAlpha = 1
      if (found && lt > at + 0.9) this.boxTag(1010 + vw + 8, y, 'FOUND', seg(lt, at + 0.9, at + 1.2), true) })
    g.setTransform(1, 0, 0, 1, 0, 0); this.tex.needsUpdate = true
    return { focus: 10, range: 1e6, bokeh: 0, flare: 0, cutAge: lt, cutIndex: step, invert: 0, tear: 0, final: false, expo: 0.5 * Math.max(0, 1 - lt / 0.12), block: clamp01((t - (this.dur - 0.6)) / 0.5) }
  }
}

// act 1's ctOS box tag (white box, letter-spaced type, a tail to the thing)
DecompileShot.prototype.boxTag = Act1Shot.prototype.boxTag
