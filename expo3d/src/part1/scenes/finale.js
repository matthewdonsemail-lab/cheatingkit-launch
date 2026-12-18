// 8. The end: three cards in Impact on black, each word slamming in on its own impact (as "3 WEEKS LATER" does):
// "WE RAISED $0 FROM Y COMBINATOR", "WE DONT REALLY CARE", "WE MADE A NEW OPENSOURCE TOOL". On the last word the craziest
// part of the 5th Symphony crashes in (the coda, public/part1/sfx/beethoven_crazy: full for 5 s, then a low-pass sweeping it
// down to a muffle over 6 s); as it goes under, the title: "INTRODUCING" / "CHEATINGKIT" / "BY THE CREATORS OF LISTENINGKIT".
import { G, comp, rect, text, textWidth, sfx } from '../api.js'
export const ASSETS = []
const PAPER = [0.98, 0.98, 0.98], GREEN = [0.329, 0.831, 0.514], IMP = 'Impact'
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))

// one card: lines of words, sized to fill the frame, each word slamming in at its time (in the card's own time)
function card(name, lines, times, dur, colorOf = () => PAPER) {
  const c = comp(name, 1920, 1080, dur), maxW = 1720, sizes = lines.map((l) => Math.min(330, (maxW / textWidth(l.join(' '), 100, IMP)) * 100)), SZ = Math.min(...sizes)
  const lh = SZ * 1.02, top = 540 - (lines.length * lh) / 2 + SZ * 0.84; let k = 0
  lines.forEach((words, li) => { const sp = textWidth(' ', SZ, IMP), ws = words.map((w) => textWidth(w, SZ, IMP)), total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1); let x = 960 - total / 2
    words.forEach((w, wi) => { const at = times[k++], cx = x + ws[wi] / 2, y = top + li * lh, L = text(c, 'word ' + w, w, cx, y, SZ, colorOf(w), IMP, 'c')
      L.anchor.setValue([0, -SZ * 0.36]); L.position.setValue([cx, y - SZ * 0.36])
      L.scale.expression = (t) => { const d = t - at, u = (d + 0.1) / 0.1, s = u < 1 ? 170 - 70 * ex(u) : 100 + 5 * Math.exp(-d * 10) * Math.cos(d * 42); return [s, s] }
      L.opacity.expression = (t) => (t >= at - 0.1 ? 100 : 0); x += ws[wi] + sp }) })
  return c
}

export function build() {
  G.K = 1; G.DX = G.DY = 0
  const CARDS = [[[['WE', 'RAISED', '$0'], ['FROM', 'Y', 'COMBINATOR']], 0.17, 0.95], [[['WE', 'DONT'], ['REALLY', 'CARE']], 0.2, 0.85], [[['WE', 'MADE', 'A', 'NEW'], ['OPENSOURCE', 'TOOL']], 0.16, 0.0]]
  let t = 0.15; const M = comp('FINALE · master', 1920, 1080, 30, [0, 0, 0]), hits = []
  CARDS.forEach(([lines, gap, hold], i) => { const n = lines.flat().length, times = lines.flat().map((_, j) => 0.12 + j * gap), len = times[n - 1] + 0.25 + hold
    const C = card('finale card ' + (i + 1), lines, times, len + (i === 2 ? 7 : 0)), L = M.addSource(C, 'card ' + (i + 1)); L.startTime = t; L.inPoint = t; L.outPoint = t + len + (i === 2 ? 6 : 0)
    times.forEach((x, j) => hits.push([t + x, j === n - 1 ? 0.9 : 0.55, j % 2 ? 0.3 : -0.3])); t += len })
  // the coda crashes in on the last word of card 3; the card shakes with it and pushes in while the music plays out at full
  // the coda crashes in with the first card and plays at full under all three; it starts to go under (the low-pass) 5 s in,
  // and the title lands 2 s into that. Card 3 shakes and pushes in from its last word until the title
  const CRASH = 0.05, LASTW = hits[hits.length - 1][0], c3 = M.layers.find((l) => l.name === 'card 3'), TITLE = Math.max(LASTW + 0.9, CRASH + 7.0)
  c3.outPoint = TITLE; c3.scale.expression = (tt) => { const s = 100 + 6 * Math.max(0, (tt - LASTW) / (TITLE - LASTW)); return [s, s] }
  c3.position.expression = (tt) => { const d = tt - LASTW, a = d > 0 ? 9 + 6 * Math.sin(d * 7.3) : 0; return [960 + a * Math.sin(d * 61), 540 + a * Math.cos(d * 53)] }
  // the title, as the music goes under: INTRODUCING, then CHEATINGKIT (big, in the site's green), then the credit
  const TL = comp('finale title', 1920, 1080, 8), parts = [['INTRODUCING', 150, 330, 0.0], ['CHEATINGKIT', 300, 620, 0.55], ['BY THE CREATORS OF LISTENINGKIT', 86, 790, 1.25]]
  parts.forEach(([s, sz, y, at]) => { const L = text(TL, s, s, 960, y, sz, s === 'CHEATINGKIT' ? GREEN : PAPER, IMP, 'c'); L.anchor.setValue([0, -sz * 0.36]); L.position.setValue([960, y - sz * 0.36])
    L.scale.expression = (tt) => { const d = tt - at, u = (d + 0.1) / 0.1, k = u < 1 ? 170 - 70 * ex(u) : 100 + 4 * Math.exp(-d * 9) * Math.cos(d * 40) + 0.6 * d; return [k, k] }
    L.opacity.expression = (tt) => (tt >= at - 0.1 ? 100 : 0) })
  const tl = M.addSource(TL, 'title'); tl.startTime = TITLE; tl.inPoint = TITLE; tl.outPoint = TITLE + 6.5
  M.duration = TITLE + 6.5
  // sound: a real hit per word (a trailer boom pack, footage/sfx/hits: 20 booms, short cuts), a different one each time; each
  // card's last word gets a long boom; the coda from the first frame; a hit per title line, the long one on CHEATINGKIT
  let hn = 0; hits.forEach(([at, g, pan]) => { hn++; const last = g > 0.8; sfx(M, (last ? 'hitL_' : 'hit_') + (((hn * 7) % 20) + 1), at, last ? 3.0 : 0.9, 0, last ? 0.95 : 0.7, { pan }) })
  sfx(M, 'beethoven_crazy', CRASH, 14, 0, 1.0); sfx(M, 'bassdrop', CRASH, 3.85, 0, 0.7)
  parts.forEach(([, , , at], i) => sfx(M, i === 1 ? 'hitL_3' : 'hit_' + (i === 0 ? 11 : 17), TITLE + at, i === 1 ? 4.0 : 1.2, 0, i === 1 ? 1.0 : 0.75))
  M.markers = [[0, 'we raised $0 (the coda crashes in)'], [CRASH + 5, 'the music goes under'], [TITLE, 'introducing cheatingkit']]
  return M
}
