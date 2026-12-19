// The recorded takes (18 Dec 2026), ported from scripts/takes.jsx. One table drives the picture (CAM clips) and the sound
// (each line is cut to its own file by tools/part1_audio.mjs, then played at its time in the master).
//   TK[key]   = [file, in, out]   the word times of the line as we said it (source seconds), ad-libs kept
//   ROOM[key] = [before, after]   the silence each line keeps around its words (from footage/rec/*.json), so it is never hard-cut
export const M = (f) => `footage/rec/matt/WIN_20261218_${f}_Pro.mp4`
export const D = (f) => `footage/rec/mandeep/MD_WIN_202612${f}_Pro.mp4`
// what plays for a camera file: its proxy, or with ?upscaled=1 its 1920x1080 upscale (tools/upscale/upscale.py)
const UPSCALED = typeof location !== 'undefined' && /[?&]upscaled=1/.test(location.search)
export const PROXY = (file) => UPSCALED ? file.replace(/^footage\/rec\/(matt|mandeep)\//, 'footage/upscaled/') : file.replace(/^footage\/rec\/(matt|mandeep)\//, 'footage/proxies/').replace(/\.mp4$/, '_proxy.mp4')
// the trimmed copy (footage/trim): its proxy while editing, ?full=1 the full-quality cut, ?upscaled=1 its upscale
const FULL = typeof location !== 'undefined' && /[?&]full=1/.test(location.search)
export const PROXY_TRIM = (file) => { const n = file.split('/').pop().replace(/\.mp4$/, ''); return UPSCALED ? `footage/upscaled/${n}_trim.mp4` : FULL ? `footage/trim/${n}_trim.mp4` : `footage/trim/${n}_trim_proxy.mp4` }
// the cameras' real sizes (proxies are half): layout always uses these, so swapping in the originals changes nothing
export const SIZE = (file) => (/mandeep/.test(file) ? [1920, 1080] : [1280, 720])

export const TK = {
  inv1: [M('14_52_35'), 12.08, 14.88], inv2: [M('14_52_35'), 18.78, 20.24], noway: [M('14_52_35'), 21.54, 23.12],
  mRing: [M('14_52_35'), 24.43, 27.87],   // "Mandeep... Mandeep... fucking answer your fucking thing" (the invite take, 19 Dec AssemblyAI times)
  mdYo: [D('17_23_22_41'), 149.09, 150.51],   // Mandeep picking up: "Yo, what's up?" (AssemblyAI, 19 Dec)
  // ft1: "Yo, here..." from its real first word (AssemblyAI on the line, 19 Dec)
  ft1: [M('14_23_08'), 121.61, 124.85], ftLog: [D('17_23_22_41'), 155.11, 155.25], ft2: [M('14_23_08'), 127.73, 131.55], ftAI: [D('17_23_22_41'), 162.33, 163.51], ft3: [M('14_23_08'), 136.33, 142.03],
  int1: [M('14_35_06'), 36.16, 39.74], intQ1: [M('14_31_57'), 109.99, 113.49], mdA1: [D('17_23_31_56'), 118.27, 124.35], intQ2: [M('14_31_57'), 122.69, 125.29], mA2: [M('14_31_57'), 138.21, 143.63],
  intQ3: [M('14_35_06'), 90.23, 91.15], mdA3: [D('17_23_35_12'), 88.81, 91.91], intQ4: [M('14_35_06'), 97.10, 100.96], mA4: [M('14_35_06'), 106.96, 110.96], mdA4: [D('17_23_35_12'), 110.36, 112.20],
  // the last question: word times from AssemblyAI (log transcribe, 19 Dec); the old transcripts were up to 1 s off here
  intQ5: [M('14_35_06'), 119.32, 121.03], mdA5: [D('17_23_35_12'), 118.32, 119.86], mBasic: [M('14_35_06'), 126.42, 130.46], mdShut: [D('17_23_35_12'), 125.87, 126.87], mdTrans: [D('17_23_35_12'), 137.03, 142.38], intBye: [M('14_35_06'), 148.33, 152.82],
  mdRev: [D('17_23_38_43'), 117.64, 120.62], mdPlease: [D('17_23_38_43'), 127.38, 133.92], mJust: [M('14_38_44'), 131.30, 132.10], mdShout: [D('17_23_38_43'), 62.10, 64.22], mPaid: [M('14_38_44'), 134.90, 139.92],
  mClaude: [M('14_38_44'), 142.08, 142.86], mdClaude: [D('17_23_38_43'), 140.99, 142.01], mClaudeC: [M('14_41_33'), 55.37, 56.37], mdClaudeC: [D('17_23_42_06'), 22.82, 23.42],
  mFuck: [M('14_46_00'), 92.57, 94.57], mdWorth: [D('17_23_48_10'), 6.29, 11.77],
}
// Part 2's lines (the script, public/storyboard.json; the line number is the key), found in the same recordings as Part 1:
// Matt's 14_53_38, Mandeep's 18_00_04_17 (on camera) and 18_00_05_26 (voice-over). Word times from AssemblyAI (log transcribe,
// 19 Dec); the take is the best match to the script, the latest when two are as good. Lines 0-3 are one continuous take
// (ad-libs kept). Not recorded: 11 "That's CheatingKit."
export const P2 = {
  p2_0: [M('14_53_38'), 265.75, 272.15], p2_1: [M('14_53_38'), 272.65, 278.15], p2_2: [M('14_53_38'), 278.57, 289.75],
  p2_3: [M('14_53_38'), 290.41, 299.55], p2_4: [M('14_53_38'), 451.66, 462.40], p2_5: [M('14_53_38'), 463.43, 470.38],
  p2_6: [M('14_53_38'), 470.79, 486.40], p2_7: [M('14_53_38'), 488.24, 500.06], p2_8: [M('14_53_38'), 505.86, 508.28],
  p2_9: [D('18_00_05_26'), 1.34, 7.79], p2_10: [M('14_53_38'), 518.35, 523.62], p2_12: [M('14_53_38'), 134.35, 138.90],
  p2_13: [D('18_00_05_26'), 9.61, 17.25], p2_14: [M('14_53_38'), 529.60, 534.90], p2_15: [D('18_00_05_26'), 20.09, 26.73],
  p2_16: [M('14_53_38'), 535.09, 543.71], p2_17: [M('14_53_38'), 318.94, 324.98], p2_18: [D('18_00_04_17'), 1.36, 8.97],
  p2_19: [M('14_53_38'), 550.31, 554.57], p2_20: [D('18_00_04_17'), 9.90, 13.79], p2_21: [M('14_53_38'), 555.14, 562.16],
  p2_22: [D('18_00_05_26'), 28.62, 35.18], p2_23: [D('18_00_05_26'), 36.72, 41.61], p2_24: [D('18_00_05_26'), 50.36, 54.36],
  p2_25: [D('18_00_05_26'), 55.80, 61.10], p2_26: [D('18_00_04_17'), 16.02, 18.13], p2_27: [D('18_00_04_17'), 19.37, 22.34],
  p2_28: [D('18_00_05_26'), 62.61, 68.05], p2_29: [D('18_00_04_17'), 33.57, 42.95], p2_30: [M('14_53_38'), 567.16, 576.26],
  p2_31: [D('18_00_05_26'), 70.16, 83.34], p2_32: [D('18_00_04_17'), 44.73, 48.66], p2_33: [D('18_00_04_17'), 49.82, 56.11],
  p2_34: [M('14_53_38'), 427.28, 433.85], p2_35: [M('14_53_38'), 603.90, 609.81], p2_36: [D('18_00_04_17'), 57.84, 62.27],
  p2_37: [M('14_53_38'), 436.82, 441.71], p2_38: [M('14_53_38'), 442.29, 446.34],
}
Object.assign(TK, P2)   // one table: the line cutter (tools/part1_audio.mjs) and the captions take them like any other line
// the two recordings, lined up by the clap at the start of each take (Matt's 14_35_06 at 17.173 s, Mandeep's 23_35_12 at
// 11.685 s, both seen on camera): Mandeep's time + SYNC = Matt's time. Matt's file starts its sound 0.553 s into the
// picture; ffmpeg and the browser both keep that, so the times here are already in picture time.
export const SYNC = { [D('17_23_35_12')]: 17.173 - 11.685 }
export const realAt = (k) => TK[k][1] + (SYNC[TK[k][0]] || 0)
export const PRE = 0.25, POST = 0.35
export const ROOM = { mRing: [0.3, 0.3], mdYo: [0.3, 0.35], inv1: [0.6, 1.2], inv2: [0.6, 1.1], noway: [0.6, 1.2], ft1: [0.6, 1.2], ftLog: [0.6, 1.2], ft2: [0.6, 1.2], ftAI: [0.6, 1.2], ft3: [0.6, 1.2],
  int1: [0.6, 1.2], intQ1: [0.6, 1.2], mdA1: [0.6, 1.2], intQ2: [0.6, 1.2], mA2: [0.6, 0.68], intQ3: [0.6, 1.2], mdA3: [0.6, 1.2], intQ4: [0.6, 1.2], mA4: [0.6, 1.2], mdA4: [0.6, 1.2],
  intQ5: [0.6, 1.2], mdA5: [0.6, 1.2], mBasic: [0.6, 0.5], mdShut: [0.25, 0.02], mdTrans: [0.6, 1.2], intBye: [0.6, 1.2],   // mBasic: Matt's ad-lib, right up to the shout
  mdRev: [0.6, 1.2], mdPlease: [0.6, 1.2], mJust: [0.6, 1.2], mdShout: [0.6, 1.2], mPaid: [0.6, 0.7], mClaude: [0.6, 1.02], mdClaude: [0.6, 1.2], mClaudeC: [0.6, 1.2], mdClaudeC: [0.6, 1.2],
  mFuck: [0.29, 1.2], mdWorth: [0.6, 1.2] }
// Part 2's room after each line: 0.6 s (not the default 0.35), so the fade-out never starts on the tail of the last word
// (AssemblyAI marks a final word's end early; with 0.35 s the fade began 0.1 s after it and clipped it)
for (const k of Object.keys(P2)) ROOM[k] = ROOM[k] || [PRE, 0.6]
export const tkPre = (k) => (ROOM[k] || [PRE])[0]
export const tkPost = (k) => (ROOM[k] || [0, POST])[1]
export const tkLen = (k) => TK[k][2] - TK[k][1] + tkPre(k) + tkPost(k)
export const tkTight = (k) => TK[k][2] - TK[k][1] + PRE + POST   // the meltdown whips keep this timing
// the line's sound file (tools/part1_audio.mjs): from (in - before) to (out + after)
export const LINE_AUDIO = (k) => `/part1/lines/${k}.m4a`
export const FADE_IN = 0.07, FADE_OUT = 0.25
// lines cut right against the next word keep a very short fade out, so the last word isn't faded away
export const FADE_OUT_FOR = { mdShut: 0.03 }
// faces in each recording: where to centre and how far in
export const FIT_M = { fx: 0.5, fy: 0.42, zoom: 1.05 }, FIT_D = { fx: 0.5, fy: 0.38, zoom: 1.05 }, CLOSE_M = { fx: 0.5, fy: 0.42, zoom: 1.35 }, CLOSE_D = { fx: 0.5, fy: 0.33, zoom: 1.5 }
