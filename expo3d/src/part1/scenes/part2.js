// Part 2, on the same timeline as Part 1 (after the wipe up into Matt). The script (public/storyboard.json) is grouped into
// steps as Part 2's reel groups it (main.js): consecutive lines over the same shot, or the same person on camera, are one step.
// Every line plays its real take (takes.js P2, cut to public/part1/lines/p2_<n>.m4a), with its caption.
//   on camera: the take itself, full frame
//   voice-over: the take's sound over a placeholder for its Part 2 shot (the shots come over from the reel next)
// Not recorded: line 11 "That's CheatingKit." (a gap with a card, so the timing is right when it is)
import { comp, rect, text, tkClip, tkVox } from '../api.js'
import { TK, tkPre, tkLen } from '../takes.js'
import SB from '../../../public/storyboard.json'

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
export const DURATION = STEPS.reduce((a, s) => Math.max(a, s.at + s.dur), 0) + 0.5

export function build() {
  const M = comp('PART 2 · master', 1920, 1080, DURATION, [0.07, 0.07, 0.07]), vox = []
  for (const s of STEPS) { let t = s.at
    if (s.kind === 'shot' || s.kind === 'title') {   // the placeholder for the reel's shot, until it comes over
      const bg = rect(M, 'shot ' + s.shot + ' bg', 960, 540, 1920, 1080, [0.07, 0.07, 0.07]); bg.startTime = 0; bg.inPoint = s.at; bg.outPoint = s.at + s.dur + GAP
      const lab = text(M, 'shot ' + s.shot, s.kind === 'title' ? 'CheatingKit' : 'Part 2 shot ' + s.shot, 960, 520, s.kind === 'title' ? 120 : 64, [0.98, 0.98, 0.98], FONT, 'c'); lab.inPoint = s.at; lab.outPoint = s.at + s.dur + GAP
      const sub = text(M, 'shot ' + s.shot + ' beat', s.sec.split(' · ')[0], 960, 600, 26, [0.33, 0.83, 0.51], MONO, 'c'); sub.inPoint = s.at; sub.outPoint = s.at + s.dur + GAP }
    for (const x of s.lines) {
      if (TK[x.key]) { if (s.kind === 'cam') { const e = TK[x.key], a = e[1] - tkPre(x.key); tkClip(M, e[0], t, a, a + x.len).name = x.key + ' (on camera)' } vox.push([t, x.key]) }
      else if (s.kind === 'cam') {   // not recorded: a card where the line goes
        const c = rect(M, 'missing ' + x.n, 960, 540, 1920, 1080, [0.07, 0.07, 0.07]); c.inPoint = t; c.outPoint = t + x.len
        const tx = text(M, 'missing ' + x.n + ' text', `not recorded: “${x.text}”`, 960, 540, 40, [0.98, 0.98, 0.98], FONT, 'c'); tx.inPoint = t; tx.outPoint = t + x.len }
      t += x.len + GAP } }
  tkVox(M, 'part 2', vox)
  return M
}
