// Part 2, on the same timeline as Part 1 (after the wipe up into Matt). The script (public/storyboard.json) is grouped into
// steps as Part 2's reel groups it (main.js): consecutive lines over the same shot, or the same person on camera, are one step.
// Every line plays its real take (takes.js P2, cut to public/part1/lines/p2_<n>.m4a), with its caption.
//   on camera: the take itself, full frame (its sound starts a little before the picture: a J-cut)
//   voice-over: the take's sound under its Part 2 shot (the reel's own page, laid over the picture: player.js shotOverlay)
// Not recorded: line 11 "That's CheatingKit." (left out)
import { comp, rect, text, tkClip, tkVox, synthSfx } from '../api.js'
import { T as TT } from '../p2title.js'
import { TK, tkPre, tkLen } from '../takes.js'
import SB from '../../../public/storyboard.json'
import { drawLowerThird, makeLowerThird, DUR as LDUR } from '../../lowerthird.js'
import { drawProfiler, loadProfile, PDUR } from '../../profiler.js'

export const ASSETS = []
const TITLE = 3.0, FONT = 'Satoshi-Medium', MONO = 'OpenTUI Mono'
// the timing, from the words (TK word times, not the files' room): IN_STEP between two lines of a step, BETWEEN from the last
// word of one step to the first of the next, and the J-cut: the next step's words start JC before its picture comes in, so
// its transition plays under the voice
const IN_STEP = 0.3, BETWEEN = 0.45, JC = 0.3

// the steps: [{ kind: 'cam' | 'shot' | 'title', who, shot, sec, lines: [{ n, key, at (sound), ws (first word), we (last word) }], at, dur }]
// lines that were never recorded are left out (and a step with none left goes with them)
export const STEPS = (() => { const out = []
  SB.forEach((l, n) => { const kind = l.who === 'Title' ? 'title' : l.shot && l.shot !== 'title' ? 'shot' : 'cam', id = kind + '|' + (kind === 'shot' ? l.shot : l.who) + '|' + l.sec, last = out[out.length - 1]
    const key = 'p2_' + n; if (kind !== 'title' && !TK[key]) return
    if (last && last.id === id) last.lines.push({ n, key, text: l.text, who: l.who })
    else out.push({ id, kind, who: l.who, shot: l.shot, sec: l.sec, lines: [{ n, key, text: l.text, who: l.who }] }) })
  let wEnd = 0
  out.forEach((s, i) => { let ws = i === 0 ? (TK[s.lines[0].key] ? tkPre(s.lines[0].key) : 0) : wEnd + BETWEEN
    s.at = i === 0 ? 0 : ws + JC
    s.lines.forEach((x, j) => { if (j) ws = wEnd + IN_STEP
      if (!TK[x.key]) { x.at = ws; x.ws = ws; x.we = ws + TITLE } else { const e = TK[x.key]; x.at = ws - tkPre(x.key); x.ws = ws; x.we = ws + e[2] - e[1] }
      wEnd = x.we }) })
  out.forEach((s, i) => { const next = out[i + 1]; s.dur = (next ? next.at : s.lines[s.lines.length - 1].we + 0.8) - s.at })
  return out })()
// which stretch of its shot each step plays (main.js PART: [from, to] in shot time, or several), and the one on-camera step the
// reel shows over a shot instead (Matt's "we turned the same system on real targets", over the funds scene)
const PART = { '18': { '4.': [21, 27.5], '6.': [0, 15.5] }, '10': { '4.': [3.5, 13.1] }, '15': { '4.': [2.0, 7.8] }, '14': { '4.': [1.0, 7.6] }, '11': { '5.': [0.6, 7.0] },
  '16': { '6.': [[4.2, 12.5], [20.6, 23.0]] } }
for (const s of STEPS) if (s.kind === 'cam' && s.who === 'Matt' && s.sec.startsWith('4.')) { s.kind = 'shot'; s.shot = '10'; s.part = [13.65, 16.55] }
// shot time at step time e: through its part(s), then running on past the end
// The part is spread over the whole step: when the line runs longer than the part, the shot plays slower (down to 0.45x) so
// its content stays up while it is talked about and it is still moving at the cut, never run out and frozen on its last frame
export function shotTime(s, e, shotDur) { const p = s.part || (PART[s.shot] && PART[s.shot][s.sec.slice(0, 2)])
  const S = p ? (Array.isArray(p[0]) ? p : [p]) : [[0, shotDur || s.dur]], avail = S.reduce((a, [x, y]) => a + y - x, 0), rate = Math.max(0.45, Math.min(1, avail / s.dur))
  e *= rate; for (const [x, y] of S) { if (e < y - x) return x + e; e -= y - x } return Math.min(S[S.length - 1][1] + e, (shotDur || 1e9) - 1e-3) }
// how each step comes in (the reel's rules, main.js goStep / trIn): between two shots a wipe (snake, dither, squares, pixelize in
// turn, 0.5 s, the outgoing frame held and the incoming live); onto a talking head the reveal (from the frame before), or the
// side wipe when the other speaker was on camera; the same speaker carrying on, nothing; from a talking head to a shot, a cut
const WIPES = ['snake', 'dither', 'squares', 'pixelize'], isCam = (s) => s && s.kind === 'cam'
export const TRANS = STEPS.map((st, i) => { const pv = STEPS[i - 1]; if (!pv) return null
  if (!isCam(st) && !isCam(pv)) return { at: st.at, kind: 'wipe', wipe: WIPES[i % WIPES.length], len: 0.5 }
  if (isCam(st)) return pv.who === st.who && isCam(pv) ? null : isCam(pv) ? { at: st.at, kind: 'side', who: st.who, len: 1.5 } : { at: st.at, kind: 'reveal', who: st.who, len: 1.9 }
  return { at: st.at, kind: 'cut' } }).filter(Boolean)
// Part 2 starts under the end of Part 1: Matt's first line begins as Part 1's wipe up begins (LEAD before Part 1 ends), his
// picture comes in through that wipe (p2title.js draws his live take into it), and Part 2's own picture starts after it
export const LEAD = TT.DUR - TT.WIPE
export const DURATION = STEPS.reduce((a, s) => Math.max(a, s.at + s.dur), 0) + 0.5

export function build() {
  const M = comp('PART 2 · master', 1920, 1080, DURATION), vox = []   // no background: under its start, Part 1's wipe shows through
  for (const s of STEPS) { const end = s.at + s.dur
    // a shot step: Part 2's own shot plays over the picture here (player.js shotOverlay); underneath, black, never a card
    if (s.kind === 'shot') { const bg = rect(M, 'shot ' + s.shot + ' (under the reel)', 960, 540, 1920, 1080, [0, 0, 0]); bg.inPoint = s.at; bg.outPoint = end }
    if (s.kind === 'title') { const bg = rect(M, 'title bg', 960, 540, 1920, 1080, [0.07, 0.07, 0.07]); bg.inPoint = s.at; bg.outPoint = end
      const lab = text(M, 'title', 'CheatingKit', 960, 560, 120, [0.98, 0.98, 0.98], FONT, 'c'); lab.inPoint = s.at; lab.outPoint = end }
    for (const x of s.lines) { if (!TK[x.key]) continue
      // on camera: the take in sync with its sound, seen only inside its own step (the sound leads it in, the J-cut)
      if (s.kind === 'cam') { const e = TK[x.key], a = e[1] - tkPre(x.key), L = tkClip(M, e[0], x.at, a, a + tkLen(x.key) + 1.5); L.name = x.key + ' (on camera)'; L.inPoint = Math.max(x.at, s.at, LEAD); L.outPoint = end }
      vox.push([x.at, x.key]) } }
  tkVox(M, 'part 2', vox)
  // the transitions' sounds, as the reel fires them (src/sfx.js, rendered by synth.js): a riser into a wipe, then an impact and
  // the wipe's own sound; the reveal; the side wipe; a soft impact and whoosh on the cut from a talking head
  for (const x of TRANS) { if (x.kind === 'wipe') { synthSfx(M, 'riser:0.8', x.at - 0.8, 0.8); synthSfx(M, 'impact', x.at, 1); synthSfx(M, 'wipe:' + x.wipe, x.at, 0.9) }
    else if (x.kind === 'reveal') synthSfx(M, 'reveal', x.at, 0.9); else if (x.kind === 'side') synthSfx(M, 'sidewipe', x.at, 0.9)
    else { synthSfx(M, 'impact', x.at, 0.7); synthSfx(M, 'whoosh:0.4', x.at, 0.8) } }
  // each speaker's first time on camera: their lower third and profiler (Part 2's own, lt.html ui=one: the lower third once
  // the picture has landed, the profiler 0.7 s after it)
  for (const who of ['Matt', 'Mandeep']) { const s = STEPS.find((x) => x.kind === 'cam' && x.who === who); if (!s) continue
    const w = who.toLowerCase(), cv = () => Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), cL = cv(), cP = cv(), o = makeLowerThird(cL.getContext('2d')), L0 = (s.at === 0 ? LEAD : 0) + 0.5
    loadProfile(w); const L = M.add('draw', 'lower third + profiler · ' + who); L.startTime = s.at; L.inPoint = s.at; L.outPoint = s.at + Math.min(s.dur, Math.max(L0 + LDUR, L0 + 0.7 + PDUR))
    L.draw = (g, lt) => { g.setTransform(1, 0, 0, 1, 0, 0); if (lt > L0 + 0.7 && lt < L0 + 0.7 + PDUR) { drawProfiler(cP.getContext('2d'), w, lt - L0 - 0.7); g.drawImage(cP, 0, 0) }
      if (lt > L0 && lt < L0 + LDUR) { drawLowerThird(o, w, lt - L0); g.drawImage(cL, 0, 0) } } }
  return M
}
