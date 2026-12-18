// Cutaway 3: Log on ourselves, in Log Map's own look (as the Log launch video, .buzz/OUTBOX/logGlassEffectCraft, does it):
// the dark map with its dot clusters, "Ask Log" clicked, "claude usage" typed, the results drop down, then the map clears and
// the real Log cards (the log Map card kit, rendered with our DMs: tools/part1_logcards.mjs) fly out across the frame.
import { Prop, image } from '../engine.js'
import { whoosh, G, WHITE, FONT, FONTB, comp, rect, dot, text, span, typeOn, sfx, typing } from '../api.js'
const CARDS = ['usage', 'msgs', 'diss', 'buzz', 'ran', 'db']
export const ASSETS = CARDS.map((n) => `expo3d/public/part1/logmap/ours/${n}.png`)
const BG = [0.067, 0.071, 0.086], PILL = [0.11, 0.118, 0.133], EDGE = [0.24, 0.25, 0.27], DIMT = [0.62, 0.64, 0.68], DOT = [0.86, 0.88, 0.92]

export function build() {
  const ASK = 0.7, TYPE0 = 1.0, Q = 'claude usage', CPS = 16, TYPED = TYPE0 + Q.length / CPS, RES = TYPED + 0.2, CLEAR = RES + 1.3, CARD0 = CLEAR + 0.25, DUR = CARD0 + 0.16 * CARDS.length + 1.4
  G.K = 1; G.DX = G.DY = 0
  const D = comp('log map · ours', 1920, 1080, DUR, BG); rect(D, 'canvas', 960, 540, 1920, 1080, BG)
  // the map: dot clusters (golden-angle fill), each breathing a little, with Log's grey pills
  const MAP = []
  const cluster = (name, cx, cy, r, n, label, lx, ly) => { const L = D.add('shape', 'cluster ' + name), pts = []
    for (let i = 0; i < n; i++) { const a = i * 2.39996, d = r * Math.sqrt((i + 0.5) / n); pts.push([Math.cos(a) * d, Math.sin(a) * d, 1.9 + ((i * 7) % 5) * 0.25]) }
    L.shape = { type: 'dots', points: pts, fill: DOT }; L.position.setValue([cx, cy]); L.opacity.setValue(80); const ph = cx * 0.01; L.scale.expression = (t) => { const s = 100 + 2.2 * Math.sin(t * 1.3 + ph); return [s, s] }; MAP.push(L)
    if (label) MAP.push(...pill(label, lx ?? cx, ly ?? cy + r + 22)) }
  const pill = (s, x, y) => { const w = s.length * 7.4 + 26; return [rect(D, 'pill ' + s, x, y, w, 26, PILL, EDGE, 13, 1), text(D, 'pill text ' + s, s, x, y + 5, 13, DIMT, FONT, 'c')] }
  cluster('work', 1010, 430, 120, 420, 'Work', 1060, 470); cluster('content', 760, 300, 46, 70, 'Content creation', 760, 248); cluster('video', 690, 520, 40, 55, 'Video work', 690, 520)
  cluster('a', 1210, 560, 30, 34); cluster('b', 1120, 660, 26, 26); cluster('c', 1240, 330, 18, 14); cluster('d', 640, 690, 10, 6); cluster('e', 1000, 700, 12, 8)
  MAP.push(...pill('Where you are with @deepman', 1150, 250), ...pill('Talked about', 860, 650), ...pill('Where you are with @mattk', 700, 730))
  for (let i = 0; i < 4; i++) MAP.push(dot(D, 'rail ' + i, 60, 300 + i * 26, 14, null, DIMT, 1.5))
  const all = pill('All', 960, 110); MAP.push(...all)
  span(MAP, 0, CLEAR); MAP.forEach((L) => { L.opacity.keys = null; const o = L.opacity.v; L.opacity.expression = (t) => o * Math.max(0, Math.min(1, 1 - (t - CLEAR) / 0.35)) })
  // Ask Log, clicked: it widens into the search field and the query types in
  const bar = rect(D, 'ask', 960, 880, 200, 42, PILL, EDGE, 21, 1); bar.shape.size = new Prop([200, 42]); bar.shape.size.setValueAtTime(ASK, [200, 42]); bar.shape.size.setValueAtTime(ASK + 0.25, [460, 42]); bar.shape.size.ease(0)
  span(text(D, 'ask text', 'Ask Log', 960, 886, 15, DIMT, FONT, 'c'), 0, ASK + 0.05)
  const q = text(D, 'query', Q, 750, 886, 15, WHITE, FONT); typeOn(q, TYPE0, CPS); span(q, TYPE0)
  span(text(D, 'placeholder', '\u2014 Search', 760 + 6 + Q.length * 7.6, 886, 15, DIMT, FONT), TYPED, CLEAR)
  const knob = dot(D, 'send', 1172, 880, 24, WHITE); span(knob, ASK + 0.2)
  const caret = rect(D, 'caret', 750, 881, 2, 18, WHITE); caret.position.expression = (t) => [750 + Math.min(Q.length, Math.max(0, Math.floor((t - TYPE0) * CPS))) * 7.6 + 2, 881]; caret.opacity.expression = (t) => (t > ASK + 0.2 && t < CLEAR ? (Math.floor(t * 2.4) % 2 ? 0 : 100) : 0)
  ;[bar, q, knob, caret].forEach((L) => { L.outPoint = CLEAR + 0.3; const f = L.opacity.fn, o = L.opacity.v; L.opacity.expression = (t) => (f ? f(t) : o) * Math.max(0, Math.min(1, 1 - (t - CLEAR) / 0.3)) })
  // the results drop down above the field
  const ROWS = [['Talked with deepman', 'why is my claude usage at 100%', [0.36, 0.42, 0.95]], ['Same channel', 'i used it like twice', [0.86, 0.88, 0.92]], ['deepman said', 'it says 847 messages', [0.36, 0.42, 0.95]], ['You promised deepman', 'stop using my claude', [0.86, 0.88, 0.92]]]
  const panel = [rect(D, 'results', 960, 760, 460, 190, [0.09, 0.095, 0.11], EDGE, 14, 1)]
  ROWS.forEach(([a, b, col], i) => { const y = 690 + i * 44; panel.push(rect(D, 'row icon ' + i, 752, y + 4, 14, 14, col, null, 3), text(D, 'row title ' + i, a, 770, y, 13, WHITE, FONTB), text(D, 'row sub ' + i, b, 770, y + 17, 12, DIMT, FONT), text(D, 'row time ' + i, '2w ago', 1170, y, 11, DIMT, FONT, 'r')) })
  panel.forEach((L) => { L.inPoint = RES; L.outPoint = CLEAR + 0.3; L.opacity.expression = (t) => 100 * Math.min(1, (t - RES) / 0.12) * Math.max(0, Math.min(1, 1 - (t - CLEAR) / 0.3)) })
  // the map clears and the cards fly out across the frame, each landing on its spot
  const chip = pill('All \u203a \u201cclaude usage\u201d 6', 960, 110); chip.forEach((L) => { L.inPoint = CLEAR })
  const SPOTS = [[560, 360, -3], [960, 330, 2], [1360, 370, -2], [600, 720, 2], [1000, 700, -1], [1390, 740, 3]]
  CARDS.forEach((n, i) => { const im = image(`expo3d/public/part1/logmap/ours/${n}.png`), L = D.addSource(im, 'card ' + n), [x, y, rot] = SPOTS[i], at = CARD0 + i * 0.16, s0 = (340 / im.width) * 100
    L.inPoint = at; L.position.expression = (t) => { const u = Math.min(1, (t - at) / 0.45), e = 1 - Math.pow(1 - u, 4); return [960 + (x - 960) * e, 600 + (y - 600) * e + 8 * Math.sin(t * 1.1 + i)] }
    L.scale.expression = (t) => { const u = Math.min(1, (t - at) / 0.45), e = 1 - Math.pow(1 - u, 3), s = s0 * (0.25 + 0.75 * e) * (1 + 0.012 * Math.max(0, t - at)); return [s, s] }
    L.rotation.expression = (t) => rot * Math.min(1, (t - at) / 0.45) + 0.6 * Math.sin(t * 0.9 + i); L.opacity.expression = (t) => 100 * Math.min(1, (t - at) / 0.12) })
  // the frame: a slow push on the map, then on the cards
  const M = comp('LOG SEARCH · master', 1920, 1080, DUR, [0, 0, 0]), S = M.addSource(D, 'log map'); S.position.setValue([960, 540])
  S.scale.expression = (t) => { const s = t < CLEAR ? 112 + 5 * (t / CLEAR) : 100 + 4 * ((t - CLEAR) / (DUR - CLEAR)); return [s, s] }; S.anchor.expression = (t) => (t < CLEAR ? [960, 700] : [960, 540])
  const vg = rect(M, 'soft edges', 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); vg.opacity.setValue(45); vg.blur = 190
  // sound: the click on Ask Log, typing, a pop as the results land, a whoosh as the map clears, a pop for each card
  sfx(M, 'click', ASK, 0.32, 0, 0.8); typing(M, TYPE0, TYPED - TYPE0, 0.7); sfx(M, 'pop', RES, 0.25, 0, 0.6); whoosh(M, CLEAR + 0.12, 0.35, 0.7); CARDS.forEach((_, i) => sfx(M, 'pop', CARD0 + i * 0.16 + 0.3, 0.25, 0, 0.45))
  M.markers = [[0, 'the map'], [ASK, 'Ask Log'], [RES, 'results'], [CLEAR, 'the cards']]
  return M
}
