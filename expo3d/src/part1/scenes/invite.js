// 1. The YC invite (ported from scripts/buildYC.jsx). Matt alone at his Mac: the notification lands, he clicks it, Gmail
// opens and YC invites us to an interview. We cut between the words and his face. Gmail is laid out on the pixels of
// reference/gmail_yc.png. Comps: chrome · gmail (4K) -> shared screen (4K desktop) -> looking · Matt -> YC · master.
import { sfx, G, F, WHITE, BLACK, FONT, FONTB, P2, comp, rect, dot, path, text, textBox, textWidth, icon, masked, avatar, span, pointer, deskBase, shadow, pane, smooth, tkCam, tkVox, tkLen, tkPre, foot, CLOSE_M } from '../api.js'
import { M as tm } from '../takes.js'
export { CLOSE_M }

export const ASSETS = ['cheatingkit/landing_fullscreen.png', 'footage/matt_laptop.jpg', 'assets/logos/apple_white.svg', 'assets/logos/finder.png',
  ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`),
  'assets/gmail/gmail_app.png', 'assets/gmail/gmail_lockup.png', ...['calendar_2020q4', 'keep_2020q4v3', 'tasks_2021', 'contacts_2022'].map((n) => `assets/gmail/${n}.png`),
  ...['menu', 'search', 'tune', 'help-outline', 'settings-outline', 'apps', 'edit-outline', 'inbox-outline', 'star-outline', 'schedule-outline', 'send-outline', 'draft-outline', 'shopping-bag-outline', 'expand-more', 'add',
    'arrow-back', 'archive-outline', 'report-outline', 'delete-outline', 'mark-email-unread-outline', 'drive-file-move-outline', 'more-vert', 'chevron-left', 'chevron-right', 'keyboard', 'arrow-drop-down',
    'print-outline', 'open-in-new', 'mood-outline', 'reply', 'forward'].map((n) => `assets/gmail/g_${n}.svg`)]

export function build() {
  // timed to Matt's take: he reads the first line on his face, the second over the email, "No way" back on his face
  const NOTE = 0.6, PUNCH = 1.4, CLICK = 2.35, FACE1 = 3.3, SORRY = FACE1 + tkLen('inv1'), FACE2 = SORRY + tkLen('inv2') + 0.1, UNF = FACE2 + tkLen('noway') + 0.1, FACE3 = UNF + 1.1, DUR = FACE3 + 1.0
  const GF = 'ProductSans-Regular', GB = 'ProductSans-Bold', AR = 'ArialMT', G1 = [0.12, 0.12, 0.12], G2 = [0.27, 0.28, 0.27], YEL = [0.984, 0.878, 0.545]
  G.K = 2; G.DX = G.DY = 0; const D = comp('chrome · gmail', 3840, 2160, DUR + 0.5, [1, 1, 1])
  const fit = (n, s, x, y, w, col, f) => { const L = text(D, n, s, x, y, 20, col, f || GF), q = textBox(L).width; L.text.size = (20 * G.K * w * G.K) / q; return L }
  const measure = (s, like) => textWidth(s, like, AR) / G.K
  const gi = (n, x, y, z) => icon(D, 'gmail/g_' + n + '.svg', 'gm ' + n, x, y, z || 15)
  // --- Chrome: tabs and address bar
  G.DY = 0; rect(D, 'tabs', 960, 50, 1920, 44, [0.125, 0.165, 0.165]); const tl = [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]]; for (let i = 0; i < 3; i++) dot(D, 'light ' + i, 22 + i * 21, 50, 13, tl[i])
  rect(D, 'toolbar', 960, 95, 1920, 46, [0.235, 0.28, 0.275]); rect(D, 'address', 960, 95, 1560, 34, [0.125, 0.165, 0.165], null, 17)
  const tab = (x, on, s) => { const a = [text(D, 'tab ' + s + x, s, x - 76, 57, 14.5, WHITE, GF)]; if (on) { const t = rect(D, 'tab on ' + x, x, 54, 230, 38, [0.235, 0.28, 0.275], null, 10); t.moveAfter(a[0]); a.push(t) } return a }
  const t1 = tab(220, 1, 'CheatingKit'), t1b = tab(220, 0, 'CheatingKit'), t2 = tab(455, 1, 'Your Y Combinator A...'), u1 = text(D, 'url 1', 'cheatingkit.com', 212, 101, 15.5, WHITE, GF), u2 = text(D, 'url 2', 'mail.google.com/mail/u/0/#inbox', 212, 101, 15.5, WHITE, GF)
  span(t1.concat([u1]), 0, CLICK); span(t1b.concat(t2, [u2]), CLICK); span(icon(D, 'gmail/gmail_app.png', 'tab gmail', 366, 52, 17), CLICK)
  // --- the page he was on: the real landing page (cheatingkit-frontend at 1920 x 963 css px, 2x), until the click to Gmail
  const pgI = foot('cheatingkit/landing_fullscreen.png'), pgL = D.addSource(pgI, 'site screenshot'); pgL.position.setValue(P2(960, 599)); const pgS = (962 * G.K / pgI.height) * 100; pgL.scale.setValue([pgS, pgS]); span(pgL, 0, CLICK)
  // --- Gmail, pixel for pixel
  G.DY = 118 * G.K; const n0 = D.layers.length
  rect(D, 'gm page', 960, 481, 1920, 962, [0.973, 0.98, 0.992]); rect(D, 'gm card', 1035, 505, 1686, 914, WHITE, null, 14); gi('menu', 27, 24, 18); icon(D, 'gmail/gmail_lockup.png', 'gmail logo', 86, 24, 80)
  rect(D, 'gm search', 462, 24, 540, 36, [0.914, 0.933, 0.965], null, 18); gi('search', 210, 23, 19); fit('gm search text', 'Search mail', 233, 29, 64, G2); gi('tune', 711, 23, 18); gi('help-outline', 1658, 24, 19); gi('settings-outline', 1694, 24, 19)
  path(D, 'gm spark', [[[0, -8], [2, -2], [8, 0], [2, 2], [0, 8], [-2, 2], [-8, 0], [-2, -2]]], 1729, 24, [0.22, 0.45, 0.95], null, 0, true); rect(D, 'gm upgrade', 1794, 24, 81, 30, [0.76, 0.87, 1], null, 15); fit('gm upgrade text', 'Upgrade', 1773, 28, 42, [0, 0.11, 0.21], GB); gi('apps', 1859, 24, 19)
  masked(D, avatar('Matt', 'footage/matt_laptop.jpg', 0.519, 0.36, 2.0), 'gm me', 1895, 24, 24, 24, 12)
  rect(D, 'gm compose', 59.5, 75, 107, 42, [0.76, 0.91, 1], null, 13); gi('edit-outline', 27, 75, 17); fit('gm compose text', 'Compose', 48, 78.5, 47, [0, 0.11, 0.21], GB)
  rect(D, 'gm inbox on', 90, 120, 180, 24, [0.83, 0.89, 0.99], null, 12)
  const sd = [['inbox-outline', 'Inbox', 27, 1], ['star-outline', 'Starred', 35], ['schedule-outline', 'Snoozed', 41], ['send-outline', 'Sent', 22], ['draft-outline', 'Drafts', 31, 1], ['shopping-bag-outline', 'Purchases', 53, 1], ['expand-more', 'More', 25]]
  for (let i = 0; i < 7; i++) { gi(sd[i][0], 27, 120 + i * 24.1, 15); fit('gm side ' + sd[i][1], sd[i][1], 48, 124 + i * 24.1, sd[i][2], G1, sd[i][3] ? GB : GF) }
  fit('gm n1', '19', 162, 219, 9, G2); fit('gm n2', '82', 161, 243, 10, G2); fit('gm labels', 'Labels', 19, 309, 37, G1); gi('add', 166, 305, 15)
  const tb = [['arrow-back', 211], ['archive-outline', 253], ['report-outline', 286], ['delete-outline', 319], ['mark-email-unread-outline', 364], ['drive-file-move-outline', 397], ['more-vert', 427], ['chevron-left', 1775], ['chevron-right', 1804], ['keyboard', 1832], ['arrow-drop-down', 1846]]
  for (const b of tb) gi(b[0], b[1], 66, 15); fit('gm count', '1 of 28', 1725, 69, 27, G2)
  fit('gm subject', 'Your Y Combinator Application', 246, 115, 227, G1); rect(D, 'gm chip', 499.5, 109, 37, 13, [0.87, 0.87, 0.87], null, 3); fit('gm chip text', 'Inbox  x', 483.5, 112.3, 32, G2); gi('print-outline', 1819, 109, 14); gi('open-in-new', 1846, 109, 14)
  dot(D, 'yc', 219, 150, 30, [1, 0.4, 0]); text(D, 'yc y', 'Y', 219, 157.5, 21, WHITE, GF, 'c'); fit('gm from', 'Y Combinator', 246, 146, 69, G1, GB); fit('gm address', '<apply@ycombinator.com>', 318, 145.5, 109, G2); fit('gm to', 'to me', 246, 160, 23, G2); gi('arrow-drop-down', 276, 157, 13)
  fit('gm date', '2:16 PM (0 minutes ago)', 1631, 145.5, 102, G2); for (const [n, x] of [['star-outline', 1756], ['mood-outline', 1786], ['reply', 1816], ['more-vert', 1846]]) gi(n, x, 142, 15)
  const P1 = "Thanks for applying to Y Combinator. We're excited to say that we'd like to invite you to an interview for Log. We carefully reviewed thousands of applications, and with so many strong submissions, it was a hard call. Congratulations, yours stood out. Interviews are 10 minutes long, over Zoom."
  const BK = [0, 0, 0]; fit('gm hi', 'Hi Matthew,', 246, 191, 51, BK, AR); const p1 = fit('gm p1', P1, 246, 215, 1285, BK, AR); fit('gm p2', 'Please pick a time for both founders using the link below.', 246, 240, 255, BK, AR)
  fit('gm link', 'Book your interview.', 504.5, 240, 88, [0.07, 0.33, 0.8], AR); rect(D, 'gm link line', 548.5, 241.8, 88, 0.8, [0.07, 0.33, 0.8])
  fit('gm p3', "We'll ask about what you're building, how far along you are, and how you two work together as a team. Interviews run to time, so please join a few minutes early from somewhere quiet with a good connection. Most founders find it a lot less scary than they expect.", 246, 264, 1120, BK, AR)
  fit('gm luck', 'Talk soon,', 246, 288, 44, BK, AR); fit('gm yc', '\u2014YC', 246, 313, 24, BK, AR)
  for (const [i, [n, s, x]] of [['reply', 'Reply', 283], ['forward', 'Forward', 374]].entries()) { rect(D, 'gm ' + s, x, 365, 78 + i * 8, 28, WHITE, [0.45, 0.47, 0.46], 14, 1); gi(n, x - 21 - i * 4, 365, 14); fit('gm t ' + s, s, x - 9 - i * 4, 369, 25 + i * 13, G2, GB) }
  ;['calendar_2020q4', 'keep_2020q4v3', 'tasks_2021', 'contacts_2022'].forEach((n, i) => icon(D, 'gmail/' + n + '.png', 'gm rail ' + i, 1899, 69 + i * 42, 15)); gi('add', 1899, 262, 17)
  span(D.layers.slice(0, D.layers.length - n0).filter((l) => l.enabled), CLICK)
  // where the words sit, for the highlights and the camera
  const upTo = (s, like) => measure(s + 'i', like) - measure('i', like), fs = p1.text.size
  const a0 = P1.indexOf("We're excited"), a1 = P1.indexOf(' We carefully'), u0 = P1.indexOf('yours stood out')
  const SX0 = 246 + upTo(P1.slice(0, a0), fs), SX1 = 246 + upTo(P1.slice(0, a1), fs), NX = 246 + upTo(P1.slice(0, P1.indexOf('invite you to an interview')), fs), UX = 246 + upTo(P1.slice(0, u0), fs), UW = measure('yours stood out', fs), NW = measure('invite you to an interview', fs)
  const mark = (n, x, w, y, at) => { const h = rect(D, n, x + w / 2, y, w + 2, 12, YEL); h.moveAfter(p1); h.anchor.setValue([-((w + 2) * G.K) / 2, 0]); h.position.setValue(P2(x - 1, y)); h.scale.setValueAtTime(0, [0, 100]); h.scale.setValueAtTime(at, [0, 100]); h.scale.setValueAtTime(at + 0.22, [100, 100]); return h }
  mark('highlight invite', NX, NW, 211.5, SORRY + 0.3); mark('highlight stood out', UX, UW, 211.5, UNF + 0.25)
  // --- the notification and the mouse, on the desktop
  G.DY = 0; const WS = 0.84, WX = 960, WY = 512, gx = (x) => WX + (x - 960) * WS, gy = (y) => WY + (y - 554) * WS   // Chrome px -> desktop px
  const S = comp('shared screen', 3840, 2160, DUR + 0.5); deskBase(S, 'Thu 10 Dec  2:16 PM', ['Chrome', 'File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help']); shadow(S, 'chrome', WX, WY, 1920 * WS, 1052 * WS); pane(S, D, 'chrome', WX, WY, 1920 * WS, 1052 * WS, 1920, 1108, WS / 2, 14)
  const ns = rect(S, 'note shadow', 1650, 112, 480, 116, [0.05, 0.02, 0.08], null, 22); ns.opacity.setValue(45); ns.blur = 60
  const nl = [ns, rect(S, 'note', 1650, 100, 470, 104, [0.16, 0.14, 0.2], [0.36, 0.33, 0.42], 18, 1), icon(S, 'gmail/gmail_app.png', 'note gmail', 1466, 100, 54), text(S, 'note 1', 'Y Combinator', 1512, 93, 24, WHITE, FONTB), text(S, 'note 2', 'Your Y Combinator Application', 1512, 122, 20, [0.82, 0.8, 0.87]), text(S, 'note 3', 'now', 1866, 91, 16, [0.65, 0.63, 0.7], FONT, 'r')]
  for (const L of nl) { const v = L.position.v; L.position.setValueAtTime(0, [v[0] + 1100, v[1]]); L.position.setValueAtTime(NOTE, [v[0] + 1100, v[1]]); L.position.setValueAtTime(NOTE + 0.35, [v[0], v[1]]); L.position.ease(1); L.position.ease(2) }
  span(nl, 0, CLICK)
  pointer(S, [[0, 1100, 640], [PUNCH, 1100, 640], [CLICK - 0.15, 1640, 112], [CLICK + 0.2, 1640, 112], [FACE1, 900, 420], [DUR, 900, 420]], 1.25)
  // --- his face, lit by the email, with it reflected on him
  G.K = 1; G.DX = G.DY = 0
  const look = (n) => {
    const c = comp('looking · ' + n, 1920, 1080, DUR + 0.5), f = c.addSource(tkCam(n + ' · invite', 1920, 1080, DUR + 0.5, CLOSE_M, [tm('14_52_35'), 12.08 - tkPre('inv1') - FACE1], [[FACE1, 'inv1'], [SORRY, 'inv2'], [FACE2, 'noway']]), 'face')
    f.scale.expression = 'var s=104+1.6*time;[s,s]'; f.exposure = n === 'Matt' ? 0.1 : -0.3   // the takes are darker than the photos were
    const r = c.addSource(S, 'email reflected'); r.blend = 'screen'; r.anchor.setValue([gx(750) * 2, gy(330) * 2]); r.position.setValue([960, 430]); r.scale.setValue([-113, 113]); r.opacity.setValue(17); r.blur = 2.5; return c }
  const LM = look('Matt')
  // --- the cut
  const M = comp('YC · master', 1920, 1080, DUR, [0, 0, 0])
  const put = (c, n, a, b, s0, s1) => { const L = M.addSource(c, n); L.inPoint = a; L.outPoint = b; L.position.setValue([960, 540]); L.scale.setValueAtTime(a, [s0, s0]); L.scale.setValueAtTime(b, [s1, s1]); return L }
  const scr = M.addSource(S, 'shared screen'); scr.collapse = true; scr.position.setValue([960, 540])
  // the camera on the screen: [start, end, from [x, y, width], to [x, y, width]] in desktop px, stepped per frame
  const SH = [[0, PUNCH, [960, 540, 1920], [1100, 420, 1700]], [PUNCH, CLICK, [1640, 160, 640], [1640, 155, 580]], [CLICK, FACE1, [960, 540, 1920], [gx(700), gy(400), 1220]], [SORRY, FACE2, [gx(SX0 + 90), gy(332), 300 * WS], [gx(SX1 - 130), gy(331), 270 * WS]], [UNF, FACE3, [gx(UX + UW / 2 + 26), gy(331), 250 * WS], [gx(UX + UW / 2 + 8), gy(330), 170 * WS]]]
  const shotAt = (t) => { t = Math.floor(t * F + 1e-6) / F; for (const [i, h] of SH.entries()) if (t >= h[0] && t < h[1]) { const u = (t - h[0]) / (h[1] - h[0]), e = i === 2 || i === 3 ? smooth(u) : u, w = h[2][2] + (h[3][2] - h[2][2]) * e, hh = (w * 9) / 16
      return [Math.max(w / 2, Math.min(1920 - w / 2, h[2][0] + (h[3][0] - h[2][0]) * e)), Math.max(hh / 2, Math.min(1080 - hh / 2, h[2][1] + (h[3][1] - h[2][1]) * e)), w] } return null }
  let last = [960, 540, 1920]
  scr.anchor.expression = (t) => { last = shotAt(t) || last; return [last[0] * 2, last[1] * 2] }
  scr.scale.expression = (t) => { const v = shotAt(t) || last; return [96000 / v[2], 96000 / v[2]] }
  scr.opacity.expression = (t) => (shotAt(t) ? 100 : 0)
  put(LM, 'matt reads', FACE1, SORRY, 100, 104); put(LM, 'matt grins', FACE2, UNF, 110, 114); put(LM, 'matt reaches for his phone', FACE3, DUR, 118, 124)
  tkVox(M, 'invite', [[FACE1, 'inv1'], [SORRY, 'inv2'], [FACE2, 'noway']])
  // sound effects: the Mac's notification as the email lands, a click as he opens it
  sfx(M, 'notify', NOTE, 1.0, 0, 0.8); sfx(M, 'click', CLICK, 0.32, 0, 0.9)
  const vg = rect(M, 'soft edges', 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); vg.opacity.setValue(55); vg.blur = 190
  M.markers = [[0, 'notification'], [CLICK, 'click'], [FACE1, 'face: reads'], [SORRY, 'the words'], [FACE2, 'face: no way'], [UNF, 'stood out'], [FACE3, 'face: phone']]
  return M
}
