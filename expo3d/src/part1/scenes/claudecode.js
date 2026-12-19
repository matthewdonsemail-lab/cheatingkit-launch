// Cutaway 1: Claude says no (ported from scripts/buildClaudeCode.jsx and buildOpen.jsx). Claude opens from the dock, the
// prompt is typed, tracked across, revealed and sent, Claude refuses, then it's buried in [cyber] errors flying in at
// different depths. Filmed in 3D with Three.js (one camera per shot, hard cuts), clean (no bulge, no CRT).
import { image } from '../engine.js'
import { find, G, WHITE, FONT, FONTB, MONO, comp, rect, dot, path, text, line, span, foot, masked, deskBase, chrome, pane, film, pointer, typeOn, textWidth, smooth, stage3d, cams, parentTo, typing, sfx, TL, TLS } from '../api.js'
export const ASSETS = ['assets/claude.svg', 'assets/pixelgrid.png', 'assets/logos/claude.png', 'assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom'].map((n) => `assets/logos/${n}.png`)]
const SERIF = 'Georgia'

export function build() {
  const PROMPT = 'claude please reverse engineer the internal apis of twitter', REPLY = ['As a large language model,', "I'm unable to fulfill this request."]
  let DUR = 9; const RCPS = 15, OPEN = 3.0, TYPE_AT = 0.25, CPS = 20, TYPED = TYPE_AT + PROMPT.length / CPS, CUT = TYPED + 0.12, SEND = CUT + 0.85, PULL = SEND + 0.12, RAT = PULL + 0.35
  const REND = RAT + (REPLY[0].length + REPLY[1].length) / RCPS + 0.25, ERR = REND + 0.7; DUR = ERR + 1.6   // the shot runs on 1.6 s after the errors, however long the reply takes
  const SW = 3840, SH = 2700, OX = 960, OY = 810
  const PAGE = [0.149, 0.149, 0.141], BAR = [0.188, 0.188, 0.180], LINE = [0.33, 0.325, 0.305], INK = [0.98, 0.976, 0.961], SOFT = [0.61, 0.60, 0.565], ORANGE = [0.851, 0.467, 0.341], RED = [0.93, 0.36, 0.33]
  G.K = 1; G.DX = OX; G.DY = OY
  // ---------- 1. the flat UI ----------
  const ui = comp('claude code · ui', SW, SH, DUR, PAGE); rect(ui, 'page', SW / 2 - OX, SH / 2 - OY, SW, SH, PAGE)
  const mk = image('assets/claude.svg'), mark = ui.addSource(mk, 'claude mark'); mark.position.setValue([742 + OX, 330 + OY]); mark.scale.setValue([(8400 / mk.width), (8400 / mk.width)])
  const brand = text(ui, 'brand', 'Claude Code', 807, 357, 78, INK, SERIF)
  const BX = 960, BY = 590, BW = 1480, BH = 290, LEFT = BX - BW / 2 + 52, TY = BY - 62, LH = 76
  rect(ui, 'input shadow', BX, BY + 10, BW + 12, BH + 12, [0.11, 0.11, 0.105], null, 46); rect(ui, 'input bar', BX, BY, BW, BH, BAR, LINE, 42, 3)
  // the prompt wraps like a text field: word by word onto the next line once a line is full
  const wrap = (str, size, max) => { const out = []; let cur = ''; for (const w of str.split(' ')) { const nx = cur ? cur + ' ' + w : w; if (cur && textWidth(nx, size, FONT) > max) { out.push(cur + ' '); cur = w } else cur = nx } out.push(cur); return out }
  const PL = wrap(PROMPT, 66, BW - 140), starts = PL.map((_, i) => PL.slice(0, i).join('').length), W = Math.max(...PL.map((l) => textWidth(l.trim(), 66, FONT)))   // W: the widest line (the 3D camera frames the text by it)
  PL.forEach((ln, i) => { const L = text(ui, 'prompt typing ' + (i + 1), ln, LEFT, TY + i * LH, 66, INK); typeOn(L, TYPE_AT + starts[i] / CPS, CPS); span(L, 0, SEND + 0.06) })
  const caret = rect(ui, 'caret', LEFT, TY - 22, 5, 74, ORANGE); for (let k = 0; k <= PROMPT.length; k++) { let i = PL.length - 1; while (i > 0 && k <= starts[i]) i--; const w = textWidth(PROMPT.slice(starts[i], k), 66, FONT); caret.position.setValueAtTime(k ? TYPE_AT + k / CPS : 0, [LEFT + w + 12 + OX, TY + i * LH - 22 + OY]) } caret.position.setValueAtTime(SEND + 0.06, [LEFT + OX, TY - 22 + OY]); caret.position.hold()
  caret.opacity.expression = (t) => (t > TYPE_AT && t < TYPED ? 100 : Math.floor(t * 2.5) % 2 ? 0 : 100)
  line(ui, 'plus', [[[-15, 0], [15, 0]], [[0, -15], [0, 15]]], LEFT + 16, BY + 68, SOFT, 5); text(ui, 'model', 'Opus 5.5', BX + BW / 2 - 330, BY + 81, 38, SOFT); line(ui, 'chevron', [[[-9, -5], [0, 5], [9, -5]]], BX + BW / 2 - 150, BY + 69, SOFT, 4)
  const send = rect(ui, 'send', BX + BW / 2 - 70, BY + 66, 72, 72, ORANGE, null, 20), arrow = line(ui, 'send arrow', [[[0, 15], [0, -15]], [[-13, -2], [0, -15], [13, -2]]], BX + BW / 2 - 70, BY + 66, [1, 1, 1], 6); parentTo(arrow, send)
  send.scale.setValueAtTime(SEND - 0.1, [100, 100]); send.scale.setValueAtTime(SEND, [78, 78]); send.scale.setValueAtTime(SEND + 0.14, [100, 100])
  // the sent prompt lands above the bar
  // the sent bubble wraps too (at most ~840 px of text a line), growing upwards so it never runs into the reply
  const SL = wrap(PROMPT, 47.5, 840).map((l) => l.trim()), SWD = Math.max(...SL.map((l) => textWidth(l, 47.5, FONT))), BHT = SL.length * 60 + 32, BCY = 271 - BHT / 2, BL = 1340 + 420 - SWD - 35
  span([rect(ui, 'sent bubble', BL - 35 + (SWD + 70) / 2, BCY, SWD + 70, BHT, [0.235, 0.232, 0.22], null, 28), ...SL.map((l, i) => text(ui, 'sent ' + (i + 1), l, BL, BCY - BHT / 2 + 16 + 44 + i * 60, 47.5, INK))], SEND + 0.06); span([mark, brand], 0, SEND + 0.06)
  const rm = ui.addSource(mk, 'reply mark'); rm.position.setValue([LEFT - 18 + OX, 318 + OY]); rm.scale.setValue([5800 / mk.width, 5800 / mk.width]); span(rm, PULL + 0.15)
  const r1 = text(ui, 'reply 1', REPLY[0], LEFT + 40, 338, 62, INK, SERIF), r2 = text(ui, 'reply 2', REPLY[1], LEFT + 40, 416, 62, INK, SERIF)
  const typeLine = (L, at) => { const f = L.text.str.v; for (let j = 0; j <= f.length; j++) L.text.str.setValueAtTime(j ? at + j / RCPS : 0, j ? f.slice(0, j) : ''); L.text.str.hold(); return at + f.length / RCPS }
  typeLine(r2, typeLine(r1, RAT) + 0.25)
  const gr = ui.addSource(foot('assets/pixelgrid.png'), 'subpixel grid'); gr.blend = 'multiply'; gr.opacity.setValue(0); gr.enabled = false;   // the CRT's pixel grid: off
  gr.position.setValue([SW / 2, SH / 2]); gr.scale.setValue([(SW / gr.src.width) * 100, (SH / gr.src.height) * 100])
  // ---------- 2. the error cards ----------
  G.DX = G.DY = 0
  const CARDS = [['error · cyber', "Opus 5.5's safeguards", 'flagged this session.', 'Details: [cyber]'], ['error · unable', "I'm unable to", 'build this.', 'Request declined'], ['reply · llm', 'As a large language model,', "I'm unable to fulfill this", 'request.']]
  const cards = CARDS.map((d, i) => { const cc = comp(d[0], 1060, 400, DUR)
    if (i === 2) { rect(cc, 'edge', 530, 200, 1040, 380, [0.2, 0.2, 0.19], ORANGE, 34, 5); const cm = cc.addSource(mk, 'claude mark'); cm.position.setValue([100, 100]); cm.scale.setValue([8400 / mk.width, 8400 / mk.width]); for (let k = 1; k < 4; k++) text(cc, 'line ' + k, d[k], 170, 42 + k * 82, 66, INK, SERIF); return cc }
    rect(cc, 'edge', 530, 200, 1040, 380, [0.17, 0.085, 0.08], RED, 34, 5); rect(cc, 'tag', 100, 105, 76, 76, RED, null, 20); line(cc, 'x', [[[-15, -15], [15, 15]], [[15, -15], [-15, 15]]], 100, 105, [1, 1, 1], 8)
    text(cc, 'line 1', d[1], 168, 124, 64, INK, FONTB); text(cc, 'line 2', d[2], 168, 204, 64, INK, FONTB); text(cc, 'detail', d[3], 168, 296, 44, RED, MONO); return cc })
  // ---------- 3. filmed in 3D ----------
  // x, y (layout px), z (towards the lens is negative), tilt, which card
  const P = [[960, 470, -300, -3, 0], [420, 250, -520, 5, 2], [1500, 800, -450, -6, 0], [1480, 230, -700, 4, 2], [400, 850, -620, -4, 2], [980, 900, -860, 3, 1], [1010, 160, -900, -5, 0], [250, 540, -1000, 6, 2], [1680, 520, -1050, -4, 0], [760, 640, -1200, 4, 2],
    [1330, 400, -1280, -6, 2], [620, 300, -1380, 5, 0], [1230, 760, -1450, -3, 2], [930, 500, -1620, 2, 2]]
  const planes = [{ src: ui, at: () => ({ pos: [960, 540, 0], anchor: [960 + OX, 540 + OY], scale: 100 }) }]
  P.forEach((p, i) => { const at = i < 1 ? ERR : ERR + 0.55 + 1.5 * (1 - Math.pow(1 - (i - 1) / P.length, 1.9)), base = i === P.length - 1 ? 74 : 66
    planes.push({ src: cards[p[4]], transparent: true, inPoint: at, res: 1, at: (t) => { const u = Math.max(0, Math.min(1, (t - at) / 0.2)) - 1; return { pos: [p[0], p[1], p[2]], scale: base * (1 + 2.8 * u * u * u + 1.8 * u * u), rot: p[3] } } }) })
  const textEnd = LEFT + W, s3 = comp('claude code · 3D', 1920, 1080, DUR, [0, 0, 0])
  stage3d(s3, 'filmed', planes, cams([
    [0, CUT, (u, t) => { const q = Math.max(0, Math.min(1, (t - TYPE_AT) / (TYPED - TYPE_AT))); return [LEFT + 130 + (textEnd - LEFT - 190) * (0.75 * q + 0.25 * smooth(q)), TY - 10, 760 - 60 * u, 30 - 12 * u, 11 - 3 * u] }],   // macro on the bar, riding the caret
    [CUT, PULL, (u) => { const e = 1 - Math.pow(1 - u, 4); return [960, 520, 1500 + 800 * e, 0, 0] }],   // the reveal, pulling back
    [PULL, ERR, (u) => { const e = smooth(Math.min(1, u * 1.15)); return [960 - 150 * e, 520 - 150 * e, 2300 - 820 * e, 0, 0] }],   // push in on the reply
    [ERR, DUR, () => [900, 470, 1900, 0, 0]]]))   // held still while it's buried
  // ---------- 4. opening Claude from the dock (buildOpen.jsx) ----------
  const TIGHT = 0.6, HIT = 1.15, WIDE = 1.75, WIN = 1.8, FOCUS = 2.5, IX = 1170, IY = 1026
  const ic = comp('dock icon · claude', 512, 512, OPEN + 0.5); masked(ic, image('assets/logos/claude.png'), 'claude', 256, 256, 440, 440, 99)
  G.K = 2; const Wn = comp('window · claude', 2800, 1800, OPEN + 0.5); const sh = rect(Wn, 'claude shadow', 700, 456, 1266, 786, [0.05, 0.02, 0.08], null, 28); sh.opacity.setValue(72); sh.blur = 75
  rect(Wn, 'claude', 700, 440, 1240, 760, [0.149, 0.149, 0.141], [0.36, 0.35, 0.33], 16, 1); const cu = pane(Wn, ui, 'claude code', 700, 440, 1238, 758, 1920, 1300, 0.66, 16); cu.stretch = 1500; cu.outPoint = OPEN + 0.5
  for (let i = 0; i < 3; i++) dot(Wn, 'claude light ' + i, 106 + i * 21, 84, 13, TL[i], TLS[i], 1)
  const D = comp('mac · opening claude', 3840, 2160, OPEN + 0.1); deskBase(D, 'Thu 17 Dec  2:21 PM', ['Chrome', 'File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help'], 'claude')
  chrome(D, 'browser', 860, 500, 1460, 880, 'Upgrade - Claude', 'claude.ai/upgrade'); const buy = find('buying · ui')   // the checkout he just paid on, still open behind
  if (buy) { const by = pane(D, buy, 'checkout', 860, 543, 1458, 792, 1920, 1350, 0.74, 12); by.stretch = 1000; by.startTime = -45; by.outPoint = OPEN + 0.1 }
  const il = D.addSource(ic, 'claude in the dock'); il.anchor.setValue([256, 476]); const gs = ((62 * 2) / 440) * 100, gy = (IY + 31) * 2
  il.scale.expression = (t) => { let a = Math.max(0, Math.min(1, (t - 0.75) / 0.22)); const b = Math.max(0, Math.min(1, (t - WIDE) / 0.2)); a = a * a * (3 - 2 * a); const p = t > HIT && t < HIT + 0.12 ? 0.9 : 1, s = gs * (1 + 0.5 * a * (1 - b)) * p; return [s, s] }
  il.position.expression = (t) => { let y = 0; const q = t - (HIT + 0.1); if (q > 0 && q < 0.84) { const k = (q % 0.42) / 0.42; y = -96 * 4 * k * (1 - k) * (q < 0.42 ? 1 : 0.7) } return [IX * 2, gy + y] }
  span(dot(D, 'claude running', IX, 1063, 5, WHITE), HIT + 0.5)
  span([rect(D, 'dock label', IX, 928, 92, 34, [0.16, 0.14, 0.2], [0.36, 0.33, 0.42], 9, 1), path(D, 'dock label tip', [[[-8, 0], [8, 0], [0, 8]]], IX, 945, [0.16, 0.14, 0.2], null, 0, true), text(D, 'dock label text', 'Claude', IX, 934, 18, WHITE, FONT, 'c')], 0.9, HIT + 0.1)
  // the window grows out of the dock icon
  const wl = D.addSource(Wn, 'claude window'); wl.inPoint = WIN; wl.collapse = true; wl.anchor.setValue([1400, 880])
  wl.position.expression = (t) => { const u = Math.max(0, Math.min(1, (t - WIN) / 0.34)), e = 1 - Math.pow(1 - u, 4); return [IX * 2 + (1920 - IX * 2) * e, IY * 2 + (980 - IY * 2) * e] }
  wl.scale.expression = (t) => { const q = Math.max(0, t - WIN); let s = 100 * (1 - Math.exp(-13 * q) * Math.cos(11 * q)) + 4 * Math.min(1, q); s = Math.max(5, s); return [s, s] }
  wl.opacity.setValueAtTime(WIN, 0); wl.opacity.setValueAtTime(WIN + 0.1, 100)
  pointer(D, [[0, 900, 560], [0.15, 900, 560], [0.95, IX + 4, 1024], [WIDE, IX + 4, 1024], [FOCUS - 0.1, 830, 505], [OPEN, 830, 505]], 1.25)
  G.K = 1
  // ---------- 5. the master: the dock, then the 3D shots; the bulge and the CRT from the cut ----------
  const PIC = comp('claude code · picture', 1920, 1080, DUR + OPEN, [0, 0, 0]), op = PIC.addSource(D, 'open claude'); op.outPoint = OPEN
  film(op, [[0, TIGHT, [960, 540, 1920], [1000, 600, 1800]], [TIGHT, WIDE, [1110, 960, 720], [1130, 960, 600]], [WIDE, FOCUS, [960, 540, 1900], [960, 530, 1700]], [FOCUS, OPEN, [960, 530, 1700], [840, 520, 760]]])
  const shot = PIC.addSource(s3, 'claude code 3D'); shot.startTime = OPEN; shot.inPoint = OPEN; shot.outPoint = DUR + OPEN
  const M = comp('CLAUDE CODE · master', 1920, 1080, DUR + OPEN, [0, 0, 0]), L = M.addSource(PIC, 'picture')
  const R = [[0, 0], [OPEN - 0.034, 0], [OPEN, 1500], [OPEN + PULL, 1400], [OPEN + ERR + 1.6, 1120]]   // a soft bulge, growing to a full tube as the errors take over
  // the last 1.5 s the bulge takes over the whole frame and pulls harder, into the flash that cuts to the meltdown
  const BEND = DUR + OPEN - 1.5, bend = (t) => Math.max(0, Math.min(1, (t - BEND) / 1.5)) ** 2
  // no bulge and no CRT look: the picture plays clean
  // sound: the dock click, typing the prompt, the send click, an alert as each of the first errors lands
  sfx(M, 'click', HIT, 0.32, 0, 0.9); typing(M, OPEN + TYPE_AT, TYPED - TYPE_AT, 0.75); sfx(M, 'click', OPEN + SEND - 0.05, 0.32, 0, 0.9); sfx(M, 'notify', OPEN + ERR, 1.0, 0, 0.7)
  // Claude says it out loud as it types (an Inworld stock voice, Ashley, at 1.2x: footage/sfx/claude_refusal_inworld_ashley.wav)
  sfx(M, 'claude_refusal', OPEN + RAT, 4.2, 0, 1.0)
  M.markers = [[0, 'Claude opens from the dock'], [OPEN, 'typing'], [OPEN + SEND, 'sent'], [OPEN + RAT, 'Claude replies'], [OPEN + ERR, 'errors']]
  return M
}
