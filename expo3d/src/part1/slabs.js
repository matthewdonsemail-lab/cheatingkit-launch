// Curses get Part 2's slab (act1.js kinetic(): a ctOS word box turning flat): a white box with heavy black type and a grey
// extruded slab behind it; it lands turned (squashed to 38%) and deep, and turns flat as the slab shrinks back into it.
// Each sits on Matt's mouth, inside the camera comp the line plays in, so it follows every zoom, pan and crop above it.
// Word times: AssemblyAI (log transcribe) on each line's sound file, 19 Dec; seconds from the start of that file.
// Mouth: where it is in the take at that word (source px, 1280 x 720), read off the frames.
import { comp, rect, text, textWidth, sfx } from './api.js'
import MOUTHS from './mouths.json'   // tools/part1_mouths.py: the mouth, every frame of every curse (MediaPipe Face Landmarker)
import { soundsIn } from './engine.js'

const CURSES = [
  // [scene, camera comp, line, [[from, to, word, [mouth x, y]]...]]
  ['DESKTOP · master', 'CAM · Matt · FaceTime', 'mRing', [[2.96, 3.08, 'FUCKING', [730, 530]], [3.484, 3.678, 'FUCKING', [740, 550]]]],
  ['DESKTOP · master', 'CAM · Matt · FaceTime call', 'ft2', [[0.42, 0.94, "FUCKIN'", [690, 470]], [1.255, 1.67, "FUCKIN'", [644, 520]], [2.36, 2.638, "FUCKIN'", [644, 530]]]],
  ['DESKTOP · master', 'CAM · Matt · FaceTime call', 'ft3', [[4.579, 5.546, "FUCKIN'", [710, 470]]]],
  ['INTERVIEW · master', 'CAM · Matt · interview', 'mA4', [[3.206, 3.73, 'FUCKING', [650, 444]]]],
  ['REJECT · master', 'CAM · Matt · rejection', 'mFuck', [[0.53, 0.737, 'FUCK', [604, 480]], [1.35, 1.478, 'FUCK', [640, 440]], [2.24, 2.628, 'FUCK', [600, 480]]]],
]
// the black version: an ink box, the type in the site's green, the slab behind it a deep green
const INK = [0.047, 0.047, 0.047], GREEN = [0.329, 0.831, 0.514], SIDE = [0.078, 0.2, 0.133], FONT = 'NotoSans-Bold'
// the curse never shows: its letters scramble the whole time (a new set every 2 frames)
const SCR = '#$£*', rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }   // hashes, dollars, pounds and stars, rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))

// one slab comp: the box centred, the extrusion behind it (N steps down-right, shrinking to nothing as it turns flat)
function slab(name, word, px, dur) {
  const bw = textWidth(word, px, FONT) + px * 0.24, bh = px * 1.08, D = px * 0.42, W = Math.ceil(bw + D + 8), H = Math.ceil(bh + D + 8), cx = W / 2 - D * 0.45, cy = H / 2 - D * 0.18
  const c = comp(name, W, H, dur), depth = (t) => (1 - ex(t / 0.4)) * D, N = 8
  for (let n = N; n >= 1; n--) { const L = rect(c, 'side ' + n, cx, cy, bw, bh, SIDE); L.position.expression = (t) => [cx + (n / N) * depth(t) * 0.9, cy + (n / N) * depth(t) * 0.35] }
  rect(c, 'box', cx, cy, bw, bh, INK); const T = text(c, 'word', word, cx, cy + px * 0.36, px, GREEN, FONT, 'c'), seed = word.length * 7 + px
  T.text.str.expression = (t) => { const f = Math.floor(t * 15); return [...word].map((ch, i) => (ch === "'" ? ch : SCR[Math.floor(rnd(seed + i * 13 + f * 3.1) * SCR.length)])).join('') }
  return { c, W, H, ox: cx - W / 2, oy: cy - H / 2 }
}

export function addSlabs(project) {
  let i = 0; const out = []   // out: [scene, from, to] of each curse, for the bleep (the voice dips under it)
  for (const [scene, camName, key, words] of CURSES) {
    const M = project.get(scene), cam = project.get(camName); if (!M || !cam) continue
    const s = soundsIn(M).find((x) => x.key === key && !x.sfx); if (!s) continue
    const lineStart = s.at - s.src0   // where the line's sound file starts, in the scene (= the camera comp's time)
    for (const [w0, w1, word, [mx, my]] of words) {
      const t0 = lineStart + w0, t1 = lineStart + Math.max(w1, w0 + 0.32) + 0.12
      // the clip on top in the camera at that moment gives the take -> camera mapping (its anchor and scale)
      const clip = cam.layers.find((l) => l.kind === 'video' && t0 >= l.inPoint && t0 < l.outPoint); if (!clip) continue
      const k = clip.scale.v[0] / 100, toCam = (p) => [(p[0] - clip.anchor.v[0]) * k + cam.width / 2, (p[1] - clip.anchor.v[1]) * k + cam.height / 2]
      // the mouth, tracked: interpolated frame to frame (falls back to the hand-placed point if the face was lost)
      const tr = MOUTHS[key + '|' + w0] || [], at = (u) => { if (!tr.length) return [mx, my]; let j = 0; while (j < tr.length - 1 && tr[j + 1][0] <= u) j++; const A = tr[j], B = tr[Math.min(j + 1, tr.length - 1)], f = B[0] > A[0] ? Math.max(0, Math.min(1, (u - A[0]) / (B[0] - A[0]))) : 0; return [A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f] }
      const mw = tr.length ? tr.map((r) => r[3]).sort((a, b) => a - b)[tr.length >> 1] : 80   // the mouth's width (median)
      const px = Math.round((k * mw * 2.1) / (word.length * 0.64 + 0.24)),   // the box about twice as wide as the mouth
        S = slab('slab · ' + word + ' · ' + ++i, word, px, t1 - t0 + 0.1)
      const L = cam.addSource(S.c, 'slab ' + word + ' ' + i); L.startTime = t0; L.inPoint = t0; L.outPoint = t1
      L.anchor.setValue([S.W / 2 + S.ox, S.H / 2 + S.oy]); L.position.expression = (t) => toCam(at(t - lineStart)); L.moveToBeginning()
      L.scale.expression = (t) => { const u = ex((t - t0) / 0.4), turn = 0.38 + 0.62 * (1 - (1 - u) * (1 - u)); return [100 * turn, 100] }
      sfx(M, 'beep', t0, Math.min(0.9, t1 - t0), 0, 0.5); out.push([scene, t0, t1 - 0.08])
    }
  }
  return out
}
