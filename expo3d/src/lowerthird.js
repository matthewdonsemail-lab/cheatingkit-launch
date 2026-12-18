// Lower thirds for the talking heads (Matt, Mandeep), drawn with act 1's own kinetic type (src/act1.js kinetic(), the
// "You built it" / ctOS word boxes): each word in a white box with black type, the accent word in green, each flipping in
// from an extruded slab and turning flat, an inline ctOS label card (white highlighter box typing, hatched box ahead, a
// small grey line under it), and the shear-whip exit. Same functions, same look; only the full-frame green flash on entry
// is off, since this sits over a face. Transparent canvas, deterministic from t: window.__seek(t).
//   lt.html?who=matt | mandeep        &bg=1 previews it over a still of the talking head
import { Act1Shot } from './act1.js'
import { FlatShot } from './flat.js'

export const DUR = 5
export const PEOPLE = {
  matt: { words: [['Matthew'], ['Don', true]] },
  mandeep: { words: [['Mandeep'], ['Singh', true]] },
}
const PX = 76, X = 110, Y = 905

// a stand-in "shot" that has only what kinetic() needs: the canvas context and act 1's text helpers
export function makeLowerThird(g) { const o = { g, noFlash: true }
  for (const k of ['labelBox', 'text', 'tw', 'font']) o[k] = FlatShot.prototype[k]
  o.kinetic = Act1Shot.prototype.kinetic; return o }

// kinetic() centres its line on cx; work out the width the same way it does, so the line starts at X (left aligned)
function lineWidth(o, words, px) { const g = o.g, lp = px * 0.3; let total = 0
  words.forEach((w, i) => { if (w.card) total += o.tw(w.card[0], lp, 700) + lp * 0.56; else { g.font = `700 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; total += g.measureText(w[0]).width + px * 0.24 } if (i) total += px * 0.26 })
  return total }

export function drawLowerThird(o, who, t) { const P = PEOPLE[who], g = o.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080); if (!P) return
  const w = lineWidth(o, P.words, PX); o.kinetic(P.words, X + w / 2, Y, PX, 0.15, DUR, t) }
