// 2-3. The desktop (ported from scripts/buildDesktop.jsx): everything happens on Matt's Mac, cut like the MISSING trailer.
// FaceTime with Mandeep -> the Zoom invite lands -> sent to Mandeep on Discord -> Zoom: waiting, asleep, the interviewer joins.
// The camera cuts land on each speaker's first word (not on the line's lead-in room), so they follow the talking.
import { camWhooshes, sfx, typing, G, F, WHITE, BLACK, FONT, FONTB, MONO, P2, comp, rect, dot, path, text, icon, masked, logo, avatar, shadow, pane, span, press, pointer, adj, foot, typeOn, tkCam, tkClip, tkVox, tkLen, tkPre, tkPost, TK, FIT_M, FIT_D } from '../api.js'
import { M as tm, D as td } from '../takes.js'
import { discord, narrow, DC, DF, DB, DISCORD_ASSETS } from '../discord.js'

export const ASSETS = ['cheatingkit/landing_window.png', 'assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`), ...DISCORD_ASSETS]

export function build() {
  // FaceTime is timed to the recorded lines: F1 Matt, F2 Mandeep, F3 Matt, F4 Mandeep, F5 Matt; everything after moves by X
  // it rings while Matt calls "Mandeep... Mandeep... answer your fucking thing" (mRing from RING); Mandeep picks up right after
  // the FaceTime call plays as it happened: both takes straight through (no clip changes inside a picture), lined up by
  // their claps (Matt 14_23_08 at 6.302 s, Mandeep 23_22_41 at 34.625 s), with every pause over KEEP s trimmed down to KEEP.
  // A trim is a jump in both pictures at once, 0.15 s before the next word, where the camera swings to that speaker
  const RING = 0.2, ACCEPT = RING + tkLen('mRing') + 0.1, CALL = ACCEPT + 0.3, FT_SYNC = 34.625 - 6.302, KEEP = 0.9
  const isMd = (k) => /mandeep/.test(TK[k][0]), real = (k) => TK[k][1] - (isMd(k) ? FT_SYNC : 0), realEnd = (k) => TK[k][2] - (isMd(k) ? FT_SYNC : 0)
  // Mandeep picks up with "Yo, what's up?" (from his take, in sync with his picture); then Matt's first line. In the takes they
  // overlap (the call's delay), so the takes jump back between them, a moment where the camera is on Mandeep
  const YO = CALL + 0.2, YO_END = YO + (TK.mdYo[2] - TK.mdYo[1]), F1W = YO_END + 0.35
  const FTK = ['ft1', 'ftLog', 'ft2', 'ftAI', 'ft3'], WORDS = [F1W], SEG = [[-Infinity, YO - real('mdYo')], [F1W - 0.2, F1W - real('ft1')]]   // SEG: [from comp time, comp - real]
  for (let i = 1; i < FTK.length; i++) { let off = SEG[SEG.length - 1][1]; const skip = Math.max(0, real(FTK[i]) - realEnd(FTK[i - 1]) - KEEP); if (skip > 0) { const cj = real(FTK[i]) - 0.15 + off - skip; off -= skip; SEG.push([cj, off]) } WORDS.push(real(FTK[i]) + off) }
  const [F1, F2, F3, F4, F5] = FTK.map((k, i) => WORDS[i] - tkPre(k)), MAIL = F5 + tkPre('ft3') + 0.85, X = MAIL - 4.5   // the invite lands on "We use AI": the rest of Matt's line plays over it
  const MAC = 5.7 + X, CLICK = 6.9 + X, DISC = 7.3 + X, SENT = 9.1 + X, ZOOM = 9.5 + X, CLOCK = 10.4 + X, ASLEEP = 13.0 + X, JOIN = 17.0 + X, DUR = JOIN + 0.5 + tkLen('int1') - tkPost('int1') + 0.4   // ends 0.4 s after his last word (no dead hold into the interview)
  const GREEN = [0.2, 0.78, 0.35], REDB = [1, 0.27, 0.23], ZBLUE = [0.05, 0.36, 0.95], GLASS = [0.16, 0.14, 0.2], LITE = [0.97, 0.97, 0.98], GREY = [0.45, 0.45, 0.48]
  G.K = 1; G.DX = G.DY = 0
  // the cameras, at desktop time
  // ringing: Matt calling, straight on the take of his "Mandeep... Mandeep..." (in sync with its sound at RING): no fade
  const MCAM = comp('CAM · Matt · FaceTime', 1280, 720, DUR, [0, 0, 0]), R1 = TK.mRing[1] - tkPre('mRing'); tkClip(MCAM, TK.mRing[0], 0, R1 - RING, R1 + (CALL + 0.2 - RING), FIT_M).name = 'mRing'
  // in the call: each take as one run of clips that follows SEG (a new clip only at a trim)
  const callCam = (n, w, h, file, shift, fit) => { const c = comp('CAM · ' + n, w, h, DUR, [0, 0, 0]); SEG.forEach(([a, off], i) => { const c0 = Math.max(CALL - 0.1, a), c1 = i + 1 < SEG.length ? SEG[i + 1][0] : DUR; if (c1 > c0) tkClip(c, file, c0, c0 - off + shift, c1 - off + shift, fit).name = n + ' ' + (i + 1) }); return c }
  const MCALL = callCam('Matt · FaceTime call', 1280, 720, tm('14_23_08'), 0, FIT_M), pMan = callCam('Mandeep · FaceTime call', 1120, 1560, td('17_23_22_41'), FT_SYNC, { fx: 0.5, fy: 0.4, zoom: 1 })
  const zoomCam = (n, file, parts) => { const c = comp('CAM · ' + n, 1280, 800, DUR, [0, 0, 0]); for (const e of parts) tkClip(c, file, e[0], e[1], e[1] + (e[2] - e[0]), /Matt/.test(n) ? FIT_M : FIT_D); return c }
  const fMattZ = zoomCam('Matt · Zoom', tm('14_29_14'), [[ZOOM, 30, ASLEEP], [ASLEEP, 92 - (JOIN - ASLEEP), JOIN], [JOIN, 95.3, DUR]])
  const fManZ = zoomCam('Mandeep · Zoom', td('17_23_29_20'), [[ZOOM, 0, ASLEEP], [ASLEEP, 71.5 - (JOIN - ASLEEP), JOIN], [JOIN, 71.5, DUR]])
  // the interviewer's box opens straight on the take of his line (in sync with its sound at JOIN + 0.5): no listening clip, no fade
  const fInt = comp('CAM · Interviewer · Zoom', 1280, 800, DUR, [0, 0, 0]), I1 = TK.int1[1] - tkPre('int1'); tkClip(fInt, TK.int1[0], JOIN - 0.1, I1 - 0.6, I1 + (DUR - JOIN - 0.5), FIT_M).name = 'int1'
  G.K = 2
  const D = comp('mac · desktop', 3840, 2160, DUR, [0.3, 0.15, 0.5])
  const video = (src, name, x, y, w, h, r) => masked(D, src, name, x, y, w, h, r)
  const win = (n, x, y, w, h, col, dark) => { const L = [rect(D, n + ' shadow', x, y + 14, w + 26, h + 26, [0.06, 0.03, 0.1], null, 26), rect(D, n, x, y, w, h, col, dark ? [0.3, 0.3, 0.33] : [0.8, 0.8, 0.82], 14, 1)]; L[0].opacity.setValue(70); L[0].blur = 70
    ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => L.push(dot(D, n + ' light ' + i, x - w / 2 + 24 + i * 21, y - h / 2 + 22, 13, c))); return L }
  // wallpaper
  rect(D, 'wallpaper', 960, 540, 1920, 1080, [0.36, 0.17, 0.62])
  path(D, 'wallpaper wave 1', [[[-1100, -700], [1100, -700], [1100, -120], [300, 60], [-420, -220], [-1100, 180]]], 960, 540, [0.86, 0.42, 0.66], null, 0, true)
  path(D, 'wallpaper wave 2', [[[-1100, 700], [1100, 700], [1100, 120], [420, 330], [-260, 110], [-1100, 420]]], 960, 540, [0.2, 0.11, 0.43], null, 0, true)
  adj(D, 'wallpaper blur').blur = 150
  // menu bar, the clock, folders, dock
  rect(D, 'menu bar', 960, -86, 2300, 228, [0.12, 0.07, 0.2]).opacity.setValue(55)
  icon(D, 'logos/apple_white.svg', 'apple', 26, 14, 17); for (let i = 0, mx = 50, ms = ['Finder', 'File', 'Edit', 'View', 'Go', 'Window', 'Help']; i < ms.length; i++) { text(D, 'menu ' + ms[i], ms[i], mx, 20, 15, WHITE, i ? FONT : FONTB); mx += ms[i].length * 8.2 + 24 }
  // one layer per digit so nothing jumps sideways. It runs 3:00 to 3:47 in the CLOCK shot, faster and faster
  text(D, 'clock date', 'Thu 17 Dec', 1824, 20, 15, WHITE, FONT, 'r'); text(D, 'clock pm', 'PM', 1890, 20, 15, WHITE, FONT, 'r'); text(D, 'clock colon', ':', 1842, 19, 15, WHITE, FONT, 'c')
  const RUN = CLOCK + 0.45, STOP = ASLEEP - 0.4, minuteAt = (t) => (t < DISC ? 178 : t < ZOOM ? 179 : t < RUN ? 180 : 180 + Math.min(47, 1 + Math.floor(46 * Math.pow(Math.min(1, (t - RUN) / (STOP - RUN)), 2.6) + 0.001)))
  ;[['clock hour', 1835.5], ['clock tens', 1849], ['clock ones', 1858]].forEach(([n, x], d) => { const L = text(D, n, '0', x, 20, 15, WHITE, FONT, 'c'); L.text.str.expression = (t) => { const mn = minuteAt(Math.floor(t * F) / F + 0.001); return String([Math.floor(mn / 60), Math.floor((mn % 60) / 10), mn % 10][d]) } })
  ;['launch video', 'cheatingkit', 'log', 'invoices'].forEach((f, i) => { rect(D, 'folder tab ' + i, 1848, 228 + i * 112, 30, 12, [0.32, 0.68, 0.93], null, 4); rect(D, 'folder ' + i, 1862, 254 + i * 112, 66, 48, [0.42, 0.77, 0.98], null, 7); text(D, 'folder name ' + i, f, 1862, 298 + i * 112, 14, WHITE, FONTB, 'c') })
  rect(D, 'dock', 960, 1026, 520, 84, [0.75, 0.68, 0.85], WHITE, 22, 1).opacity.setValue(38)
  ;['finder', 'facetime', 'mail', 'discord', 'zoom', 'claude'].forEach((a, i) => logo(D, a, 'app ' + a, 750 + i * 84, 1026, 62))

  // --- the mess on the desktop, as in MISSING: windows piled behind the call
  const PAPER = [0.98, 0.98, 0.98], TAB = [0.87, 0.87, 0.89]
  win('terminal', 190, 360, 480, 520, [0.08, 0.08, 0.09], 1); ['~ % claude', 'Opus 5.5', '', '> fix the landing page'].forEach((s, i) => s && text(D, 'terminal ' + i, s, 20, 170 + i * 34, 19, i === 1 ? [0.85, 0.47, 0.34] : [0.8, 0.8, 0.8], MONO))
  win('notes', 170, 830, 560, 380, [0.96, 0.96, 0.95]); ['Launch video', 'FaceTime, then the Zoom interview.', 'Buy Claude. It says no.', 'We lose our minds.'].forEach((s, i) => text(D, 'notes ' + i, s, 40, 710 + i * 42, i ? 21 : 27, i ? GREY : BLACK, i ? FONT : FONTB))
  const LB = win('browser', 690, 470, 900, 820, PAPER); LB[0].shape.round.v = LB[1].shape.round.v = 0   // square corners on the browser
  rect(D, 'browser tabs', 690, 82, 898, 44, TAB, null, 0); rect(D, 'browser tab', 480, 86, 230, 34, PAPER, null, 8); text(D, 'browser tab text', 'CheatingKit', 400, 92, 16, BLACK)
  ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(D, 'browser light ' + i, 264 + i * 21, 82, 13, c))
  rect(D, 'browser bar', 690, 124, 840, 34, [0.93, 0.93, 0.94], null, 17); text(D, 'browser url', 'cheatingkit.com', 300, 130, 16, GREY)
  // the real landing page (cheatingkit-frontend at 1199 x 979 css px, 1.5x), under the URL bar, clipped to the window
  const sImg = foot('cheatingkit/landing_window.png'), sL = D.addSource(sImg, 'site screenshot'), sS = ((898 * G.K) / sImg.width) * 100; sL.scale.setValue([sS, sS]); sL.position.setValue(P2(690, 147 + (sImg.height * sS) / 100 / G.K / 2))
  const sM = rect(D, 'site screenshot matte', 690, 470, 900, 820, WHITE); sL.moveBefore(LB[1]); sM.moveBefore(sL); sL.setTrackMatte(sM)
  win('messages', 1500, 620, 600, 700, WHITE); rect(D, 'messages top', 1500, 292, 598, 44, [0.95, 0.95, 0.96], null, 12); for (let i = 0; i < 3; i++) dot(D, 'messages light ' + i, 1224 + i * 21, 292, 13, [0.8, 0.8, 0.82]); text(D, 'messages to', 'To: Mandeep', 1440, 299, 18, GREY)
  ;[['yo', 1752, 520, 1], ['you about?', 1718, 570, 1], ['2 mins', 1252, 630, 0], ['interview is at 3', 1692, 700, 1], ['calling you now', 1290, 760, 0]].forEach((b, i) => { const bw = b[0].length * 10.5 + 32, x = b[3] ? 1782 - bw / 2 : 1222 + bw / 2
    rect(D, 'bubble ' + i, x, b[2], bw, 38, b[3] ? [0.04, 0.52, 1] : [0.91, 0.91, 0.93], null, 19); text(D, 'bubble text ' + i, b[0], x, b[2] + 7, 19, b[3] ? WHITE : BLACK, FONT, 'c') })
  rect(D, 'imessage box', 1500, 930, 520, 40, WHITE, [0.82, 0.82, 0.84], 20, 1.5); text(D, 'imessage', 'iMessage', 1262, 937, 18, [0.7, 0.7, 0.72])
  rect(D, 'sticky blue', 560, 890, 330, 230, [0.68, 0.77, 0.98]); ['LAUNCH', '- film the intro', '- record the demo', '- post it'].forEach((s, i) => text(D, 'sticky blue ' + i, s, 412, 816 + i * 34, 22, BLACK, i ? FONT : FONTB))
  rect(D, 'sticky yellow', 1640, 1000, 330, 170, [0.99, 0.96, 0.6]); ['TO DO', '- find clients', '- buy Claude'].forEach((s, i) => text(D, 'sticky yellow ' + i, s, 1492, 954 + i * 34, 22, BLACK, i ? FONT : FONTB))

  // --- 1. FaceTime: it rings with your own camera under it, then the caller's phone fills the window
  const CX = 1530, CW = 460, HD = [0.155, 0.15, 0.155]
  const rs = rect(D, 'ring shadow', CX, 330, CW + 30, 560, [0.05, 0.02, 0.08], null, 26); rs.opacity.setValue(70); rs.blur = 70
  span([rs, rect(D, 'ring camera back', CX, 355, CW, 430, HD), video(MCAM, 'ring my camera', CX, 355, CW, 430, 0), rect(D, 'ring header', CX, 94, CW, 96, HD)], 0, CALL)
  span([dot(D, 'ring avatar', CX - 190, 94, 56, [0.95, 0.75, 0.86]), text(D, 'ring avatar text', 'M', CX - 190, 104, 28, BLACK, FONTB, 'c'), text(D, 'ring name', 'Mandeep', CX - 148, 87, 23, WHITE, FONTB), text(D, 'ring kind', 'FaceTime', CX - 148, 115, 20, [0.85, 0.85, 0.87]),
    rect(D, 'ring split', CX + 96, 94, 1.5, 96, [0.5, 0.5, 0.52]), rect(D, 'ring split 2', CX + 163, 94, 134, 1.5, [0.5, 0.5, 0.52]), text(D, 'accept', 'Accept', CX + 150, 78, 21, [0.62, 0.93, 0.7], FONTB, 'c'), text(D, 'decline', 'Decline', CX + 150, 126, 21, [0.95, 0.52, 0.56], FONTB, 'c')], 0, ACCEPT)
  for (let i = 0; i < 2; i++) span([path(D, 'chevron ' + i, [[[-5, -3], [0, 3], [5, -3]]], CX + 212, 71 + i * 48, null, WHITE, 2), rect(D, 'chevron line ' + i, CX + 196, 70 + i * 48, 1.5, 28, [0.45, 0.45, 0.47])], 0, ACCEPT)
  span([text(D, 'connecting name', 'Mandeep', CX, 90, 25, WHITE, FONTB, 'c'), text(D, 'connecting', 'connecting...', CX, 120, 19, [0.9, 0.9, 0.92], FONT, 'c')], ACCEPT, CALL)
  const VX = 1090, VY = 575, VW = 560, VH = 780, fs = rect(D, 'call shadow', VX, VY + 16, VW + 34, VH + 34, [0.05, 0.02, 0.08], null, 30); fs.opacity.setValue(75); fs.blur = 80
  const fw = [fs, video(pMan, 'mandeep on his phone', VX, VY, VW, VH, 16), rect(D, 'call edge', VX, VY, VW, VH, null, [0.35, 0.33, 0.34], 16, 1.5), dot(D, 'shutter', VX + 236, VY - 346, 30, null, WHITE, 2.5), dot(D, 'shutter in', VX + 236, VY - 346, 21, WHITE)]
  ;[[-190, [0.3, 0.29, 0.3]], [-112, WHITE], [-34, WHITE], [44, [0.93, 0.36, 0.34]]].forEach((b, i) => fw.push(dot(D, 'call button ' + i, VX + b[0], VY + 330, 44, b[1])))
  fw.push(rect(D, 'side panel', VX - 190, VY + 330, 18, 14, null, WHITE, 3, 2), rect(D, 'call mic', VX - 112, VY + 326, 9, 16, HD, null, 4), path(D, 'call mic stand', [[[-7, 0], [-5, 6], [0, 8], [5, 6], [7, 0]], [[0, 8], [0, 12]]], VX - 112, VY + 327, null, HD, 2),
    rect(D, 'call cam', VX - 37, VY + 330, 17, 13, HD, null, 3), path(D, 'call cam lens', [[[0, -2], [6, -6], [6, 6], [0, 2]]], VX - 27, VY + 330, HD, null, 0, true), path(D, 'call end', [[[-7, -7], [7, 7]], [[7, -7], [-7, 7]]], VX + 44, VY + 330, null, WHITE, 3))
  fw.push(video(MCALL, 'matt in the corner', VX + 184, VY + 270, 160, 196, 14), rect(D, 'corner edge', VX + 184, VY + 270, 160, 196, null, [0.3, 0.3, 0.32], 14, 1)); span(fw, CALL, DISC)
  // --- 2. the invite lands
  span([rect(D, 'mail push', 1650, 96, 470, 104, GLASS, [0.36, 0.33, 0.42], 18, 1), logo(D, 'mail', 'mail push icon', 1466, 96, 60), text(D, 'mail push 1', 'Your Zoom interview is booked', 1512, 90, 22, WHITE, FONTB), text(D, 'mail push 2', 'Today at 3:00 PM', 1512, 117, 19, [0.78, 0.76, 0.84])], MAIL, MAC)
  const mw = win('mail', 1010, 540, 1000, 700, LITE); mw.push(text(D, 'mail subject', 'Your Zoom interview is booked', 560, 290, 38, BLACK, FONTB), dot(D, 'mail avatar', 586, 356, 52, [0.5, 0.6, 0.62]), text(D, 'mail from', 'Interviewer', 626, 350, 22, BLACK, FONTB), text(D, 'mail to', 'to me', 626, 376, 18, GREY), text(D, 'mail body 1', 'Hi Matthew,', 560, 446, 25, BLACK), text(D, 'mail body 2', 'Looking forward to hearing about the agency.', 560, 484, 25, BLACK))
  mw.push(rect(D, 'mail invite', 1010, 640, 900, 200, WHITE, [0.85, 0.85, 0.88], 14, 1), text(D, 'mail when', 'Today, 3:00 PM', 600, 600, 30, BLACK, FONTB), text(D, 'mail where', 'Zoom meeting', 600, 634, 22, GREY), logo(D, 'zoom', 'mail zoom logo', 1400, 612, 62))
  const jb = rect(D, 'join button', 750, 690, 300, 58, ZBLUE, null, 12), jt = text(D, 'join text', 'Join Zoom Meeting', 750, 698, 24, WHITE, FONTB, 'c')
  jt.parent = jb; const jp = jb.position.v, tp = jt.position.v; jt.position.setValue([tp[0] - jp[0], tp[1] - jp[1]])   // parented: the text rides the button's press
  mw.push(jb, jt); span(mw, MAC, DISC); press(jb, CLICK)
  // --- 3. sends it to Mandeep on Discord: the same Discord as the DMs shots (discord.js at full size in its own comp, in a
  // window on the desktop), an ongoing chat; he types in the message box and each message lands with his avatar, the chat
  // scrolling up to make room
  const aMatt = avatar('Matt', 'footage/matt_laptop.jpg', 0.519, 0.36, 2.0), aMan = avatar('Mandeep', 'footage/mandeep_laptop.jpg', 0.487, 0.3, 2.3)
  const MSG = ['yo join this', 'zoom.us/j/000-000-000'], m1at = DISC + 0.15, e1 = m1at + MSG[0].length / 20, e2 = e1 + 0.2 + MSG[1].length / 26, S1 = e1 + 0.12, S2 = e2 + 0.12
  G.K = 2; G.DX = 0; G.DY = -218; const C = comp('discord · invite · ui', 3840, 2160, ZOOM - DISC + 0.5, DC.base); discord(C, 1080, false, aMatt, aMan)
  ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(C, 'light ' + i, 24 + i * 25, 129, 15, c))
  rect(C, 'dms cover', 1000, 745, 1020, 720, DC.chat)
  const T0 = -DISC   // C runs from DISC: comp time = desktop time - DISC
  const scroll = (t) => (t >= S2 + T0 ? -29 : 0) + (t >= S1 + T0 ? -90 : 0), msg = (Ls) => { const K = G.K; Ls.forEach((L) => { for (const X of [L, L.matte].filter(Boolean)) { const p = X.position.v; X.position.expression = (t) => [p[0], p[1] + scroll(t) * K] } }) }   // in comp px (K = 2); an avatar's round mask moves with it
  const group = (n, who, face, time, lines, y) => { const Ls = [masked(C, face, n + ' avatar', 514, y - 34, 50, 50, 25), narrow(text(C, n + ' name', who, 559, y - 41, 19.5, DC.white, DB)), narrow(text(C, n + ' time', time, 559 + (who === 'Matt' ? 46 : 88) + 8, y - 41, 14, DC.dim, DF))]
    lines.forEach((l, i) => Ls.push(narrow(text(C, n + ' line ' + i, l[0], 559, y - 14 + i * 29, 19.5, l[1] || DC.body, DF)))); return Ls }
  // the chat so far, laid out bottom-up like the DMs (a new author starts a group: avatar, name, time; the same author adds a line)
  const HIST = [['Mandeep', '2:31 PM', ['did u push the fix']], ['Matt', '2:33 PM', ['which fix']], ['Mandeep', '2:33 PM', ['the login one', 'its still broken']], ['Matt', '2:41 PM', ['ye', 'kind of']], ['Mandeep', '2:42 PM', ['kind of??']]]
  { let y = 1093; for (let i = HIST.length - 1; i >= 0; i--) { const [who, time, ls] = HIST[i], top = y - 29 * (ls.length - 1); msg(group('before ' + (i + 1), who, who === 'Matt' ? aMatt : aMan, time, ls.map((l) => [l]), top)); y = top - 90 } }
  const sent1 = group('sent', 'Matt', aMatt, '2:59 PM', [[MSG[0]]], 1093 + 90); msg(sent1); span(sent1, S1 + T0)
  const sent2 = narrow(text(C, 'sent line 2', MSG[1], 559, 1093 + 90 - 14 + 29, 19.5, [0.32, 0.59, 0.93], DF)); msg([sent2]); span(sent2, S2 + T0)
  // the message box: the hint, then what he types
  const hint = narrow(text(C, 'box hint', 'Message @Mandeep', 559, 1150, 20, DC.dim, DF)), t1 = narrow(text(C, 'box typing 1', MSG[0], 559, 1150, 20, DC.body, DF)), t2 = narrow(text(C, 'box typing 2', MSG[1], 559, 1150, 20, DC.body, DF))
  typeOn(t1, m1at + T0, 20); typeOn(t2, e1 + 0.2 + T0, 26); span(hint, 0, 0.18); span(t1, 0, S1 + T0); span(t2, S1 + T0, S2 + T0); span(narrow(text(C, 'box hint 2', 'Message @Mandeep', 559, 1150, 20, DC.dim, DF)), S2 + T0)
  // the window on the desktop (as discordDesk lays it out)
  G.K = 2; G.DX = G.DY = 0
  const dsh = shadow(D, 'discord', 960, 508, 1560, 877), dp = pane(D, C, 'discord', 960, 508, 1560, 877, 1920, 1080, 1560 / 3840, 14), de = rect(D, 'discord edge', 960, 508, 1560, 877, null, [0.3, 0.3, 0.33], 14, 1)
  dp.startTime = DISC; dp.inPoint = DISC; dp.outPoint = ZOOM; span([dsh, dp, de], DISC, ZOOM)
  // --- 4. Zoom: waiting, asleep, then the interviewer's box
  const zw = win('zoom', 960, 545, 1500, 860, [0.1, 0.1, 0.11], 1); zw.push(text(D, 'zoom title', 'Zoom Meeting', 960, 142, 18, WHITE, FONTB, 'c'), rect(D, 'zoom bar', 960, 940, 1500, 60, [0.14, 0.14, 0.15], null, 12), rect(D, 'zoom leave', 1640, 940, 92, 38, REDB, null, 10), text(D, 'zoom leave text', 'Leave', 1640, 947, 18, WHITE, FONTB, 'c')); span(zw, ZOOM)
  span([video(fMattZ, 'zoom matt waiting', 600, 530, 690, 460, 14), video(fManZ, 'zoom mandeep waiting', 1320, 530, 690, 460, 14), text(D, 'zoom waiting', 'Waiting for the host', 960, 850, 26, [0.75, 0.75, 0.78], FONT, 'c')], ZOOM, ASLEEP)
  span([video(fMattZ, 'zoom matt sleeping', 600, 530, 690, 460, 14), video(fManZ, 'zoom mandeep sleeping', 1320, 530, 690, 460, 14), text(D, 'zoom still waiting', 'Waiting for the host', 960, 850, 26, [0.75, 0.75, 0.78], FONT, 'c')], ASLEEP, JOIN)
  span([video(fMattZ, 'zoom matt', 600, 345, 560, 330, 14), video(fManZ, 'zoom mandeep', 1320, 345, 560, 330, 14), video(fInt, 'zoom interviewer', 960, 715, 620, 365, 14)], JOIN)
  span([rect(D, 'joined', 400, 860, 330, 44, [0.05, 0.05, 0.06], null, 10), text(D, 'joined text', 'Interviewer joined', 400, 867, 20, WHITE, FONT, 'c')], JOIN, JOIN + 1.8)
  pointer(D, [[0, 1690, 330], [ACCEPT - 0.75, 1690, 330], [ACCEPT - 0.1, 1696, 74], [CALL - 0.034, 1696, 74], [CALL, 1500, 520], [MAIL + 0.4, 1500, 520], [MAIL + 0.95, 1640, 110], [MAC, 1640, 110], [MAC + 0.4, 1120, 560], [CLICK - 0.08, 768, 692], [DISC, 768, 692], [DISC + 0.1, 1120, 730], [ZOOM, 1120, 730], [ZOOM + 0.1, 1560, 800], [DUR, 1560, 800]], 1.25)

  // the cuts: [start, end, from [x, y, width], to [x, y, width]] in desktop px, a slow drift inside each.
  // FaceTime cuts land on the first word of each line (W2..W5), not on the lead-in room before it
  const W2 = WORDS[1] - 0.15, W3 = WORDS[2] - 0.15, W4 = WORDS[3] - 0.15, W5 = WORDS[4] - 0.15   // the camera swings on each trim
  const S = [[0, ACCEPT * 0.45, [1560, 150, 600], [1560, 150, 580]], [ACCEPT * 0.45, CALL, [1430, 300, 1060], [1440, 296, 1020]], [CALL, W2, [1010, 580, 1760], [1015, 580, 1640]], [W2, W3, [VX + 20, VY - 60, 1120], [VX + 20, VY - 64, 1080]],
    [W3, W4, [VX + 130, VY + 262, 520], [VX + 130, VY + 262, 490]], [W4, W5, [VX + 20, VY - 60, 1060], [VX + 20, VY - 64, 1000]], [W5, MAIL, [VX + 130, VY + 262, 500], [VX + 130, VY + 262, 450]],
    [MAIL, MAC, [1640, 150, 640], [1640, 145, 590]], [MAC, 6.35 + X, [1010, 480, 1180], [1000, 490, 1120]], [6.35 + X, DISC, [800, 660, 560], [775, 672, 480]], [DISC, SENT, [820, 800, 760], [830, 805, 700]], [SENT, ZOOM, [960, 520, 1560], [960, 520, 1620]],
    [ZOOM, CLOCK, [960, 540, 1760], [960, 540, 1700]], [CLOCK, ASLEEP, [1822, 18, 230], [1822, 18, 196], 1], [ASLEEP, ASLEEP + 1.4, [960, 540, 1760], [960, 540, 1700]], [ASLEEP + 1.4, ASLEEP + 2.7, [600, 530, 760], [600, 530, 720]], [ASLEEP + 2.7, JOIN, [1320, 530, 760], [1320, 530, 720]], [JOIN, JOIN + 1.4, [960, 540, 1720], [960, 540, 1660]], [JOIN + 1.4, DUR, [960, 710, 800], [960, 710, 740]]]
  const M = comp('DESKTOP · master', 1920, 1080, DUR, [0, 0, 0]), dl = M.addSource(D, 'desktop'); dl.collapse = true; dl.position.setValue([960, 540])
  const cam0 = (t) => { const sh = S.find((s) => t >= s[0] - 0.001 && t < s[1] - 0.001) || S[S.length - 1], u = (t - sh[0]) / (sh[1] - sh[0]), a = sh[2], b = sh[3], w = a[2] + (b[2] - a[2]) * u, hh = (w * 9) / 16
    let x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; if (!sh[4]) { x = Math.max(w / 2, Math.min(1920 - w / 2, x)); y = Math.max(hh / 2, Math.min(1080 - hh / 2, y)) } return [x, y, w] }
  // the talking parts don't cut: in the FaceTime call and as the interviewer asks his first question, the camera glides
  // (snappy, two smoothing stages, motion-blurred) from framing to framing instead of cutting between them
  const GLIDE = [[CALL, MAIL], [JOIN, DUR]].map(([a, b]) => { const STEP = 1 / 120, TAU = 0.085, P = []; let p1 = cam0(a), p2 = p1.slice()
    for (let t = a; t <= b + STEP; t += STEP) { const g = cam0(Math.min(t, b - 0.002)), k = 1 - Math.exp(-STEP / TAU); p1 = p1.map((v, q) => v + (g[q] - v) * k); p2 = p2.map((v, q) => v + (p1[q] - v) * k); P.push(p2.slice()) } return [a, b, P, STEP] })
  const cam = (t) => { for (const [a, b, P, STEP] of GLIDE) if (t >= a && t < b) { const f = Math.min(P.length - 1.001, (t - a) / STEP), n = Math.floor(f), u = f - n; return P[n].map((v, q) => v + (P[n + 1][q] - v) * u) }
    return cam0(Math.floor(t * F + 1e-6) / F) }
  dl.motionBlur = true
  // sound: a whoosh on every camera move; a tick each time the clock's minute turns (faster and faster); the room
  camWhooshes(M, cam, 0, DUR, { gain: 0.8 })
  { let last = minuteAt(RUN - 0.01), n = 0; for (let t = RUN; t < STOP + 0.5; t += 1 / 120) { const m = minuteAt(t); if (m !== last) { sfx(M, 'tick', t, 0.14, 0, 0.5, { pan: 0.6, rate: 1 + 0.04 * (n++ % 3) }); last = m } } }
  dl.anchor.expression = (t) => { const c = cam(t); return [c[0] * 2, c[1] * 2] }; dl.scale.expression = (t) => { const c = cam(t); return [96000 / c[2], 96000 / c[2]] }
  G.K = 1; G.DX = G.DY = 0; const vg = rect(M, 'soft edges', 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); vg.opacity.setValue(62); vg.blur = 190
  tkVox(M, 'desktop', [[RING, 'mRing'], [YO - tkPre('mdYo'), 'mdYo'], [F1, 'ft1'], [F2, 'ftLog'], [F3, 'ft2'], [F4, 'ftAI'], [F5, 'ft3'], [JOIN + 0.5, 'int1']])
  // sound effects: FaceTime rings until he accepts, the invite's notification, the Join click, his typing on Discord,
  // a soft notification as the interviewer joins
  sfx(M, 'ring', 0, ACCEPT, 0, 0.6); sfx(M, 'click', ACCEPT - 0.05, 0.32, 0, 0.9); sfx(M, 'notify', MAIL, 1.0, 0, 0.8); sfx(M, 'click', MAC - 0.05, 0.32, 0, 0.9); sfx(M, 'click', CLICK, 0.32, 0, 0.9)   // opens the invite, then Join
  typing(M, DISC + 0.15, e1 - DISC - 0.15); typing(M, e1 + 0.2, e2 - e1 - 0.2); sfx(M, 'click', e2 + 0.1, 0.32, 0, 0.5); sfx(M, 'notify', JOIN, 1.0, 0, 0.45)
  M.markers = [[0, 'FaceTime rings'], [CALL, 'call'], [MAIL, 'invite lands'], [DISC, 'Discord'], [ZOOM, 'Zoom: waiting'], [ASLEEP, 'asleep'], [JOIN, 'interviewer joins']]
  return M
}
