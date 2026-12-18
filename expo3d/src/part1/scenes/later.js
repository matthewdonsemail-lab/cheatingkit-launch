// 7. Three weeks later: the way into the rejection call. A riser under the end of the post-interview DMs (this piece J-cuts:
// its sound starts RISE s before its picture), then the drop: a bass drop and a swoosh, and "3 WEEKS LATER" in Impact, each word
// slamming in as the SpongeBob narrator says it (public/part1/sfx/threeweeks: its words at 0, 0.39, 0.87 s, "later" ringing
// out). The words are a mask: everything goes black but the Discord chat inside the letters; then the inside fades to white.
// Mandeep's incoming call slides up over the words, ringing, and the camera zooms into the middle of the card, into the call
// (shot 15, the screen share). The music ends on the first slam (project.js).
import { whoosh, G, WHITE, FONTB, FONT, find, comp, rect, dot, text, textWidth, icon, masked, avatar, shadow, sfx } from '../api.js'
import { DISCORD_ASSETS } from '../discord.js'
export const ASSETS = [...DISCORD_ASSETS, 'assets/discord/Handset_white.svg', 'assets/discord/HangUp_white.svg', 'footage/mandeep_laptop.jpg']
const PAPER = [0.98, 0.98, 0.98]
export const RISE = 3.72   // the riser's length: the picture comes in on the drop, after it

export function build() {
  const D0 = RISE, SAY = [0, 0.39, 0.87].map((x) => D0 + x), FADE = D0 + 1.45, POP = D0 + 1.95, RING = POP - 0.2, ZOOM_A = POP + 1.25, DUR = ZOOM_A + 0.65
  const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
  G.K = 1; G.DX = G.DY = 0
  // ---------- the words: Impact, each slamming in (170% to 100%, an overshoot) as he says it; the frame itself holds still ----------
  const IMP = 'Impact', SZ = 430, w3 = textWidth('3 ', SZ, IMP), wW = textWidth('WEEKS', SZ, IMP), x0 = 960 - (w3 + wW) / 2
  const WORDS = [['3', x0 + w3 / 2 - textWidth(' ', SZ, IMP) / 2, 500, SAY[0]], ['WEEKS', x0 + w3 + wW / 2, 500, SAY[1]], ['LATER', 960, 930, SAY[2]]]
  const LT = comp('letters', 1920, 1080, DUR)
  WORDS.forEach(([w, x, y, at]) => { const L = text(LT, 'word ' + w, w, x, y, SZ, PAPER, IMP, 'c'); L.anchor.setValue([0, -SZ * 0.36]); L.position.setValue([x, y - SZ * 0.36])
    L.scale.expression = (t) => { const d = t + D0 - at, u = (d + 0.12) / 0.12, s = u < 1 ? 170 - 70 * ex(u) : 100 + 5 * Math.exp(-d * 10) * Math.cos(d * 42); return [s, s] }
    L.opacity.expression = (t) => (t + D0 >= at - 0.12 ? 100 : 0) })
  // inside the letters (a destination-in matte, in a comp drawn on its own): the last DMs carrying on, then white fading up over them
  const WIN = comp('letters · window', 1920, 1080, DUR - D0 + 0.2), DMS = find('DMS 3 · master')
  if (DMS) { const dl = WIN.addSource(DMS, 'the DMs'); dl.inPoint = 0; dl.remap = { at: (t) => Math.min(DMS.duration - 0.01, DMS.duration - 0.8 + t * 0.4) } }
  const wh = rect(WIN, 'white', 960, 540, 1920, 1080, PAPER); wh.opacity.expression = (t) => 100 * Math.max(0, Math.min(1, (t + D0 - FADE) / 0.4))
  const lm = WIN.addSource(LT, 'the letters'); lm.blend = 'destination-in'; lm.position.setValue([960, 540])
  // ---------- Mandeep's incoming call, sliding up over the words ----------
  const CARD = comp('incoming call · card', 1920, 1080, DUR - D0 + 0.2), PX = 960, PY = 540, S = 1.5, PW = 330 * S, PH = 420 * S
  const aMan = avatar('Mandeep', 'footage/mandeep_laptop.jpg', 0.487, 0.3, 2.3), pop = [shadow(CARD, 'call', PX, PY, PW, PH), rect(CARD, 'call', PX, PY, PW, PH, [0.192, 0.2, 0.22], [0.27, 0.28, 0.3], 16 * S, 1)]
  const ring = dot(CARD, 'ring', PX, PY - 70 * S, 150 * S, null, [0.345, 0.396, 0.949], 4 * S); ring.scale.expression = (t) => { const k = 100 + 18 * ((t * 1.6) % 1); return [k, k] }; ring.opacity.expression = (t) => 100 * (1 - ((t * 1.6) % 1))
  pop.push(ring, masked(CARD, aMan, 'caller', PX, PY - 70 * S, 120 * S, 120 * S, 60 * S), text(CARD, 'caller name', 'Mandeep', PX, PY + 30 * S, 26 * S, WHITE, FONTB, 'c'), text(CARD, 'incoming', 'Incoming Call...', PX, PY + 62 * S, 17 * S, [0.71, 0.73, 0.76], FONT, 'c'))
  // the buttons, with Discord's own icons: hang up (red), pick up (green)
  const btn = (n, x, col, ic) => [dot(CARD, n, x, PY + 140 * S, 64 * S, col), icon(CARD, 'discord/' + ic + '.svg', n + ' icon', x, PY + 140 * S, 30 * S)]
  pop.push(...btn('accept', PX + 60 * S, [0.137, 0.647, 0.353], 'Handset_white'), ...btn('decline', PX - 60 * S, [0.929, 0.259, 0.271], 'HangUp_white'))
  // the whole card slides up as one: every layer, and the round mask on Mandeep's photo with it
  pop.flatMap((L) => [L, L.matte].filter(Boolean)).forEach((L) => { const p = L.position.v; L.position.expression = (t) => { const u = ex((t + D0 - POP) / 0.45); return [p[0], p[1] + (1 - u) * 1100] } })
  // ---------- the picture: the words window, the card over it, then the zoom into the middle of the card ----------
  const PIC = comp('three weeks later · picture', 1920, 1080, DUR - D0 + 0.2, [0, 0, 0])
  const wl = PIC.addSource(WIN, 'the letters, a window'); wl.isolate = true; wl.position.setValue([960, 540])
  const cd = PIC.addSource(CARD, 'the call'); cd.inPoint = POP - D0 - 0.05; cd.position.setValue([960, 540])
  const M = comp('LATER · master', 1920, 1080, DUR, [0, 0, 0]), pl = M.addSource(PIC, 'three weeks later'); pl.startTime = D0; pl.inPoint = D0; pl.outPoint = DUR
  pl.anchor.setValue([PX, PY]); pl.position.setValue([960, 540]); pl.motionBlur = true
  pl.scale.expression = (t) => { const u = Math.max(0, Math.min(1, (t - ZOOM_A) / (DUR - ZOOM_A))), z = Math.pow(30, (Math.pow(2, 10 * u) - 1) / 1023); return [z * 100, z * 100] }   // expo into the card
  // ---------- sound: the riser into the drop, the narrator and an impact on each word, the call ringing, a whoosh into it ----------
  sfx(M, 'riser', 0, RISE, 0, 0.9); sfx(M, 'bassdrop', D0, 3.85, 0, 1.0); whoosh(M, D0, 0.4, 0.8, { pan: -0.8, panTo: 0.8 })
  sfx(M, 'threeweeks', D0, 5.2, 0, 1.0)   // "later" ringing out in reverb
  SAY.forEach((at, k) => sfx(M, 'impact', at, k < 2 ? SAY[k + 1] - at + 0.05 : 4.8, 0, 0.85, { pan: [-0.3, 0.3, 0][k] }))
  sfx(M, 'discord_ring', RING, DUR - RING, 0, 0.8); whoosh(M, POP + 0.15, 0.45, 0.5); whoosh(M, DUR - 0.08, DUR - ZOOM_A, 0.85)   // the slide up; the zoom into the card, peaking as it lands
  M.markers = [[0, 'the riser'], [D0, 'the drop'], [SAY[0], '3 weeks later'], [FADE, 'white'], [POP, 'the call comes in'], [ZOOM_A, 'into the call']]
  return M
}
