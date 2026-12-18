// Cutaway 1: the meltdown (ported from scripts/buildFaces.jsx). Both on a Discord call while Mandeep begs Claude, then it whips
// between the two faces, each stay shorter and closer than the last, Claude's screen reflected on them, replies and errors
// piling up round them, hard close-ups between the whips, the giant prompt and replies racing through, all shaking harder.
// Whip 1 is Matt's "JUST DO IT!", 2 Mandeep's "Don't shout at it!", 3 "I PAID $200 FOR IT!", then faster into both "CLAUDE!".
// The face shots' 3D camera only pushes in round the face, so it's drawn as the same zoom (magnification 1600 / distance).
import { image } from '../engine.js'
import { whoosh, find, G, F, WHITE, INK, FONT, sfx, comp, rect, dot, text, textWidth, typeOn, foot, avatar, discordDesk, tkCam, tkVox, tkLen, tkPre, CLOSE_M, CLOSE_D, FIT_M, FIT_D } from '../api.js'
import { M as tm, D as td, tkTight, PRE, LINE_AUDIO } from '../takes.js'
import CAPS from '../captions.json'
import { discord, DC, DISCORD_ASSETS } from '../discord.js'
export const ASSETS = ['assets/claude.svg', ...DISCORD_ASSETS, 'assets/logos/apple_white.svg', 'assets/logos/finder.png', ...['facetime', 'mail', 'discord', 'zoom', 'claude'].map((n) => `assets/logos/${n}.png`)]
const SERIF = 'Georgia', ORANGE = [0.851, 0.467, 0.341]

export function build() {
  const LEAD = (k) => tkPre(k) - PRE, fr = (k) => Math.round(tkTight(k) * F)
  // a montage, not one line after another: the call tips into the whips on "Claude, please just do it", then our complaints
  // stack on top of each other (MONTAGE: [seconds after CUT, line]), the screams keep coming, both on the last "CLAUDE!"
  const CUT = 4.6, FINAL = 4.9, REPLY_LAST = 3.4   // REPLY_LAST: Claude's last, full refusal (public/part1/sfx/refusal_4)
  const MONTAGE = [[0.0, 'mJust'], [0.45, 'mdShout'], [0.95, 'mPaid'], [1.5, 'mdRev'], [2.3, 'mClaudeC'], [2.75, 'mdClaudeC'], [3.3, 'mJust'], [3.6, 'mdShout'], [4.1, 'mClaudeC'], [4.4, 'mdClaudeC'], [FINAL - 0.15, 'mClaude'], [FINAL - 0.15, 'mdClaude']]
  // the cuts follow the montage: each goes to whoever's line starts (1 = Mandeep), the last holds while both scream "CLAUDE!"
  const CUTS = MONTAGE.slice(0, -2).map((m) => [m[0], m[1].startsWith('md') ? 1 : 0]).concat([[FINAL, 0]])
  const SEG = CUTS.map((c, g) => [c[0], g + 1 < CUTS.length ? CUTS[g + 1][0] : FINAL + 0.45 + REPLY_LAST + 0.3, 2020 - g * 85, c[1]]), STAY = SEG.map((q) => Math.round((q[1] - q[0]) * F)), SHOT = SEG[SEG.length - 1][1], DUR = CUT + SHOT
  const at = (m) => m[0] - LEAD(m[1])   // each line's first word lands on its time
  const FACE_LIGHT = { Matt: 0.15, Mandeep: 0.0 }   // the old -0.6 / -0.9 relied on the Effectcraft CRT glow lifting everything
  G.K = 1; G.DX = G.DY = 0
  // the cameras: Matt and Mandeep's meltdown takes; Mandeep's close-ups are shot 2 s on
  const FACES = [tkCam('Matt · meltdown close', 1920, 1080, SHOT + 3, CLOSE_M, [tm('14_38_44'), 124, 131], MONTAGE.filter((m) => m[1][0] === 'm' && m[1][1] !== 'd').map((m) => [at(m), m[1]])),
    tkCam('Mandeep · meltdown close', 1920, 1080, SHOT + 3, CLOSE_D, [td('17_23_38_43'), 40, 60], MONTAGE.filter((m) => m[1].startsWith('md')).map((m) => [at(m), m[1]]))]
  const WIDE = [tkCam('Matt · meltdown call', 1920, 1080, CUT + 0.5, FIT_M, [tm('14_38_44'), 40, 52], []), tkCam('Mandeep · meltdown call', 1920, 1080, CUT + 0.5, FIT_D, [td('17_23_38_43'), 100, 112], [[0, 'mdPlease']])]
  const UI = find('claude code · ui'), CY = find('error · cyber'), LL = find('reply · llm'), UN = find('error · unable')
  // ---------- the Discord call ----------
  const aMatt = avatar('Matt', 'footage/matt_laptop.jpg', 0.519, 0.36, 2.0), aMan = avatar('Mandeep', 'footage/mandeep_laptop.jpg', 0.487, 0.3, 2.3)
  G.K = 2; G.DX = 0; G.DY = -218; const C = comp('discord call · ui', 3840, 2160, CUT + 0.2, DC.base); discord(C, 1080, true, aMatt, aMan, WIDE)
  ;[[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]].forEach((c, i) => dot(C, 'light ' + i, 24 + i * 25, 129, 15, c))
  const CD = discordDesk('mac · discord call', C, CUT + 0.2, 'Thu 17 Dec  2:24 PM'); G.K = 1; G.DX = G.DY = 0
  // ---------- one face shot, as shot 1 does it: the face close, pushing in, Claude's screen reflected on it ----------
  // the reflection is the Claude Code scene itself (claude code · 3D): the prompt typing, then the errors piling up, run through
  // the montage so it plays out on our faces as we scream
  const CC3 = find('claude code · 3D'), reflTime = (t) => Math.min(8.95, 0.6 + (t / SHOT) * 8.3)
  const shot = (n, src, dir) => {
    const c = comp('face shot · ' + n, 1920, 1080, SHOT, [0, 0, 0]), f = c.addSource(src, 'face'); f.inPoint = 0; f.outPoint = SHOT; f.position.setValue([960, 540])
    f.scale.expression = (t) => { const s = 104 + 6 * t; return [s, s] }; f.exposure = FACE_LIGHT[n]
    if (CC3) { const r = c.addSource(CC3, 'Claude reflected'); r.blend = 'screen'; r.inPoint = 0; r.outPoint = SHOT; r.remap = { at: reflTime }; r.position.setValue([960, 540]); r.scale.setValue([-124 * dir, 124]); r.opacity.setValue(30); r.blur = 2.5 }   // centred at 124%: overfills the frame, so it lies over the whole face edge to edge
    return c }
  const A = shot('Matt', FACES[0], 1), B = shot('Mandeep', FACES[1], -1)
  // ---------- together ----------
  const P = comp('meltdown · picture', 1920, 1080, DUR, [0, 0, 0])
  const prog = (t) => Math.max(0, Math.min(1, (t - CUT) / SHOT))
  // handheld shake that grows from a tremor to violent over the whole run. seed keeps layers out of step
  const shakeAt = (t, seed, gain = 0.6) => { const a = gain * (4 + 46 * Math.pow(prog(t), 1.7)); return [(a * (Math.sin(t * 43 + seed) + 0.6 * Math.sin(t * 71 + seed * 2))) / 1.6, (a * 0.8 * (Math.sin(t * 49 + seed * 3) + 0.6 * Math.sin(t * 79 + seed))) / 1.6] }
  const shakeOn = (L, gain, seed) => { const base = L.scale.v[0]; L.scale.expression = (t) => { const s = base * (1 + (2 * gain * (4 + 46 * Math.pow(prog(t), 1.7)) + 20) / 960); return [s, s] }   // big enough that the shake never shows an edge
    L.position.expression = (t) => { const s = shakeAt(t, seed, gain); return [960 + s[0], 540 + s[1]] }; L.rotation.expression = (t) => gain * (4 + 46 * Math.pow(prog(t), 1.7)) * 0.045 * Math.sin(t * 37 + seed) }
  // the whip out of one face and into the next: thrown 1500 px sideways (mirrored edges) and smeared
  const whipAt = (k) => { const a = CUT + SEG[k][0], b = CUT + SEG[k][1], way = SEG[k][3] ? -1 : 1, wi = STAY[k] < 13 ? 3 : 5, wo = STAY[k] < 13 ? 2 : 3
    return (t) => { if (k > 0 && t < a + wi / F) { const u = Math.max(0, (t - a) * F) / wi; return [-way * 1500 * Math.pow(1 - u, 2.4), 260 * Math.pow(1 - u, 1.6)] }
      if (k < SEG.length - 1 && t > b - wo / F) { const u = Math.min(1, (t - (b - wo / F)) * F / wo); return [-way * 1500 * u * u, 260 * u] } return [0, 0] } }
  for (let g = 0; g < SEG.length; g++) { const L = P.addSource(SEG[g][3] ? B : A, 'face shot ' + (g + 1) + (SEG[g][3] ? ' Mandeep' : ' Matt')); L.startTime = CUT; L.inPoint = CUT + SEG[g][0]; L.outPoint = CUT + SEG[g][1]; L.whip = whipAt(g); shakeOn(L, 1, g) }
  // the call only pushes in slowly
  const dl = P.addSource(CD, 'call'); dl.inPoint = 0; dl.outPoint = CUT; dl.collapse = true; dl.anchor.setValue([1920, 1080]); dl.position.setValue([960, 540]); dl.scale.setValueAtTime(0, [50, 50]); dl.scale.setValueAtTime(CUT, [51.5, 51.5])
  // ---------- hard cuts between the whips: tight on one part of the face (the same shot, closer) ----------
  const PART = { eyes: [960, 430], mouth: [960, 690], eye: [840, 430] }
  ;[[22, 6, 'eyes'], [40, 6, 'mouth'], [66, 5, 'eye'], [86, 5, 'mouth'], [110, 4, 'eyes'], [132, 4, 'eye'], [141, 4, 'mouth']].forEach(([f0, n, part], hc) => { const h0 = f0 / F; if (h0 + n / F > FINAL) return
    let sn = 0; while (sn < SEG.length - 1 && h0 >= SEG[sn][1] - 0.001) sn++; const who = SEG[sn][3], H = P.addSource(who ? B : A, 'close ' + (hc + 1) + ' ' + part)
    H.startTime = CUT; H.inPoint = CUT + h0; H.outPoint = CUT + h0 + n / F; H.anchor.setValue(who && part === 'eye' ? [1080, 430] : PART[part]); const z = 230 + 30 * hc; H.scale.setValue([z, z]); shakeOn(H, 1.1, hc + 20) })
  // ---------- Claude answers back: cut in between our screams, its refusal said in a different voice each time (Inworld stock
  // voices: Ashley, Dennis, Olivia), cut off by the next scream; then, after both "CLAUDE!", it says the whole thing (Timothy)
  // [seconds after CUT, picture frames, voice file, how much of it plays]
  const REPLIES = [[0.72, 16, 'refusal_1', 0.95], [1.92, 16, 'refusal_2', 1.05], [3.02, 15, 'refusal_3', 0.9], [FINAL + 0.45, Math.round((REPLY_LAST + 0.3) * F), 'refusal_4', REPLY_LAST]]
  if (CC3) REPLIES.forEach(([s0, n, , ], i) => { const L = P.addSource(CC3, 'claude answers ' + (i + 1)); const ct = 7.2 + i * 0.35   // its time: the refusal and the errors landing
    L.inPoint = CUT + s0; L.outPoint = Math.min(DUR, CUT + s0 + n / F); L.remap = { at: (t) => ct + (t - (CUT + s0)) }; L.position.setValue([960, 540]); shakeOn(L, i === 3 ? 0.4 : 1.2, 40 + i) })
  // ---------- the master: the curve and the CRT over everything ----------
  const M = comp('FACES · master', 1920, 1080, DUR, [0, 0, 0]); M.addSource(P, 'picture')
  const vg = rect(M, 'soft edges', 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); vg.opacity.setValue(55); vg.blur = 190   // as in shot 1
  tkVox(M, 'meltdown', MONTAGE.map((m) => [CUT + at(m), m[1]]))
  // Mandeep's begging: only from "Please..." on ("Claude, please just do it." plays over the typing in Claude says no)
  { const p0 = CAPS.mdPlease.chunks[2][0] - 0.15, L = M.add('sound', 'mdPlease', { key: 'mdPlease', src: { url: LINE_AUDIO('mdPlease'), name: 'mdPlease' } }); L.startTime = 0; L.inPoint = p0; L.outPoint = tkLen('mdPlease') }
  // ---------- the sound, panned round the room ----------
  // our voices: Matt on the left, Mandeep on the right (as the call lays us out)
  const vox = M.layers.find((l) => l.isVox); if (vox) for (const l of vox.src.layers) if (l.kind === 'sound') l.pan = l.key && l.key.startsWith('md') ? 0.55 : -0.55
  M.layers.forEach((l) => { if (l.kind === 'sound' && l.key === 'mdPlease') l.pan = 0.55 })
  // Claude answering, from one side then the other; its last, full refusal dead centre
  REPLIES.forEach(([s0, , f, len], i) => sfx(M, f, CUT + s0, len, 0, 1.0, { pan: i === 3 ? 0 : i % 2 ? 0.7 : -0.7 }))
  // a whoosh across the room with every whip, the way the picture is thrown
  for (let g = 1; g < SEG.length; g++) { const way = SEG[g][3] ? -1 : 1; whoosh(M, CUT + SEG[g][0], 0.18, 0.5, { pan: -0.9 * way, panTo: 0.9 * way }) }
  // foley: a hand slammed on the desk on "I PAID $200 FOR IT!" and on the last "CLAUDE!"
  { const paid = MONTAGE.find((m) => m[1] === 'mPaid'); sfx(M, 'desk_hit', CUT + paid[0] + 0.35, 1.1, 0, 0.75, { pan: -0.5 }) }
  sfx(M, 'desk_hit', CUT + FINAL + 0.05, 1.1, 0, 0.85, { pan: -0.2 }); sfx(M, 'desk_hit', CUT + FINAL + 0.12, 1.1, 0, 0.6, { pan: 0.5, rate: 0.9 })
  // ---------- the build into the next scene: everything at once, faster, higher and louder, over a riser that peaks on the cut
  const END = DUR; sfx(M, 'riser', END - 3.72, 3.72, 0, 0.9)
  // under it, all four of Claude's refusals start one after another and overlap into a chorus, sped up and pitched up
  const VOICES = ['refusal_1', 'refusal_2', 'refusal_3', 'refusal_4'], SPREAD = [-0.8, -0.3, 0.3, 0.8]
  VOICES.forEach((f, j) => sfx(M, f, END - 2.6 + j * 0.18, END - (END - 2.6 + j * 0.18), 0, 0.5, { pan: SPREAD[j], rate: 1.1 + 0.08 * j }))
  // and the stutter: every hit is all four voices stacked on top of each other saying "As a l-", faster, higher and louder
  for (let i = 0, t = END - 2.6; t < END - 0.05; i++) { const gap = Math.max(0.065, 0.3 * Math.pow(0.86, i)), u = (t - (END - 2.6)) / 2.6
    const len = Math.min(0.4, gap * 1.6, END - t), rate = 1 + 0.75 * u, gain = 0.3 + 0.45 * u
    VOICES.forEach((f, j) => sfx(M, f, t + j * 0.012, len, 0, gain, { pan: SPREAD[(j + i) % 4] * (0.5 + 0.5 * u), rate: rate * (1 + 0.03 * j) }))
    t += gap }
  M.markers = [[0, 'the call'], [CUT, 'the montage'], [CUT + FINAL, 'CLAUDE!']]
  return M
}
