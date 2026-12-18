// 8. The reveal (ported from scripts/buildReveal.jsx): out of black, the CheatingKit wordmark builds letter by letter out of
// scrambling 1-bit glyphs, a field of glyphs flickering round it; one hit (the site's green square lands, everything jolts);
// the wordmark rises and shrinks for the title, the hero h1 in two lines; then a hard cut to the footer mark.
// In the site's style (cheatingkit-frontend site.css): OpenTUI Mono Bold, letter-spacing -.06em / -.08em, paper on ink, --accent.
import { comp, rect, text, sfx } from '../api.js'
export const ASSETS = []
const INK = [0.047, 0.047, 0.047], PAPER = [0.98, 0.98, 0.98], MID = [0.42, 0.42, 0.42], GREEN = [0.329, 0.831, 0.514], MONOB = 'OpenTUI Mono Bold', MONOR = 'OpenTUI Mono'
const GLYPH = '\u2588\u2593\u2592\u2591#/\\<>=+*%', FPS = 30
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const bez = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 4)   // cubic-bezier(.2,.8,.2,1), the site's ease
const mono = (c, n, s, x, y, size, col, font, track, just) => { const L = text(c, n, s, x, y, size, col, font, just); L.text.tracking = (track / 1000) * size; return L }

export function build() {
  const BUILD = 0.55, HIT = 1.75, TITLE = 2.45, END = 4.9, DUR = 7.2
  const WORD = 'cheatingkit', WS = 236, WT = -60, ADV = WS * (0.6 + WT / 1000), WX = 960 - (ADV * WORD.length) / 2, WY = 540 + WS * 0.36
  const M = comp('REVEAL · master', 1920, 1080, DUR, INK); rect(M, 'ink', 960, 540, 1920, 1080, INK)
  // the wordmark as a group: it jolts on the hit, then rises and shrinks (about the centre) to make room for the title
  const grp = (t) => { const u = bez((t - TITLE + 0.05) / 0.55), k = 1 - 0.62 * u, d = t - HIT, j = d > 0 && d < 0.4 ? Math.exp(-d * 9) : 0
    return [960 + 16 * j * Math.sin(d * 95), 540 - 250 * u + 10 * j * Math.cos(d * 80), k] }
  const inGroup = (L, x, y) => { L.position.expression = (t) => { const g = grp(t); return [g[0] + (x - 960) * g[2], g[1] + (y - 540) * g[2]] }; L.scale.expression = (t) => { const k = grp(t)[2] * 100; return [k, k] }; L.opacity.expression = (t) => (t < END ? 100 : 0) }
  // each letter scrambles through glyphs (a new one every 2 frames) until it lands; a paper tile flickers behind it, then drops
  for (let i = 0; i < WORD.length; i++) {
    const x = WX + i * ADV, a = BUILD + i * 0.045, b = BUILD + 0.42 + i * 0.07
    const tile = rect(M, 'tile ' + i, x + 4 + (ADV - 8) / 2, WY - WS * 0.74 + (WS * 0.86) / 2, ADV - 8, WS * 0.86, PAPER); tile.opacity.expression = (t) => (t < a - 4 / FPS || t >= b ? 0 : rnd(i * 13 + Math.floor(t * FPS / 2) * 3) < 0.45 ? 100 : 0)
    const L = mono(M, 'wordmark ' + WORD[i], WORD[i], x, WY, WS, PAPER, MONOB, WT); L.text.str.expression = (t) => (t < a ? ' ' : t >= b ? WORD[i] : GLYPH[Math.floor(rnd(i * 31 + Math.floor(t * FPS / 2)) * GLYPH.length)])
    inGroup(L, x, WY); const o = L.opacity.fn; L.opacity.expression = (t) => o(t) }
  // a field of glyphs round it that flickers and scrambles, and is gone on the hit
  for (let i = 0, n = 0; i < 46; i++) { const gx = 120 + rnd(i * 3.1) * 1680, gy = 120 + rnd(i * 5.7) * 840; if (Math.abs(gy - 540) < 190 && Math.abs(gx - 960) < 760) continue
    const t0 = BUILD - 0.2 + rnd(i) * 0.4, g = mono(M, 'glyph ' + n++, GLYPH[i % GLYPH.length], gx, gy, 34, i % 5 ? MID : GREEN, MONOR, 0)
    g.text.str.expression = (t) => GLYPH[Math.floor(rnd(i * 11 + Math.floor(t * FPS / 3)) * GLYPH.length)]; g.opacity.expression = (t) => (t < t0 || t >= HIT ? 0 : rnd(i + Math.floor(t * FPS / 3) * 0.7) < 0.6 ? 100 : 0) }
  // the hit: the site's green square lands after the last letter
  const sqx = WX + ADV * WORD.length + 14 + 13, sqy = WY - 26 + 13, dot = rect(M, 'accent square', sqx, sqy, 26, 26, GREEN); inGroup(dot, sqx, sqy); dot.opacity.expression = (t) => (t >= HIT && t < END ? 100 : 0)
  // the title: the hero h1, two lines, rising in one after the other
  ;['Stop your subscriptions', 'from saying no.'].forEach((s, i) => { const y = 560 + i * 120, at = TITLE + 0.15 + i * 0.12, L = mono(M, 'title ' + (i + 1), s, 960, y, 112, PAPER, MONOB, -80, 'c')
    L.position.expression = (t) => [960, y + 18 * (1 - bez((t - at) / 0.5))]; L.opacity.expression = (t) => (t >= END ? 0 : 100 * bez((t - at) / 0.35)) })
  // CheatingKit: a hard cut to the footer mark, across the frame, slowly pushing in
  const big = mono(M, 'footer mark', WORD, 940, 600, 280, PAPER, MONOB, -60, 'c'), bsq = rect(M, 'footer square', 940 + (280 * 0.54 * WORD.length) / 2 + 14 + 15, 600 - 30 + 15, 30, 30, GREEN)
  ;[big, bsq].forEach((L) => { const p = L.position.v; L.opacity.expression = (t) => (t >= END ? 100 : 0); L.anchor.setValue([0, 0]); L.position.expression = (t) => { const k = 1 + 0.04 * Math.max(0, (t - END) / (DUR - END)); return [960 + (p[0] - 960) * k, 540 + (p[1] - 540) * k] }; L.scale.expression = (t) => { const k = 100 + 4 * Math.max(0, (t - END) / (DUR - END)); return [k, k] } })
  // sound: a pop as the square lands, a whoosh as the title rises, a click on the cut to the footer mark
  sfx(M, 'pop', HIT, 0.25, 0, 0.9); sfx(M, 'whoosh', TITLE, 0.45, 0, 0.5); sfx(M, 'click', END, 0.32, 0, 0.7)
  M.markers = [[0, 'black'], [BUILD, 'the wordmark builds'], [HIT, 'the hit'], [TITLE, 'the title'], [END, 'CheatingKit']]
  return M
}
