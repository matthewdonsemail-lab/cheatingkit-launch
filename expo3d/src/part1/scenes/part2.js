// Part 2, on the same timeline as Part 1 (after the wipe up into Matt). The script (public/storyboard.json) is grouped into
// steps as Part 2's reel groups it (main.js): consecutive lines over the same shot, or the same person on camera, are one step.
// Every line plays its real take (takes.js P2, cut to public/part1/lines/p2_<n>.m4a), with its caption.
//   on camera: the take itself, full frame
//   voice-over: the take's sound under its Part 2 shot (the reel's own page, laid over the picture: player.js shotOverlay)
// Not recorded: line 11 "That's CheatingKit." (a gap with a card, so the timing is right when it is)
import { comp, rect, text, tkClip, tkVox, synthSfx } from '../api.js'
import { TK, tkPre, tkLen } from '../takes.js'
import SB from '../../../public/storyboard.json'
import { drawLowerThird, makeLowerThird, DUR as LDUR } from '../../lowerthird.js'
import { drawProfiler, loadProfile, PDUR } from '../../profiler.js'

export const ASSETS = []
const GAP = 0.25, MISSING = 2.0, TITLE = 3.0, FONT = 'Satoshi-Medium', MONO = 'OpenTUI Mono'

// the steps: [{ kind: 'cam' | 'shot' | 'title', who, shot, sec, lines: [{ n, key, len }], at, dur }]
export const STEPS = (() => { const out = []; let at = 0
  SB.forEach((l, n) => { const kind = l.who === 'Title' ? 'title' : l.shot && l.shot !== 'title' ? 'shot' : 'cam', id = kind + '|' + (kind === 'shot' ? l.shot : l.who) + '|' + l.sec, last = out[out.length - 1]
    const key = 'p2_' + n, len = l.who === 'Title' ? TITLE : TK[key] ? tkLen(key) : MISSING
    if (last && last.id === id) last.lines.push({ n, key, len, text: l.text, who: l.who })
    else out.push({ id, kind, who: l.who, shot: l.shot, sec: l.sec, lines: [{ n, key, len, text: l.text, who: l.who }] }) })
  for (const s of out) { s.at = at; s.dur = s.lines.reduce((a, x) => a + x.len, 0) + GAP * (s.lines.length - 1); at += s.dur + GAP }
  return out })()
// which stretch of its shot each step plays (main.js PART: [from, to] in shot time, or several), and the one on-camera step the
// reel shows over a shot instead (Matt's "we turned the same system on real targets", over the funds scene)
const PART = { '18': { '4.': [21, 27.5], '6.': [0, 15.5] }, '10': { '4.': [3.5, 13.1] }, '15': { '4.': [2.0, 7.8] }, '14': { '4.': [1.0, 7.6] }, '11': { '5.': [0.6, 7.0] },
  '16': { '6.': [[4.2, 12.5], [20.6, 23.0]] } }
for (const s of STEPS) if (s.kind === 'cam' && s.who === 'Matt' && s.sec.startsWith('4.')) { s.kind = 'shot'; s.shot = '10'; s.part = [13.65, 16.55] }
// shot time at step time e: through its part(s), then running on past the end
export function shotTime(s, e) { const p = s.part || (PART[s.shot] && PART[s.shot][s.sec.slice(0, 2)]); if (!p) return e
  const S = Array.isArray(p[0]) ? p : [p]; for (const [x, y] of S) { if (e < y - x) return x + e; e -= y - x } return S[S.length - 1][1] + e }
// how each step comes in (the reel's rules, main.js goStep / trIn): between two shots a wipe (snake, dither, squares, pixelize in
// turn, 0.5 s, the outgoing frame held and the incoming live); onto a talking head the reveal (from the frame before), or the
// side wipe when the other speaker was on camera; the same speaker carrying on, nothing; from a talking head to a shot, a cut
const WIPES = ['snake', 'dither', 'squares', 'pixelize'], isCam = (s) => s && s.kind === 'cam'
export const TRANS = STEPS.map((st, i) => { const pv = STEPS[i - 1]; if (!pv) return null
  if (!isCam(st) && !isCam(pv)) return { at: st.at, kind: 'wipe', wipe: WIPES[i % WIPES.length], len: 0.5 }
  if (isCam(st)) return pv.who === st.who && isCam(pv) ? null : isCam(pv) ? { at: st.at, kind: 'side', who: st.who, len: 1.5 } : { at: st.at, kind: 'reveal', who: st.who, len: 1.9 }
  return { at: st.at, kind: 'cut' } }).filter(Boolean)
export const DURATION = STEPS.reduce((a, s) => Math.max(a, s.at + s.dur), 0) + 0.5

export function build() {
  const M = comp('PART 2 · master', 1920, 1080, DURATION, [0.07, 0.07, 0.07]), vox = []
  for (const s of STEPS) { let t = s.at
    // a shot step: Part 2's own shot plays over the picture here (player.js shotOverlay); underneath, black, never a card
    if (s.kind === 'shot') { const bg = rect(M, 'shot ' + s.shot + ' (under the reel)', 960, 540, 1920, 1080, [0, 0, 0]); bg.inPoint = s.at; bg.outPoint = s.at + s.dur + GAP }
    if (s.kind === 'title') { const bg = rect(M, 'title bg', 960, 540, 1920, 1080, [0.07, 0.07, 0.07]); bg.inPoint = s.at; bg.outPoint = s.at + s.dur + GAP
      const lab = text(M, 'title', 'CheatingKit', 960, 560, 120, [0.98, 0.98, 0.98], FONT, 'c'); lab.inPoint = s.at; lab.outPoint = s.at + s.dur + GAP }
    for (const x of s.lines) {
      if (TK[x.key]) { if (s.kind === 'cam') { const e = TK[x.key], a = e[1] - tkPre(x.key); tkClip(M, e[0], t, a, a + x.len).name = x.key + ' (on camera)' } vox.push([t, x.key]) }
      else if (s.kind === 'cam') {   // not recorded: a card where the line goes
        const c = rect(M, 'missing ' + x.n, 960, 540, 1920, 1080, [0.07, 0.07, 0.07]); c.inPoint = t; c.outPoint = t + x.len
        const tx = text(M, 'missing ' + x.n + ' text', `not recorded: “${x.text}”`, 960, 540, 40, [0.98, 0.98, 0.98], FONT, 'c'); tx.inPoint = t; tx.outPoint = t + x.len }
      t += x.len + GAP } }
  tkVox(M, 'part 2', vox)
  // the transitions' sounds, as the reel fires them (src/sfx.js, rendered by synth.js): a riser into a wipe, then an impact and
  // the wipe's own sound; the reveal; the side wipe; a soft impact and whoosh on the cut from a talking head
  for (const x of TRANS) { if (x.kind === 'wipe') { synthSfx(M, 'riser:0.8', x.at - 0.8, 0.8); synthSfx(M, 'impact', x.at, 1); synthSfx(M, 'wipe:' + x.wipe, x.at, 0.9) }
    else if (x.kind === 'reveal') synthSfx(M, 'reveal', x.at, 0.9); else if (x.kind === 'side') synthSfx(M, 'sidewipe', x.at, 0.9)
    else { synthSfx(M, 'impact', x.at, 0.7); synthSfx(M, 'whoosh:0.4', x.at, 0.8) } }
  // each speaker's first time on camera: their lower third and profiler (Part 2's own, lt.html ui=one: the lower third once
  // the picture has landed, the profiler 0.7 s after it)
  for (const who of ['Matt', 'Mandeep']) { const s = STEPS.find((x) => x.kind === 'cam' && x.who === who); if (!s) continue
    const w = who.toLowerCase(), cv = () => Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), cL = cv(), cP = cv(), o = makeLowerThird(cL.getContext('2d')), L0 = 0.5
    loadProfile(w); const L = M.add('draw', 'lower third + profiler · ' + who); L.startTime = s.at; L.inPoint = s.at; L.outPoint = s.at + Math.min(s.dur, Math.max(L0 + LDUR, L0 + 0.7 + PDUR))
    L.draw = (g, lt) => { g.setTransform(1, 0, 0, 1, 0, 0); if (lt > L0 + 0.7 && lt < L0 + 0.7 + PDUR) { drawProfiler(cP.getContext('2d'), w, lt - L0 - 0.7); g.drawImage(cP, 0, 0) }
      if (lt > L0 && lt < L0 + LDUR) { drawLowerThird(o, w, lt - L0); g.drawImage(cL, 0, 0) } } }
  return M
}
