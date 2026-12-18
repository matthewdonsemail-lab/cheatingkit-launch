// 7. The rejection (ported from scripts/buildReject.jsx): both of us on the Discord call, Matt shares his screen with the
// email open. Slow push into the call, then into the shared screen; tight across the email, each line closer; silent cuts
// between our faces (lit by the email, reflected on them); then Matt: "Fuck 'em. Fuck 'em. I don't give a fuck, me."
// The Gmail is the invite's (invite.js), with the rejection in it.
import { whoosh, G, WHITE, sfx, camWhooshes, filmCam, comp, rect, dot, text, textBox, icon, masked, avatar, deskBase, shadow, pane, pointer, discordDesk, tkCam, tkVox, tkLen, film, span, FIT_M, FIT_D, CLOSE_M, CLOSE_D } from '../api.js'
import { discord, DC, DISCORD_ASSETS } from '../discord.js'
import { M as tm, D as td } from '../takes.js'
export const ASSETS = ['footage/matt_laptop.jpg', 'footage/mandeep_laptop.jpg', 'assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`),
  'assets/gmail/gmail_app.png', 'assets/gmail/gmail_lockup.png', ...['calendar_2020q4', 'keep_2020q4v3', 'tasks_2021', 'contacts_2022'].map((n) => `assets/gmail/${n}.png`),
  ...['menu', 'search', 'tune', 'help-outline', 'settings-outline', 'apps', 'edit-outline', 'inbox-outline', 'star-outline', 'schedule-outline', 'send-outline', 'draft-outline', 'shopping-bag-outline', 'expand-more', 'add',
    'arrow-back', 'archive-outline', 'report-outline', 'delete-outline', 'mark-email-unread-outline', 'drive-file-move-outline', 'more-vert', 'chevron-left', 'chevron-right', 'keyboard', 'arrow-drop-down',
    'print-outline', 'open-in-new', 'mood-outline', 'reply', 'forward'].map((n) => `assets/gmail/g_${n}.svg`), ...DISCORD_ASSETS]

export function build() {
  // quick: a fast push into the shared screen, the email in two tight beats, the silent cuts, then Matt's line
  const ZOOM = 1.3, LINE1 = ZOOM, LINE2 = 2.2, F1 = 3.0, F2 = 3.35, F3 = 3.7, F4 = 4.0, DROP = 4.3, SAY = DROP + 0.3, DUR = SAY + tkLen('mFuck')
  const GF = 'ProductSans-Regular', GB = 'ProductSans-Bold', AR = 'ArialMT', G1 = [0.12, 0.12, 0.12], G2 = [0.27, 0.28, 0.27], BK = [0, 0, 0]
  // --- the email: Gmail as in the invite, the rejection in it
  G.K = 2; G.DX = G.DY = 0; const D = comp('chrome · gmail · rejection', 3840, 2160, DUR + 0.5, [1, 1, 1])
  const fit = (n, s, x, y, w, col, f) => { const L = text(D, n, s, x, y, 20, col, f || GF), q = textBox(L).width; L.text.size = (20 * G.K * w * G.K) / q; return L }
  const gi = (n, x, y, z) => icon(D, 'gmail/g_' + n + '.svg', 'gm ' + n, x, y, z || 15)
  rect(D, 'tabs', 960, 50, 1920, 44, [0.125, 0.165, 0.165]); [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(D, 'light ' + i, 22 + i * 21, 50, 13, c))
  rect(D, 'toolbar', 960, 95, 1920, 46, [0.235, 0.28, 0.275]); rect(D, 'address', 960, 95, 1560, 34, [0.125, 0.165, 0.165], null, 17)
  const tt = text(D, 'tab', 'Your Y Combinator A...', 144, 57, 14.5, WHITE, GF), ton = rect(D, 'tab on', 220, 54, 230, 38, [0.235, 0.28, 0.275], null, 10); ton.moveAfter(tt); icon(D, 'gmail/gmail_app.png', 'tab gmail', 131, 52, 17)
  text(D, 'url', 'mail.google.com/mail/u/0/#inbox', 212, 101, 15.5, WHITE, GF)
  G.DY = 118 * G.K
  rect(D, 'gm page', 960, 481, 1920, 962, [0.973, 0.98, 0.992]); rect(D, 'gm card', 1035, 505, 1686, 914, WHITE, null, 14); gi('menu', 27, 24, 18); icon(D, 'gmail/gmail_lockup.png', 'gmail logo', 86, 24, 80)
  rect(D, 'gm search', 462, 24, 540, 36, [0.914, 0.933, 0.965], null, 18); gi('search', 210, 23, 19); fit('gm search text', 'Search mail', 233, 29, 64, G2); gi('tune', 711, 23, 18); gi('help-outline', 1658, 24, 19); gi('settings-outline', 1694, 24, 19); gi('apps', 1859, 24, 19)
  masked(D, avatar('Matt', 'footage/matt_laptop.jpg', 0.519, 0.36, 2.0), 'gm me', 1895, 24, 24, 24, 12)
  rect(D, 'gm compose', 59.5, 75, 107, 42, [0.76, 0.91, 1], null, 13); gi('edit-outline', 27, 75, 17); fit('gm compose text', 'Compose', 48, 78.5, 47, [0, 0.11, 0.21], GB); rect(D, 'gm inbox on', 90, 120, 180, 24, [0.83, 0.89, 0.99], null, 12)
  const sd = [['inbox-outline', 'Inbox', 27, 1], ['star-outline', 'Starred', 35], ['schedule-outline', 'Snoozed', 41], ['send-outline', 'Sent', 22], ['draft-outline', 'Drafts', 31, 1], ['shopping-bag-outline', 'Purchases', 53, 1], ['expand-more', 'More', 25]]
  sd.forEach((s, i) => { gi(s[0], 27, 120 + i * 24.1, 15); fit('gm side ' + s[1], s[1], 48, 124 + i * 24.1, s[2], G1, s[3] ? GB : GF) })
  ;[['arrow-back', 211], ['archive-outline', 253], ['report-outline', 286], ['delete-outline', 319], ['mark-email-unread-outline', 364], ['drive-file-move-outline', 397], ['more-vert', 427], ['chevron-left', 1775], ['chevron-right', 1804], ['keyboard', 1832], ['arrow-drop-down', 1846]].forEach((b) => gi(b[0], b[1], 66, 15))
  fit('gm count', '1 of 31', 1725, 69, 27, G2)
  fit('gm subject', 'Your Y Combinator Application', 246, 115, 227, G1); rect(D, 'gm chip', 499.5, 109, 37, 13, [0.87, 0.87, 0.87], null, 3); fit('gm chip text', 'Inbox  x', 483.5, 112.3, 32, G2); gi('print-outline', 1819, 109, 14); gi('open-in-new', 1846, 109, 14)
  dot(D, 'yc', 219, 150, 30, [1, 0.4, 0]); text(D, 'yc y', 'Y', 219, 157.5, 21, WHITE, GF, 'c'); fit('gm from', 'Y Combinator', 246, 146, 69, G1, GB); fit('gm address', '<apply@ycombinator.com>', 318, 145.5, 109, G2); fit('gm to', 'to me', 246, 160, 23, G2); gi('arrow-drop-down', 276, 157, 13)
  fit('gm date', '9:56 AM (2 minutes ago)', 1631, 145.5, 102, G2); for (const [n, x] of [['star-outline', 1756], ['mood-outline', 1786], ['reply', 1816], ['more-vert', 1846]]) gi(n, x, 142, 15)
  const fs = fit('gm hi', 'Hi Matthew,', 246, 191, 51, BK, AR).text.size
  ;[['Thanks for interviewing with us for Log.', 215], ['Unfortunately, you were not accepted.', 240], ['We\u2019re unable to tell you why.', 264], ['\u2014YC', 288]].forEach(([s, y], i) => { const L = text(D, 'gm r' + (i + 1), s, 246, y, 20, BK, AR); L.text.size = fs })
  ;[['reply', 'Reply', 283], ['forward', 'Forward', 374]].forEach(([n, s, x], i) => { rect(D, 'gm ' + s, x, 340, 78 + i * 8, 28, WHITE, [0.45, 0.47, 0.46], 14, 1); gi(n, x - 21 - i * 4, 340, 14); fit('gm t ' + s, s, x - 9 - i * 4, 344, 25 + i * 13, G2, GB) })
  ;['calendar_2020q4', 'keep_2020q4v3', 'tasks_2021', 'contacts_2022'].forEach((n, i) => icon(D, 'gmail/' + n + '.png', 'gm rail ' + i, 1899, 69 + i * 42, 15))
  // --- Matt's desktop with Chrome on the email: what he shares
  G.DY = 0; const WS = 0.84, WX = 960, WY = 512, gx = (x) => WX + (x - 960) * WS, gy = (y) => WY + (y - 554) * WS
  const S = comp('shared screen · rejection', 3840, 2160, DUR + 0.5); deskBase(S, 'Thu 7 Jan  9:58 AM', ['Chrome', 'File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help'])
  shadow(S, 'chrome', WX, WY, 1920 * WS, 1052 * WS); pane(S, D, 'chrome', WX, WY, 1920 * WS, 1052 * WS, 1920, 1108, WS / 2, 14); pointer(S, [[0, 1180, 700], [DUR, 1180, 700]], 1.25)
  // --- the call: both cameras, Matt's screen shared (listening footage long enough never to loop)
  G.K = 1; const aMatt = avatar('Matt', 'footage/matt_laptop.jpg', 0.519, 0.36, 2.0), aMan = avatar('Mandeep', 'footage/mandeep_laptop.jpg', 0.487, 0.3, 2.3)
  const WIDE = [tkCam('Matt · rejection call', 1920, 1080, DUR + 0.5, FIT_M, [tm('14_46_00'), 44, 44 + DUR + 1], []), tkCam('Mandeep · rejection call', 1920, 1080, DUR + 0.5, FIT_D, [td('17_23_46_05'), 16, 16 + DUR + 1], [])]
  G.K = 2; G.DX = 0; G.DY = -218; const C = comp('discord share · ui', 3840, 2160, DUR + 0.5, DC.base); discord(C, 1080, true, aMatt, aMan, WIDE, S)
  ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(C, 'light ' + i, 24 + i * 25, 129, 15, c))
  G.K = 1; G.DX = G.DY = 0; const CD = discordDesk('mac · discord share', C, DUR + 0.5, 'Thu 7 Jan  9:59 AM'); G.K = 1; G.DX = G.DY = 0
  const SX = 960 + (1195 * 2 - 1920) * 0.40625, SY = 488, SWD = 1190 * 2 * 0.40625   // where the shared screen sits on the desktop
  // --- our faces, reading it in silence, lit by the email and with it reflected on them; Matt's line after the drop
  const REJ = { Matt: tkCam('Matt · rejection', 1920, 1080, DUR + 0.5, CLOSE_M, [tm('14_46_00'), 56, 80], [[SAY, 'mFuck']]), Mandeep: tkCam('Mandeep · rejection', 1920, 1080, DUR + 0.5, CLOSE_D, [td('17_23_46_05'), 16, 60], []) }
  const look = (n, ev) => { const c = comp('looking · ' + n + ' · rejection', 1920, 1080, DUR + 0.5), f = c.addSource(REJ[n], 'face'); f.position.setValue([960, 540]); f.scale.expression = (t) => { const s = 106 + 1.2 * t; return [s, s] }; f.exposure = ev; f.saturate = 0.7
    const r = c.addSource(S, 'email reflected'); r.blend = 'screen'; r.anchor.setValue([gx(600) * 2, gy(360) * 2]); r.position.setValue([960, 430]); r.scale.setValue([-113, 113]); r.opacity.setValue(15); r.blur = 2.5; return c }
  const LMt = look('Matt', 0), LMd = look('Mandeep', -0.2)
  // --- the cut
  const M = comp('REJECT · master', 1920, 1080, DUR, [0, 0, 0])
  const call = M.addSource(CD, 'the call'); call.outPoint = LINE1; const y2e = gy(240 + 118), x0e = gx(246), K2 = SWD / 1920, AIM = [SX + (x0e + 71 - 960) * K2, SY + (y2e - 540) * K2]   // the email's line, on the shared screen in the call
  film(call, [[0, LINE1, [960, 540, 1920], [AIM[0], AIM[1], 200 * K2 * 1.6], (u) => 0.3 * u + 0.7 * Math.pow(u, 3)]])   // never settles: moving from the first frame and speeding up right into the cut, past the shared screen's edges
  const em = M.addSource(S, 'the email'); em.inPoint = LINE1; em.outPoint = F1; const y2 = gy(240 + 118), y3 = gy(264 + 118), x0 = gx(246)
  film(em, [[LINE1, LINE2, [x0 + 71, y2, 200], [x0 + 71, y2, 178]], [LINE2, F1, [x0 + 55, y3, 140], [x0 + 55, y3, 122]]])
  const put = (c, n, a, b, s0, s1) => { const L = M.addSource(c, n); L.inPoint = a; L.outPoint = b; L.position.setValue([960, 540]); L.scale.setValueAtTime(a, [s0, s0]); L.scale.setValueAtTime(b, [s1, s1]); return L }
  put(LMt, 'matt, silent', F1, F2, 100, 102); put(LMd, 'mandeep, silent', F2, F3, 104, 106); put(LMt, 'matt, closer', F3, F4, 112, 114); put(LMd, 'mandeep, closer', F4, DROP, 118, 120)
  put(LMt, "matt: i don't give a fuck", DROP, DUR, 108, 104)
  tkVox(M, 'rejection', [[SAY, 'mFuck']])
  // sound: the room; a whoosh on the push into the screen share; a low hit on each cut across the email and between our faces,
  // dropping lower each time; then the drop into Matt's line
  whoosh(M, LINE1 - 0.04, LINE1, 0.8)   // the push into the screen share: one long build, peaking on the cut
  ;[[LINE1, 0.45, 0.85], [LINE2, 0.4, 0.8], [F1, 0.3, 0.75], [F2, 0.26, 0.72], [F3, 0.3, 0.7], [F4, 0.26, 0.68], [DROP, 0.55, 0.6]].forEach(([t, g, r]) => sfx(M, 'impact', t, 0.7, 0, g, { rate: r }))
  const vg = rect(M, 'soft edges', 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); vg.opacity.setValue(55); vg.blur = 190
  M.markers = [[0, 'the call'], [LINE1, 'the email'], [F1, 'faces'], [DROP, 'the drop'], [SAY, "Matt: I don't give a fuck"]]
  return M
}
