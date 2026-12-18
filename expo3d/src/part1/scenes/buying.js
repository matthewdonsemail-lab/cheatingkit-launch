// Cutaway 1: buying the $200 plan (ported from scripts/buildBuying.jsx). Laid out from reference/checkout.mp4, squeezed onto
// 0.5 s beats: the checkout on the desktop, then filmed in 3D (Three.js) over the page, clean (no bulge, no CRT).
import { G, camWhooshes, stageCam, sfx, WHITE, BLACK, INK, SOFT, FONT, FONTB, comp, rect, dot, path, text, span, press, pointer, deskBase, chrome, pane, film, foot, smooth, out4, stage3d, cams, parentTo } from '../api.js'
export const ASSETS = ['assets/pixelgrid.png', 'assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`)]
const SERIF = 'Georgia'

export function build() {
  const DUR = 5.5, PICK = 1.0, TICK = 2.0, SUB = 2.5, VERIFY = 3.0, DONE = 4.0, SW = 3840, SH = 2700
  const PAGE = [0.11, 0.11, 0.106], PANEL = [0.137, 0.137, 0.133], BOX = [0.045, 0.045, 0.045], SEL = [0.10, 0.16, 0.25], BLUE = [0.45, 0.68, 0.98], LINE = [0.25, 0.25, 0.24]
  G.K = 1; G.DX = 960; G.DY = 810
  const ui = comp('buying · ui', SW, SH, DUR, PAGE); rect(ui, 'page', 960, 540, SW, SH, PAGE)
  text(ui, 'title', 'Upgrade your usage with Max or Ultra', 180, 190, 44, INK, FONTB); text(ui, 'plan details', 'Plan details', 180, 270, 28, INK, FONTB)
  // plan cards: Max is picked first, then Ultra
  const plan = (n, x, l1, l2, price) => { rect(ui, n + ' card', x, 430, 400, 260, PAGE, LINE, 14, 2); const on = rect(ui, n + ' card on', x, 430, 400, 260, SEL, [0.22, 0.36, 0.56], 14, 2)
    dot(ui, n + ' radio', x - 160, 345, 34, [0.2, 0.2, 0.2], SOFT, 2); const r = dot(ui, n + ' radio on', x - 160, 345, 22, BLUE, WHITE, 5)
    text(ui, n + ' name', n, x - 176, 410, 32, INK, FONTB); text(ui, n + ' use 1', l1, x - 176, 448, 25, SOFT); if (l2) text(ui, n + ' use 2', l2, x - 176, 478, 25, SOFT); text(ui, n + ' price', price, x - 176, 526, 28, INK, FONTB); return [on, r] }
  span(plan('Max', 380, '5x Pro usage every 5 hours', 'and every week', '$100 + tax'), 0, PICK); span(plan('Ultra', 810, '10x Pro usage every week', '', '$200 + tax'), PICK)
  rect(ui, 'best value', 940, 345, 118, 36, SEL, null, 8); text(ui, 'best value text', 'Best value', 940, 353, 21, BLUE, FONTB, 'c')
  text(ui, 'payment', 'Payment method', 180, 630, 28, INK, FONTB); rect(ui, 'card field', 595, 700, 830, 84, PANEL, null, 12); rect(ui, 'card chip', 240, 700, 62, 40, BLUE, null, 7); text(ui, 'card number', '•••• 4242', 290, 711, 30, INK)
  // the order panel
  rect(ui, 'order panel', 1420, 560, 700, 920, PANEL, LINE, 30, 2)
  span(text(ui, 'order title max', 'Max plan', 1120, 200, 54, INK, SERIF), 0, PICK); span(text(ui, 'order title ultra', 'Ultra plan', 1120, 200, 54, INK, SERIF), PICK)
  rect(ui, 'order box', 1420, 400, 600, 300, BOX, null, 12); text(ui, 'order details', 'Order details', 1150, 310, 30, INK, FONTB)
  const row = (n, y, a, b, f) => { span(text(ui, n + ' max', a, 1690, y, 29, INK, f, 'r'), 0, PICK); span(text(ui, n + ' ultra', b, 1690, y, 29, INK, f, 'r'), PICK) }
  span(text(ui, 'row max', 'Max plan', 1150, 372, 29, INK), 0, PICK); span(text(ui, 'row ultra', 'Ultra plan', 1150, 372, 29, INK), PICK); row('price', 372, '$100', '$200')
  text(ui, 'subtotal', 'Subtotal', 1150, 436, 29, SOFT); row('subtotal', 436, '$100', '$200'); text(ui, 'total', 'Total due today', 1150, 512, 32, INK, FONTB); row('total', 512, '$100', '$200', FONTB)
  text(ui, 'renew', 'Renews every month until you cancel.', 1150, 620, 26, SOFT)
  rect(ui, 'tick box', 1166, 706, 36, 36, PAGE, SOFT, 8, 2); span([rect(ui, 'tick box on', 1166, 706, 36, 36, [0.06, 0.22, 0.62], null, 8), path(ui, 'tick', [[[-9, 0], [-2, 8], [10, -8]]], 1166, 706, null, WHITE, 4)], TICK)
  text(ui, 'agree 1', 'You agree that Anthropic will charge', 1202, 702, 26, INK); text(ui, 'agree 2', 'your card now and every month.', 1202, 736, 26, INK)
  const b0 = rect(ui, 'subscribe off', 1420, 850, 600, 88, [0.22, 0.22, 0.21], null, 14), b1 = rect(ui, 'subscribe', 1420, 850, 600, 88, INK, null, 14), t0 = text(ui, 'subscribe text off', 'Subscribe', 1420, 862, 34, SOFT, FONTB, 'c'), t1 = text(ui, 'subscribe text', 'Subscribe', 1420, 862, 34, BLACK, FONTB, 'c')
  span([b0, t0], 0, TICK); span([b1, t1], TICK); parentTo(t1, b1); press(b1, SUB)
  pointer(ui, [[0, 420, 560], [0.35, 420, 560], [PICK - 0.06, 760, 410], [1.35, 760, 410], [TICK - 0.05, 1164, 706], [2.12, 1164, 706], [SUB - 0.05, 1470, 860], [DUR, 1470, 860]], 1.9)
  // paying
  const dim = rect(ui, 'dim', 960, 540, SW, SH, [0.04, 0.04, 0.04]); dim.opacity.setValueAtTime(0, 0); dim.opacity.setValueAtTime(VERIFY - 0.1, 0); dim.opacity.setValueAtTime(VERIFY + 0.1, 96)
  const sp = dot(ui, 'spinner', 960, 400, 96, null, WHITE, 7); sp.shape.trim = 0.72; sp.rotation.expression = (t) => t * 420
  span([sp, text(ui, 'verifying', 'Verifying payment method...', 960, 540, 58, INK, SERIF, 'c')], VERIFY); span(text(ui, 'activating', 'Payment method verified, activating your subscription.', 960, 600, 30, INK, FONT, 'c'), VERIFY + 0.5)
  const toast = rect(ui, 'toast', 960, 740, 560, 92, [0.22, 0.22, 0.21], LINE, 16, 2), parts = [text(ui, 'toast text', 'Upgraded to Ultra plan', 985, 752, 34, INK, FONTB, 'c'), dot(ui, 'toast icon', 745, 740, 34, [0.35, 0.72, 0.45]), path(ui, 'toast tick', [[[-8, 0], [-2, 7], [8, -7]]], 745, 740, null, WHITE, 4)]
  parts.forEach((p) => parentTo(p, toast)); span([toast, ...parts], DONE)
  toast.scale.expression = (t) => { const u = Math.max(0, Math.min(1, (t - DONE) / 0.3)) - 1, s = 100 * (1 + 2.8 * u * u * u + 1.8 * u * u); return [s, s] }
  const g = ui.addSource(foot('assets/pixelgrid.png'), 'subpixel grid'); g.blend = 'multiply'; g.opacity.setValue(0); g.enabled = false;   // the CRT's pixel grid: off with the CRT for now
  g.position.setValue([SW / 2, SH / 2]); g.scale.setValue([SW / 19.2, SH / 10.8].map((v) => (v * 100) / 100))
  g.scale.setValue([(SW / g.src.width) * 100, (SH / g.src.height) * 100])
  // filmed in 3D: the page on a plane, one camera that never cuts. It follows the three framings (the plans, down the order,
  // then pulled back for the payment) and swings from one to the next (two quick smoothing stages, motion-blurred)
  G.DX = G.DY = 0
  const s3 = comp('buying · 3D', 1920, 1080, DUR, [0, 0, 0])
  const goal = cams([[0, 1.5, (u) => [560 + 130 * smooth(u * 1.4), 420, 1050 - 60 * u, 24 - 10 * u, 8]], [1.5, SUB + 0.2, (u) => [1410, 430 + 360 * smooth(u * 1.5), 1080 - 160 * u, -20 + 8 * u, 6]], [SUB + 0.2, DUR, (u) => [960, 540, 1250 + 500 * out4(u), 0, 0]]])
  const STEP = 1 / 120, TAU = 0.11, PATH = []; let p1 = goal(0), p2 = p1.slice()
  for (let t = 0; t <= DUR + STEP; t += STEP) { const g = goal(t), k = 1 - Math.exp(-STEP / TAU); p1 = p1.map((v, q) => v + (g[q] - v) * k); p2 = p2.map((v, q) => v + (p1[q] - v) * k); PATH.push(p2.slice()) }
  const cam = (t) => { const f = Math.max(0, Math.min(PATH.length - 1.001, t / STEP)), n = Math.floor(f), u = f - n; return PATH[n].map((v, q) => v + (PATH[n + 1][q] - v) * u) }
  stage3d(s3, 'screen', [{ src: ui, at: () => ({ pos: [960, 540, 0], anchor: [1920, 1350], scale: 100 }) }], cam)
  camWhooshes(s3, stageCam(cam), 0, DUR, { gain: 0.8 })   // a whoosh on each swing of the camera
  // first the desktop, with the checkout open in Chrome
  const OPEN = 1.2; G.K = 2; const BD = comp('mac · buying', 3840, 2160, OPEN + 0.1); deskBase(BD, 'Thu 17 Dec  2:20 PM', ['Chrome', 'File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help']); chrome(BD, 'browser', 960, 505, 1560, 900, 'Upgrade - Claude', 'claude.ai/upgrade')
  const bp = pane(BD, ui, 'checkout', 960, 548, 1558, 812, 1920, 1350, 0.78, 12); bp.stretch = 400; bp.outPoint = OPEN + 0.1; G.K = 1
  const P = comp('buying · picture', 1920, 1080, DUR + OPEN, [0, 0, 0]), bo = P.addSource(BD, 'open checkout'); bo.outPoint = OPEN; film(bo, [[0, OPEN, [960, 540, 1920], [880, 500, 1500]]])
  const b3 = P.addSource(s3, 'buying 3D'); b3.startTime = OPEN; b3.inPoint = OPEN; b3.outPoint = DUR + OPEN
  const M = comp('BUYING · master', 1920, 1080, DUR + OPEN, [0, 0, 0]), L = M.addSource(P, 'picture')
  // no bulge and no CRT look: the picture plays clean
  // the clicks: picking Ultra, ticking the box, Subscribe (in the 3D shot, which starts at OPEN); a pop as the toast lands
  ;[PICK, TICK, SUB].forEach((t, i) => sfx(M, 'click', OPEN + t - 0.02, 0.32, 0, i === 2 ? 1.0 : 0.85)); sfx(M, 'pop', OPEN + DONE, 0.25, 0, 0.6)
  M.markers = [[0, 'checkout on the desktop'], [OPEN, 'filmed: plans'], [OPEN + 1.5, 'order'], [OPEN + SUB, 'subscribe'], [OPEN + DONE, 'upgraded']]
  return M
}
