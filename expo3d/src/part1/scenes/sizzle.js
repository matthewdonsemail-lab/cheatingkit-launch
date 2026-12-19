// The sizzle intro to Part 2 (sizzle.html, or part1.html?sizzle=1): the expo shots the film never showed, cut to the 5th.
// The bed is the 5th's first bars (the same recording as Part 1), placed so its full-orchestra hit (25.17 s into it) lands on
// "238", stopping dead before Matt's last line; then Part 1's own finale crashes in on "CheatingKit". Measured from the recording (onsets, 50 ms loudness): the DUMs 12.15 / 14.75, the hit 25.17, the run of hits
// 39.37 .. 42.99 every 0.6 s, the big hit 51.42; the crazy part's hits 0.48 0.80 1.07 1.35 2.51 3.41 4.61 5.74 6.93.
// The voice is one track (lines/sz_vo.m4a): Matt's new take (Camera Roll WIN_20261219_23_01_39, Adobe Enhance) and Part 2's own
// takes, cut on their words (AssemblyAI word times), the pauses inside the lines taken out, each line coming in straight on the
// end of the last; where we both said the same thing (database keys, AI keys, CI tokens) the two of us alternate. One clip, so
// the player fades it only at its two ends, never between the words.
import { comp, rect, sfx, synthSfx } from '../api.js'
import CAPS from '../captions.json'

export const ASSETS = []
const M0 = 11.72                 // the 5th's time at comp 0
const VO_AT = 2.39                // comp time of the voice track's 0
// Part 1's finale (the cards slamming on the coda, then INTRODUCING CHEATINGKIT) cuts in at FINALE_AT, its coda's first hit
// landing as Matt finishes "CheatingKit"; the voice runs on under its first frames, then Part 2 follows it as in the film
export const FINALE_AT = 46.29
const END = 46.89, MUSIC_STOP = 43.24
const VO_LEN = 44.73
// the subtitles, in the voice track's own time: [from, to, words, who]. Each line comes in a few frames before the last one
// ends (3 on a change of speaker, 1-2 between sentences), so there are no gaps in the talking
CAPS.sz_vo = { who: 'Matt', chunks: [
  [0.20, 1.72, "Honestly, it's mad.", 'Matt'],
  [1.67, 4.27, "We turned the same system on real targets,", 'Matt'],
  [4.22, 5.26, "including companies", 'Matt'],
  [5.26, 5.93, "backed by the", 'Matt'],
  [5.93, 8.08, "fund that rejected us.", 'Matt'],
  [7.98, 9.25, "The keys were inside.", 'Mandeep'],
  [9.20, 11.02, "Across 54 apps, we found", 'Mandeep'],
  [11.02, 12.91, "238 exposed secrets.", 'Mandeep'],
  [12.81, 15.65, "20 of them had their keys just sat in there.", 'Matt'],
  [15.60, 16.73, "Database keys,", 'Matt'],
  [16.63, 17.78, "storage tokens,", 'Mandeep'],
  [17.68, 18.70, "AI keys,", 'Matt'],
  [18.60, 19.68, "CI tokens.", 'Mandeep'],
  [19.58, 20.64, "The whole lot.", 'Matt'],
  [20.54, 22.05, "We are not naming anybody.", 'Mandeep'],
  [21.95, 23.10, "They're gonna hear from us first.", 'Matt'],
  [23.05, 23.95, "In December,", 'Matt'],
  [23.90, 26.35, "a wave of attacks hit Australian companies.", 'Matt'],
  [26.30, 26.99, "Woolworths,", 'Matt'],
  [26.94, 28.15, "14 million customers.", 'Matt'],
  [28.10, 29.09, "Australia Post,", 'Matt'],
  [29.04, 29.54, "5 million.", 'Matt'],
  [29.44, 31.85, "Attackers are using AI to get in", 'Mandeep'],
  [31.85, 32.48, "within minutes.", 'Mandeep'],
  [32.43, 34.00, "What used to take weeks", 'Mandeep'],
  [34.00, 35.22, "now takes minutes.", 'Mandeep'],
  [35.17, 37.16, "Systems that used to be unbreakable", 'Mandeep'],
  [37.16, 38.50, "are becoming breakable.", 'Mandeep'],
  [38.40, 38.94, "It kept", 'Matt'],
  [38.94, 39.39, "saying", 'Matt'],
  [39.39, 39.71, "no,", 'Matt'],
  [39.66, 40.73, "for no reason.", 'Matt'],
  [41.27, 42.87, 'So we built a new system.', 'Matt'], [42.87, 44.43, "It's called CheatingKit.", 'Matt']] }
// the cuts: [shot, from (shot time), cut in (comp time)]; each plays until the next cut at the shot's own speed. Every shot in
// the film is fair game, each at its strongest moment and mostly once; the picture cuts a beat after its line starts (the sound
// leads it in), or on the music's hits (the DUMs, "238", the run of hits over December, the big hit)
const CUTS = [[null, 0, 0], ['18', 2.0, 0.43], ['10c', 8.0, 3.03], ['10', 4.0, 4.24], ['14', 4.5, 5.46], ['10', 13.65, 6.79], ['18', 25.5, 10.55], ['13', 3.6, 11.77], ['15', 2.0, 12.54], ['10', 12.5, 13.45], ['18', 29.0, 14.45], ['12', 5.6, 15.38], ['11', 6.5, 16.6], ['15', 4.0, 18.17], ['17', 6.5, 19.2], ['15', 6.0, 20.25], ['14', 6.5, 21.17], ['10c', 24.0, 22.15], ['18', 15.5, 23.11], ['14', 2.0, 24.52], ['18', 4.5, 25.62], ['18', 9.5, 27.65], ['16', 6.0, 28.25], ['18', 11.0, 28.85], ['16', 10.0, 29.45], ['16', 2.0, 30.05], ['18', 13.0, 30.65], ['16', 14.0, 31.25], ['18', 22.5, 32.01], ['16', 17.0, 34.42], ['16', 21.0, 35.0], ['16', 26.0, 36.57], ['11', 1.5, 39.7], ['02', 2.5, 40.97], ['03', 4.5, 43.75],
  [null, 0, FINALE_AT]]
// the flash on a cut: [comp time, strength]
const HITS = [[13.45, 0.75], [39.7, 0.8], ...[18.17, 19.2, 20.25, 21.17, 22.15].map((t) => [t, 0.35]),
  ...[27.65, 28.25, 28.85, 29.45, 30.05, 30.65, 31.25].map((t) => [t, 0.55])]
export const STEPS = CUTS.map(([shot, from, at], i) => ({ kind: shot ? 'shot' : 'black', shot, from, at, dur: (i + 1 < CUTS.length ? CUTS[i + 1][2] : END) - at }))
STEPS.forEach((s) => { s.time = (e, dur) => Math.min(s.from + e, (dur || 1e9) - 1e-3)
  // the cut's flash, through the shot's own post chain (main.js fx: expo, bloom, grain), in comp time
  s.fx = (e) => { const t = s.at + e; let x = 0; for (const [h, k] of HITS) { const d = t - h; if (d >= 0 && d < 0.35) x = Math.max(x, k * Math.pow(1 - d / 0.35, 3)) } return x ? { expo: x, bloomUp: 1.4 * x, grainUp: 0.25 * x } : null } })
export const DURATION = END

export function build() {
  const M = comp('SIZZLE · master', 1920, 1080, DURATION, [0, 0, 0])
  for (const s of STEPS) { const bg = rect(M, (s.shot ? 'shot ' + s.shot : 'black') + ' (under the reel)', 960, 540, 1920, 1080, [0, 0, 0]); bg.inPoint = s.at; bg.outPoint = s.at + s.dur }
  const V = M.add('sound', 'sz_vo', { key: 'sz_vo', src: { url: '/part1/lines/sz_vo.m4a', name: 'sz_vo' } }); V.startTime = VO_AT; V.inPoint = VO_AT; V.outPoint = VO_AT + VO_LEN
  // the 5th: loud in the gaps, under the voice while it talks (cut into stretches at the lines), stopping dead at MUSIC_STOP
  const talk = CAPS.sz_vo.chunks.map(([a, b]) => [VO_AT + a - 0.15, VO_AT + b + 0.15])
  const edges = [...new Set([0, MUSIC_STOP, ...talk.flat()])].filter((x) => x >= 0 && x <= MUSIC_STOP).sort((a, b) => a - b)
  for (let i = 0; i + 1 < edges.length; i++) { const a = edges[i], b = edges[i + 1], under = talk.some(([x, y]) => a >= x - 1e-6 && b <= y + 1e-6) || b - a < 0.25
    // from 38.5 the recording drops into its quiet second subject: lifted a little in the gaps there, never under the voice
    const lift = a >= 38.5 && !under ? 1.5 : 1
    const L = M.add('sound', 'the 5th', { src: { url: '/part1/music/beethoven5.m4a', name: 'beethoven5' }, sfx: true, gain: (under ? 0.32 : 0.7) * lift, pan: 0, panTo: null, rate: 1 })
    L.startTime = -M0; L.inPoint = a; L.outPoint = b }
  // the sound design, sparse and digital: the shots fire their own interface sounds as they play (ticks as type lands, pops,
  // glitches on their transitions: the player's liveSfx), and on top only what the edit needs. Two booms in all ("238" and the
  // big hit), glitches and ticks on the fast cuts, a data shimmer on the records, the lock-on on "who's behind it", a sweep up
  // into December, Claude's refusal under the Refused shot, a riser up into the dead stop before "So we built a new system"
  const S = (name, at, len, gain, pan = 0) => sfx(M, name, at, len, 0, gain, { pan }), Y = (r, at, gain, pan = 0) => synthSfx(M, r, at, gain, { pan })
  S('hitL_12', 13.45, 3.5, 0.55); S('hitL_16', 39.7, 3.5, 0.6); S('bassdrop', 39.7, 3.85, 0.35)
  ;[18.17, 19.2, 20.25, 21.17, 22.15].forEach((at, i) => { Y('glitch:0.12', at, 0.3, i % 2 ? 0.4 : -0.4); Y('tick', at + 0.04, 0.35) })
  ;[27.65, 28.25, 28.85, 29.45, 30.05, 30.65, 31.27].forEach((at, i) => { Y('glitch:0.1', at, 0.32, i % 2 ? 0.45 : -0.45); if (i % 2 === 0) S('glitch_' + 'abc'[i % 3], at, 0.5, 0.22) })
  Y('reveal', 11.77, 0.3); S('lockon', 23.11, 0.9, 0.45); Y('upwipe', 25.52, 0.4); Y('wipe:pixelize', 39.6, 0.35)
  S('refusal_1', 41.17, 1.43, 0.45)
  Y('riser:3.2', MUSIC_STOP - 3.2, 0.4); S('glitch_a', MUSIC_STOP, 1.15, 0.4)
  return M
}
