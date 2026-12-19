// PART 1: every scene in story order, and the master that cuts them together (from scripts/buildPart1.jsx).
// A scene that is ported to the web builds its own comps; one that isn't yet plays as a stand-in: its Effectcraft render
// (public/part1/standin/<slug>.mp4, low res, no sound) at its real length, with its real lines on top.
import { comp, project, tkVox, G, sfx, DESK_ASSETS } from './api.js'
import { addSlabs } from './slabs.js'
import { preload, video, Prop } from './engine.js'
import TIMELINE from '../part1_timeline_export.json'
import CAPS from './captions.json'
import { tkPre, LINE_AUDIO } from './takes.js'
import * as invite from './scenes/invite.js'
import * as desktop from './scenes/desktop.js'
import * as interview from './scenes/interview.js'
import * as buying from './scenes/buying.js'
import * as claudecode from './scenes/claudecode.js'
import * as faces from './scenes/faces.js'
import { dms1, dms2, dms3 } from './scenes/dms.js'
import * as logsearch from './scenes/logsearch.js'
import * as reject from './scenes/reject.js'
import * as reveal from './scenes/reveal.js'
import * as later from './scenes/later.js'
import * as finale from './scenes/finale.js'
import * as part2 from './scenes/part2.js'
import * as sizzle from './scenes/sizzle.js'

// ported scenes, by the comp name they build
const PORTED = { 'SIZZLE · master': sizzle, 'PART 2 · master': part2, 'YC · master': invite, 'DESKTOP · master': desktop, 'INTERVIEW · master': interview, 'BUYING · master': buying, 'CLAUDE CODE · master': claudecode, 'FACES · master': faces, 'DMS 1 · master': dms1, 'DMS 2 · master': dms2, 'DMS 3 · master': dms3, 'LOG SEARCH · master': logsearch, 'REJECT · master': reject, 'REVEAL · master': reveal, 'LATER · master': later, 'FINALE · master': finale }

const slug = (n) => n.replace(/ · master$/, '').replace(/ /g, '_').toLowerCase()
function standIn(name) {
  const s = TIMELINE.scenes[name], M = comp(name, 1920, 1080, s.duration, [0, 0, 0])
  const v = M.addSource(video('standin/' + slug(name), '/part1/standin/' + slug(name) + '.mp4', 1920, 1080), 'stand-in (Effectcraft render)'); v.outPoint = s.duration
  if (s.vox.length) tkVox(M, name.replace(/ · master$/, '').toLowerCase(), s.vox.map((x) => [x.at, x.key]))
  M.standIn = true; return M
}

// the story order: [label, scene comp, from, to] (from/to in scene time), as in PART 1 · master
export const PIECES = TIMELINE.pieces.slice().sort((a, b) => a.inPoint - b.inPoint).map((p) => ({ label: p.name.replace(/^\d+ · /, ''), comp: p.comp, from: p.inPoint - p.start, to: p.outPoint - p.start }))
// the end, re-cut: "3 weeks later" (scenes/later.js) goes in before the rejection call, and the cheatingkit outro is out for now
{ const r = PIECES.findIndex((p) => p.label === '7. the rejection'); if (r >= 0) PIECES.splice(r, 0, { label: '7. three weeks later', comp: 'LATER · master', from: 0, to: 0 })
  const v = PIECES.findIndex((p) => p.label === '8. the reveal'); if (v >= 0) PIECES.splice(v, 1)
  PIECES.push({ label: '8. we raised $0', comp: 'FINALE · master', from: 0, to: 0 }) }   // the new end: the cards, the coda, the title
// Part 2 follows on the same timeline (scenes/part2.js), one piece per step of its script, so the tag and the arrows step through it too
part2.STEPS.forEach((st, i) => PIECES.push({ label: `P2 ${i + 1}. ${st.kind === 'cam' ? st.who + ' on camera' : st.kind === 'title' ? 'title' : 'shot ' + st.shot} · ${st.sec.split(' ')[0]}`, comp: 'PART 2 · master', from: st.at, to: st.at + st.dur, jc0: i === 0 ? part2.LEAD : 0 }))   // the first one starts under Part 1's wipe
// sizzle.html (or part1.html?sizzle=1): the sizzle intro (scenes/sizzle.js) on its own, one piece per cut, running into Part 2;
// Part 1 is left out
export const SIZZLE = /[?&]sizzle=1/.test(location.search) || /sizzle\.html$/.test(location.pathname)
if (SIZZLE) { const i = PIECES.findIndex((p) => p.comp === 'PART 2 · master'); PIECES.splice(0, i, ...sizzle.STEPS.map((st, k) => ({ label: `SZ ${k + 1}. ${st.shot ? 'shot ' + st.shot : 'black'}`, comp: 'SIZZLE · master', from: st.at, to: st.at + st.dur })), { label: '8. the finale, after the sizzle', comp: 'FINALE · master', from: 0, to: 0 }) }
export const SCENES = [...new Set(PIECES.map((p) => p.comp))]

// how pieces join. The purchase cuts in on Mandeep's "We just got the $200 Claude Code subscription" (his line carries on
// over it), and the cutaway runs fast into the meltdown: buying at 2x, Claude saying no at 1.4x.
const WORDS_AT = (k, chunk) => CAPS[k].chunks[chunk][0]   // a subtitle chunk's start, from the start of the line's sound
const EDIT = {
  // the sizzle (sizzle.html): Part 1's finale cuts in over its last line, the line carrying on underneath
  '8. the finale, after the sizzle': { over: () => sizzle.FINALE_AT },
  // the riser under the end of the DMs: the sound J-cuts in, the picture comes in on the drop
  '7. three weeks later': { jcut: later.RISE },
  'cutaway 1: buying it': { over: () => interview.lineAt('mdA1') + WORDS_AT('mdA1', 1), stretch: 50 },
  'cutaway 1: Claude says no': { stretch: 1 / 1.4 * 100 },
  // scenes that are code run to their own length (it changes when their lines do)
  '1. the invite': { to: (b) => b['YC · master'].duration },
  // J-cut: the ring and Matt's "Mandeep... Mandeep..." start over the end of the invite; the picture cuts to the FaceTime
  // just before the second "Mandeep" (mRing's sound starts at 0.2 s; the second Mandeep is 1.84 s into it)
  '2-3. FaceTime, waiting': { to: (b) => b['DESKTOP · master'].duration, jcut: 0.2 + 1.84 - 0.15 },
  // the interview is cut at its questions; the points come from the scene itself, so they follow any change to its lines
  '4. interview: how do you use AI': { from: () => interview.lineAt('intQ1'), to: () => interview.lineAt('intQ2') },   // from its first line (no silent lead-in)
  'interview: who looks after what': { from: () => interview.lineAt('intQ3'), to: () => interview.lineAt('intQ4'), jcut: interview.JCUT('intQ3') },
  'interview: tell us about Log': { from: () => interview.lineAt('intQ4'), to: () => interview.lineAt('intQ5'), jcut: interview.JCUT('intQ4') },
  'the last question': { from: () => interview.lineAt('intQ5'), to: (b) => b['INTERVIEW · master'].duration, jcut: interview.JCUT('intQ5') },
  // a J-cut out of the meltdown: the interview's sound comes in 1 s before its picture, over the last of the screaming
  // the meltdown's riser peaks on the cut into it: the question starts after it (no J-cut)
  'interview: as a team': { from: () => interview.lineAt('intQ2'), to: () => interview.lineAt('intQ3'), jcut: 0 },
  // the cutaways that answer an interview line play over it (the line carries on underneath), cutting in on its first word
  'cutaway 2: our DMs': { over: () => interview.lineAt('mA2') + tkPre('mA2') },                 // "Communication is everything for us"
  'cutaway 2: more DMs': { over: () => interview.cutawayAt('mdA3') },       // on "We are very accountable." (the camera has glided onto him for the first half)
  'cutaway 3: Log on ourselves': { over: () => interview.cutawayAt('mdA4') },      // "We even use it on ourselves"
  "7. the rejection: the email's in": { over: () => interview.lineAt('intBye') + tkPre('intBye') },   // "We'll definitely be in touch"
  // the meltdown opens on "Claude, please just do it" (its 3.08 s chunk), not the slow "Won't do... oh my god" before it
  // the meltdown comes in straight off the refusal pile (0.5 s after the errors), just before the screaming starts; "Claude,
  // please just do it." has already been said over the typing in Claude says no (added below), so the meltdown only plays the
  // rest of that line (faces.js)
  'cutaway 1: the meltdown': { from: (b) => b['FACES · master'].markers.find((m) => /montage/.test(m[1]))[0] - 0.25, over: (b) => b['CLAUDE CODE · master'].markers.find((m) => /errors/.test(m[1]))[0] + 0.5 },
}

export async function buildProject() {
  project.clear()
  await preload([...new Set([...DESK_ASSETS, ...Object.values(PORTED).flatMap((m) => m.ASSETS || [])])])
  const built = {}
  for (const name of SCENES) { G.K = 1; G.DX = G.DY = 0; const before = new Set(project.keys()); built[name] = PORTED[name] ? PORTED[name].build() : standIn(name)
    built[name].children = [...project.keys()].filter((k) => !before.has(k) && k !== name && !k.startsWith('VOX · ')) }
  const curses = addSlabs(project)   // the curses: Part 2's slab on Matt's mouth (slabs.js)
  // the master: each piece starts where the last ended, except a piece with `over`, which cuts in that many seconds into the
  // piece before it and plays on top while that one's sound carries on underneath (an L-cut). `stretch` < 100 plays faster.
  let t = 0, prev = null
  for (const p of PIECES) { const o = EDIT[p.label] || {}; p.stretch = o.stretch || 100; if (o.from) p.from = o.from(built); if (o.to) p.to = o.to(built); else if (PORTED[p.comp] && p.from === 0 && !p.to) p.to = built[p.comp].duration   // a rebuilt scene played whole runs to its own length
    p.jcut = o.jcut || p.jc0 || 0; p.at = o.over != null && prev ? prev.at + ((o.over(built) - prev.from) * prev.stretch) / 100 : t - p.jcut; p.len = ((Math.min(p.to, built[p.comp].duration) - p.from) * p.stretch) / 100; t = p.at + p.len; prev = p }
  const end = Math.max(...PIECES.map((p) => p.at + p.len)), M = comp('PART 1', 1920, 1080, end, [0, 0, 0])
  // later pieces sit on top, so a piece that cuts in covers the one under it
  for (const p of PIECES) { const L = M.addSource(built[p.comp], p.label); L.stretch = p.stretch; L.startTime = p.at - (p.from * p.stretch) / 100; L.inPoint = p.at; L.outPoint = p.at + p.len; L.position.setValue([960, 540]); if (p.jcut) L.span(p.at + p.jcut, 0)
    // a slight hand-held camera on every shot but the meltdown (it shakes on its own) and Claude says no (held dead still): a few px of slow smooth wander and a
    // hint of roll, the picture 1.5% up so the edges never show
    if (p.comp !== 'FACES · master' && p.comp !== 'CLAUDE CODE · master') { const ph = PIECES.indexOf(p) * 7.31, n = (t, f) => Math.sin(t * f + ph) * 0.6 + Math.sin(t * f * 2.37 + ph * 1.7) * 0.3 + Math.sin(t * f * 5.13 + ph * 0.6) * 0.1
      L.position.expression = (t) => [960 + 5 * n(t, 1.1), 540 + 4 * n(t + 11, 0.9)]; L.rotation.expression = (t) => 0.18 * n(t + 23, 0.7); L.scale.setValue([101.5, 101.5]) }
  }   // J-cut: picture hidden until the cut, the sound already playing
  // foley: the room, one bed of room tone under the whole of Part 1 (overlapping copies, so it never stops)
  for (let a = 0; a < end; a += 57.5) sfx(M, 'roomtone', a, Math.min(59, end - a), 0, 0.32)
  // the lightbulb: an exposure flash up to the cut into the meltdown and back down (the one cut flash we keep)
  // Mandeep's "Claude, please just do it." as the prompt is typed (it starts "claude please"): the middle of his mdPlease line
  { const cc = PIECES.find((p) => p.comp === 'CLAUDE CODE · master'), ty = cc && built['CLAUDE CODE · master'].markers.find((m) => /typing/.test(m[1]))[0], ch = CAPS.mdPlease.chunks
    if (cc) { const at = cc.at + ((ty - cc.from) * cc.stretch) / 100, a = ch[1][0] - 0.15, b = ch[2][0] - 0.05, L = M.add('sound', 'mdPlease (over the typing)', { key: 'mdPlease', src: { url: LINE_AUDIO('mdPlease'), name: 'mdPlease' } }); L.startTime = at - a; L.inPoint = at; L.outPoint = at + (b - a) } }
  const melt = PIECES.find((p) => /meltdown/.test(p.label)); if (melt) { const c = melt.at, fl = M.add('shape', 'flash into the meltdown'); fl.shape = { type: 'rect', size: new Prop([1920, 1080]), round: new Prop(0) }; fl.position.setValue([960, 540]); fl.adjustment = true
    fl.exposure = (t) => (t < c && t > c - 0.2 ? 3.2 * Math.pow(2, 10 * ((t - c + 0.2) / 0.2 - 1)) : t >= c && t < c + 0.3 ? 3.2 * Math.pow(1 - (t - c) / 0.3, 3) : 0) }
  M.markers = PIECES.map((p) => [p.at, p.label])
  // where each curse plays in PART 1 (the voice dips out under its bleep)
  const mutes = curses.flatMap(([scene, a, b]) => PIECES.filter((p) => p.comp === scene && b > p.from && a < p.to).map((p) => [p.at + ((a - p.from) * p.stretch) / 100, p.at + ((b - p.from) * p.stretch) / 100]))
  // the music ends on the "3 weeks later" impact
  const lp = PIECES.find((p) => p.comp === 'LATER · master'), slam = lp && built['LATER · master'].markers.find((m) => /3 weeks/.test(m[1]))
  const musicEnd = lp && slam ? lp.at + slam[0] : null
  return { master: M, scenes: SCENES.map((n) => built[n]), ported: (n) => !!PORTED[n], mutes, musicEnd }
}
