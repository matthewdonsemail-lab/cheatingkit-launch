// 4. The interview (ported from scripts/buildInterview.jsx): the Zoom call full screen, gallery view, and the camera cuts
// to whoever is talking (the interviewer bottom centre). Pauses are left in on purpose: the silences are the joke.
// Cuts and the active-speaker frame land on each speaker's first word, not on the lead-in room before it.
import { G, WHITE, FONT, FONTB, camWhooshes, filmCam, comp, rect, dot, text, masked, span, film, tkCam, tkVox, tkLen, tkPre, FIT_M, FIT_D, deskBase, shadow, pane } from '../api.js'
import { M as tm, D as td, realAt, tkPost } from '../takes.js'
import CAPS from '../captions.json'
export const ASSETS = ['assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`)]

export const SEQ = [['I', 'intQ1', 'gap', -0.15], ['D', 'mdA1', 'gap', 0.8], ['I', 'intQ2', 'gap', 0.25], ['M', 'mA2', 'gap', 0.8], ['I', 'intQ3', 'gap', -0.15], ['D', 'mdA3', 'gap', 0.8], ['I', 'intQ4', 'gap', 0.25], ['M', 'mA4', 'gap', -0.1], ['D', 'mdA4', 'gap', 0.8],
  ['I', 'intQ5', 'real'], ['D', 'mdA5', 'real'], ['M', 'mBasic', 'real'], ['D', 'mdShut', 1.15], ['D', 'mdTrans', 'real'], ['I', 'intBye', 1.2]]   // [who, line, pause after]
// the last question plays as it happened: 'real' puts the next line where it came in the recordings, lined up by the claps
// (takes.js SYNC), so the pauses, the cut-in and the shout land as they did. A number is a pause chosen by hand: after the
// shout the real gap runs 11 s of nothing: "Come on" is cut and the transition line comes in 0.15 s after "Matthew!" (1.15 s word to word), a J-cut.
// 'gap', g: the next line's first word comes g s after this line's last word (negative = it cuts in over the end: Mandeep
// jumps in on the questions). Before a question PART 1 cuts at (it comes back from a cutaway) the gap stays 0.8 s, more than
// the question's lead-in, so the piece before never ends inside a word
for (let i = 0; i < SEQ.length - 1; i++) { const s = SEQ[i]; if (s[2] === 'gap') { const n = SEQ[i + 1][1]; s[2] = s[3] - tkPost(s[1]) - tkPre(n); s.length = 3 } }
for (let i = 0; i < SEQ.length; i++) { const s = SEQ[i]; if (s[2] === 'real') { const n = SEQ[i + 1][1]; s[2] = realAt(n) - realAt(s[1]) - tkLen(s[1]) + tkPre(s[1]) - tkPre(n) } }
// a hand-picked number after a line in the synced run is the gap from its first word to the next line's first word
SEQ.forEach((s, i) => { if (s[1] === 'mdShut') { const n = SEQ[i + 1][1]; s[2] = s[2] - tkLen(s[1]) + tkPre(s[1]) - tkPre(n) } })

// where the cutaways come in over shots 9 and 11 (PART 1 cuts there; the camera rushes in, expo, up to that moment):
// the second DMs on Mandeep's "We are very accountable", the Log search on his "We even use it on ourselves"
export const cutawayAt = (k) => lineAt(k) + (k === 'mdA3' ? CAPS.mdA3.chunks[1][0] : tkPre(k))
// the questions after a cutaway are J-cuts: the question is heard over the end of the cutaway (as it rushes out) and the
// picture comes back on the interviewer QLEAD[k] s into the question. JCUT(k) = from the sound's start to that picture cut
export const QLEAD = { intQ3: 0.9, intQ4: 2.4, intQ5: 2.0 }, JCUT = (k) => (QLEAD[k] != null ? tkPre(k) + QLEAD[k] : 0)   // longer leads where the cutaway runs on past the last line
// where a line starts in the interview (its sound's start, lead-in included)
export function lineAt(k) { let t = 0.6; for (const s of SEQ) { if (s[1] === k) return t; t += tkLen(s[1]) + s[2] } return null }

export function build() {
  let t = 0.6; const AT = []; for (const s of SEQ) { AT.push(t); t += tkLen(s[1]) + s[2] } const DUR = t
  // where each line's camera cut lands: on its first word, except the questions PART 1 cuts the scene at (a cutaway comes
  // back on them), which start their shot right at the cut-in so we never come back on the wrong person
  const SPLIT = ['intQ2', 'intQ3', 'intQ4', 'intQ5'], WORD = SEQ.map((s, i) => AT[i] + (SPLIT.includes(s[1]) ? JCUT(s[1]) : tkPre(s[1])))
  G.K = 1; G.DX = G.DY = 0
  // each take runs on after its line until the next speaker's first word + 0.7 s (the camera has gone to them), then fades
  // back to the listening loop out of shot. (So the same take never plays in two tiles at once either: Matt plays both parts.)
  const lines = (w) => SEQ.map((s, i) => [s, i]).filter(([s]) => s[0] === w).map(([s, i]) => { let j = i + 1; while (j < SEQ.length && SEQ[j][0] === w) j++; return [AT[i], s[1], s[1] === 'mBasic' ? WORD[i + 2] + 1.6 : j < SEQ.length ? WORD[j] + 0.7 : DUR] })   // mBasic: Matt stays on through the shout (the camera is on his face)
  // listening: footage where they really are quiet (found from each take's sound), played forward then backward so the loop
  // has no seam (tools: ffmpeg split + reverse + concat). Matt: 14_31_57 119.3-121.7; the interviewer: 14_35_06 72.0-74.6
  // (another quiet moment, so the two never match); Mandeep: 23_35_12 12.5-32.5 (after the clap)
  const LISTEN = { M: 'footage/rec/matt/WIN_LISTEN_matt.mp4', I: 'footage/rec/matt/WIN_LISTEN_int.mp4', D: 'footage/rec/mandeep/MD_WIN_LISTEN_mandeep.mp4' }
  const SRC = { M: tkCam('Matt · interview', 1280, 720, DUR, FIT_M, [LISTEN.M, 0, 4.8, 'seamless'], lines('M')), D: tkCam('Mandeep · interview', 1280, 720, DUR, FIT_D, [LISTEN.D, 0, 40, 'seamless'], lines('D')), I: tkCam('Interviewer · interview', 1280, 720, DUR, FIT_M, [LISTEN.I, 0, 5.2, 'seamless'], lines('I')) }
  // Zoom, gallery view, full screen on Matt's Mac (desktop px, K = 2)
  G.K = 2; const Z = comp('zoom · interview', 3840, 2160, DUR, [0.1, 0.1, 0.11])
  rect(Z, 'zoom', 960, 540, 1920, 1080, [0.1, 0.1, 0.11]); rect(Z, 'zoom top', 960, 22, 1920, 44, [0.14, 0.14, 0.15]); text(Z, 'zoom title', 'Zoom Meeting', 960, 29, 18, WHITE, FONTB, 'c')
  ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(Z, 'light ' + i, 24 + i * 21, 22, 13, c))
  rect(Z, 'zoom bar', 960, 1052, 1920, 56, [0.14, 0.14, 0.15]); ['Mute', 'Stop Video', 'Participants', 'Chat', 'Share Screen', 'Record', 'Reactions'].forEach((b, i) => text(Z, 'bar ' + b, b, 420 + i * 170, 1060, 16, [0.85, 0.85, 0.87], FONT, 'c'))
  rect(Z, 'zoom end', 1820, 1052, 92, 36, [1, 0.27, 0.23], null, 8); text(Z, 'zoom end text', 'End', 1820, 1059, 17, WHITE, FONTB, 'c')
  const TW = 840, TH = 472, TILE = { M: [500, 300], D: [1420, 300], I: [960, 790] }, NAME = { M: 'Matt', D: 'Mandeep', I: 'Interviewer' }
  for (const k in TILE) { const p = TILE[k]; rect(Z, 'tile back ' + k, p[0], p[1], TW, TH, [0.05, 0.05, 0.06], null, 10); masked(Z, SRC[k], 'tile ' + NAME[k], p[0], p[1], TW, TH, 10)
    const nw = NAME[k].length * 10 + 24; rect(Z, 'name back ' + k, p[0] - TW / 2 + 12 + nw / 2, p[1] + TH / 2 - 24, nw, 30, [0, 0, 0], null, 4); text(Z, 'name ' + k, NAME[k], p[0] - TW / 2 + 24, p[1] + TH / 2 - 17, 17, WHITE, FONT) }
  // the speaker's tile gets Zoom's active-speaker frame, while they talk
  SEQ.forEach((s, i) => { const q = TILE[s[0]]; span(rect(Z, 'speaking ' + (i + 1), q[0], q[1], TW + 6, TH + 6, null, [0.3, 0.85, 0.35], 12, 4), WORD[i], AT[i] + tkLen(s[1])) })
  // the cut: wide on the gallery, then onto each speaker as they start; wide again for the last question and the goodbye
  // the call as a window on Matt's Mac desktop (as the Discord shots are): the tight shots look the same as before, and the
  // openings back from the DMs start on the whole desktop. WS = desktop px per Zoom px; wz maps a Zoom framing onto the desktop
  const WX = 960, WY = 548, WW = 1600, WS = WW / 1920, wz = (v) => [WX + (v[0] - 960) * WS, WY + (v[1] - 540) * WS, v[2] * WS]
  G.K = 2; const DK = comp('mac · zoom', 3840, 2160, DUR); deskBase(DK, 'Thu 17 Dec  3:02 PM', ['zoom.us', 'Meeting', 'Edit', 'View', 'Window', 'Help'])
  shadow(DK, 'zoom', WX, WY, WW, WW * 9 / 16); pane(DK, Z, 'zoom', WX, WY, WW, WW * 9 / 16, 1920, 1080, WW / 3840, 14); rect(DK, 'zoom edge', WX, WY, WW, WW * 9 / 16, null, [0.3, 0.3, 0.33], 14, 1)
  G.K = 1; const M = comp('INTERVIEW · master', 1920, 1080, DUR, [0, 0, 0]), L = M.addSource(DK, 'desktop')
  const SH = [[0, WORD[0], [960, 540, 1920], [960, 540, 1840]]]
  SEQ.forEach((s, i) => { const w = s[0], c0 = TILE[w], a = WORD[i], b = i + 1 < SEQ.length ? WORD[i + 1] : DUR
    if (s[1] === 'intQ5' || s[1] === 'intBye') SH.push([a, b, [960, 540, 1920], [960, 545, 1780]])
    // back from the DMs (they rush into their last message): the whole desktop, then an expo zoom onto the interviewer
    else if (s[1] === 'intQ3' || s[1] === 'intQ4') { const z = Math.min(b, a + 0.9); SH.push([a, z, [960, 540, 1920], [c0[0], c0[1], 1000], (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)), true], [z, b, [c0[0], c0[1], 1000], [c0[0], c0[1], 940]]) }
    else SH.push([a, b, [c0[0], c0[1], w === 'I' ? 1000 : 960], [c0[0], c0[1], w === 'I' ? 940 : 880]]) })
  // shots 9 and 11 (back from the DMs): after the zoom in, no cuts. One camera whips over to whoever speaks (two quick
  // smoothing stages: snappy, but never a jump), face on; then it rushes in, expo, into the cutaway that comes in over it
  const FRAME = (k) => wz([TILE[SEQ[k][0]][0], TILE[SEQ[k][0]][1], SEQ[k][0] === 'I' ? 1000 : 940])
  SEQ.forEach((s, i) => { if (s[1] !== 'intQ3' && s[1] !== 'intQ4') return
    let j = i + 1; while (j < SEQ.length && !/^intQ/.test(SEQ[j][1])) j++
    const z = Math.min(WORD[i + 1] ?? DUR, WORD[i] + 0.9), end = j < SEQ.length ? WORD[j] : DUR, STEP = 1 / 120, TAU = 0.085, PATH = [], RUSH = 0.45, OUTK = SEQ.slice(i, j).map((q) => q[1]).find((k) => k === 'mdA3' || k === 'mdA4'), OUT = OUTK ? cutawayAt(OUTK) : null
    const goal = (t) => { let k = i; while (k + 1 < j && WORD[k + 1] <= t) k++; const f = FRAME(k); return [f[0], f[1], f[2] * (1 - 0.012 * (t - WORD[k]))] }   // a slow push on whoever is talking
    let p1 = FRAME(i), p2 = p1.slice(); for (let t = z; t <= end + STEP; t += STEP) { const g = goal(t), a = 1 - Math.exp(-STEP / TAU); p1 = p1.map((v, q) => v + (g[q] - v) * a); p2 = p2.map((v, q) => v + (p1[q] - v) * a); PATH.push(p2.slice()) }
    const cam = (t) => { const f = Math.max(0, Math.min(PATH.length - 1.001, (t - z) / STEP)), n = Math.floor(f), u = f - n, v = PATH[n].map((x, q) => x + (PATH[n + 1][q] - x) * u)
      const e = OUT == null ? 0 : Math.max(0, Math.min(1, (t - (OUT - RUSH)) / RUSH)); if (e > 0) v[2] *= 1 - 0.94 * (Math.pow(2, 10 * e) - 1) / 1023   // the expo rush into the cutaway
      return v }
    for (let q = SH.length - 1; q >= 0; q--) if (SH[q][0] >= z - 1e-6 && SH[q][0] < end - 1e-6) SH.splice(q, 1)
    SH.push([z, end, cam, null, null, 'fn']) })
  // shot 13, the shout: no cuts. On "Shut up, Matthew!" the camera pans onto Matt's face (his real reaction: his take runs on
  // in sync) and zooms in on him; the transition line starts while we're still on him (a J-cut) and 0.45 s in, the camera
  // pans back to Mandeep. Quick two-stage follow, motion-blurred
  // The whole of shot 13 is this one camera: from the wide shot on the question it pans to Mandeep, over to Matt, the shout
  // move, and eases back out to the wide shot for the goodbye
  { const iB = SEQ.findIndex((q) => q[1] === 'mBasic'), iA = iB - 1, iS = iB + 1, iT = iB + 2, iY = iB + 3, a = WORD[iA], z = DUR, STEP = 1 / 120, TAU = 0.085, PATH = []
    const MF = TILE.M, face = (w) => wz([MF[0], MF[1] - 25, w]), BACK = WORD[iT] + 0.45, WIDE = wz([960, 545, 1780])
    const goal = (t) => (t < WORD[iB] ? FRAME(iA) : t < WORD[iS] ? FRAME(iB) : t < WORD[iS] + 0.35 ? face(820) : t < BACK ? face(520) : t < WORD[iY] ? FRAME(iT) : WIDE)
    // p1 starts where the question's wide shot ends
    let p1 = wz([960, 545, 1780]), p2 = p1.slice(); for (let t = a; t <= z + STEP; t += STEP) { const g = goal(t), k = 1 - Math.exp(-STEP / TAU); p1 = p1.map((v, q) => v + (g[q] - v) * k); p2 = p2.map((v, q) => v + (p1[q] - v) * k); PATH.push(p2.slice()) }
    const cam = (t) => { const f = Math.max(0, Math.min(PATH.length - 1.001, (t - a) / STEP)), n = Math.floor(f), u = f - n; return PATH[n].map((v, q) => v + (PATH[n + 1][q] - v) * u) }
    for (let q = SH.length - 1; q >= 0; q--) if (SH[q][0] >= a - 1e-6 && SH[q][0] < z - 1e-6) SH.splice(q, 1)
    SH.push([a, z, cam, null, null, 'fn']) }
  SH.sort((a, b) => a[0] - b[0])
  film(L, SH.map((h) => (h[5] === 'fn' ? h : [h[0], h[1], h[5] ? h[2] : wz(h[2]), wz(h[3]), h[4]])))   // h[5]: true = starts on the whole desktop, 'fn' = a camera fn already in desktop px
  camWhooshes(M, filmCam(L), 0, DUR, { gain: 0.7 })   // a whoosh on every glide, pan and zoom
  tkVox(M, 'interview', SEQ.map((s, i) => [AT[i], s[1]]))
  M.markers = SEQ.map((s, i) => [WORD[i], s[1]])
  return M
}
