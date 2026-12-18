// The recorded takes (18 Dec 2026, scripts/buildRushes.jsx has the full cut list) and how scenes use them.
// A scene gets two kinds of comp from here:
//   CAM · <name>: what a camera shows, no sound. A "fill" runs under the whole comp (the same take, listening or reacting)
//                 and each line's clip sits on top at the scene's time, so the face never goes black.
//   VOX · <scene>: the sound of every line at its time in the master, no picture. Each master gets one VOX layer, so a
//                 line is never cut off by a picture cut or doubled where a CAM comp is shown twice.
// Include after lib.jsx.
var TK_M = "footage/rec/matt/WIN_20261218_", TK_D = "footage/rec/mandeep/MD_WIN_202612", TK_PRE = 0.25, TK_POST = 0.35;
function tm(f) { return TK_M + f + "_Pro.mp4"; } function td(f) { return TK_D + f + "_Pro.mp4"; }
// lines: [file, in, out] = the word times of the line as we actually said it, ad-libs kept (padding is added)
var TK = {
  inv1: [tm("14_52_35"), 12.08, 14.88], inv2: [tm("14_52_35"), 18.78, 20.24], noway: [tm("14_52_35"), 21.54, 22.58],
  ft1: [tm("14_23_08"), 120.62, 124.52], ftLog: [td("17_23_22_41"), 155.11, 155.25], ft2: [tm("14_23_08"), 127.73, 131.55], ftAI: [td("17_23_22_41"), 162.33, 163.51], ft3: [tm("14_23_08"), 136.33, 142.03],
  int1: [tm("14_35_06"), 36.16, 39.74], intQ1: [tm("14_31_57"), 109.99, 113.49], mdA1: [td("17_23_31_56"), 118.27, 124.35], intQ2: [tm("14_31_57"), 122.95, 125.29], mA2: [tm("14_31_57"), 138.21, 143.63],
  intQ3: [tm("14_35_06"), 90.23, 91.15], mdA3: [td("17_23_35_12"), 88.81, 91.91], intQ4: [tm("14_35_06"), 97.10, 100.96], mA4: [tm("14_35_06"), 106.96, 110.96], mdA4: [td("17_23_35_12"), 110.36, 112.20],
  intQ5: [tm("14_35_06"), 118.67, 120.25], mdA5: [td("17_23_35_12"), 118.00, 120.24], mdShut: [td("17_23_35_12"), 125.71, 127.63], mdTrans: [td("17_23_35_12"), 136.72, 142.40], intBye: [tm("14_35_06"), 147.76, 152.04],
  mdRev: [td("17_23_38_43"), 117.64, 120.62], mdPlease: [td("17_23_38_43"), 127.38, 132.96], mJust: [tm("14_38_44"), 131.30, 132.10], mdShout: [td("17_23_38_43"), 62.10, 63.84], mPaid: [tm("14_38_44"), 134.90, 139.92],
  mClaude: [tm("14_38_44"), 142.08, 142.86], mdClaude: [td("17_23_38_43"), 140.99, 142.01], mClaudeC: [tm("14_41_33"), 55.37, 55.81], mdClaudeC: [td("17_23_42_06"), 22.82, 23.42],
  mFuck: [tm("14_46_00"), 92.57, 94.57], mdWorth: [td("17_23_48_10"), 6.29, 11.77]
};
function tkLen(k) { var e = TK[k]; return e[2] - e[1] + TK_PRE + TK_POST; }
// one clip filling a w x h comp: fx, fy = the point of the source to centre (0-1), zoom 1 = just covers
function tkClip(c, file, at, a, b, fit, audio) {
  var src = foot(file), L = c.layers.add(src), sw = src.width, sh = src.height, z = fit || {}, s = Math.max(c.width / sw, c.height / sh) * (z.zoom || 1);
  var hw = c.width / 2 / s, hh = c.height / 2 / s, x = Math.max(hw, Math.min(sw - hw, (z.fx || 0.5) * sw)), y = Math.max(hh, Math.min(sh - hh, (z.fy || 0.45) * sh));
  T(L, "Anchor Point").setValue([x, y]); T(L, "Position").setValue([c.width / 2, c.height / 2]); T(L, "Scale").setValue([s * 100, s * 100]);
  L.startTime = at - a; L.inPoint = Math.max(0, at); L.outPoint = at + (b - a); try { L.audioEnabled = !!audio; } catch (e) {} return L; }
// CAM: fill = [file, source time at comp 0] (runs on), or [file, a, b]: a calm, in-character stretch looped under the whole comp; lines = [[at, key]]: the line's padded start lands at `at` (comp time)
function tkCam(name, w, h, dur, fit, fill, lines) {
  var c = comp("CAM · " + name, w, h, dur); c.bgColor = [0, 0, 0];
  if (fill && fill.length > 2) for (var s = 0, n = 0; s < dur; s += fill[2] - fill[1], n++) { var fq = tkClip(c, fill[0], s, fill[1], fill[2], fit, false); fq.name = "fill " + (n + 1) + " (listening)"; }
  else if (fill) { var fl = tkClip(c, fill[0], 0, fill[1], fill[1] + dur, fit, false); fl.name = "fill (listening)"; }
  for (var i = 0; i < (lines || []).length; i++) { var e = TK[lines[i][1]], L = tkClip(c, e[0], lines[i][0], e[1] - TK_PRE, e[2] + TK_POST, fit, false); L.name = lines[i][1]; L.moveToBeginning(); }
  return c; }
// VOX: [[at, key]] in master time. Added to the master as one layer with its picture switched off.
function tkVox(M, name, lines) {
  var c = comp("VOX · " + name, 1920, 1080, M.duration);
  for (var i = 0; i < lines.length; i++) { var e = TK[lines[i][1]], L = tkClip(c, e[0], lines[i][0], e[1] - TK_PRE, e[2] + TK_POST, null, true); L.name = lines[i][1]; }
  var V = M.layers.add(c); V.name = "VOX · " + name + " (sound)"; V.enabled = false; try { V.audioEnabled = true; } catch (e) {} V.moveToEnd(); return V; }
// faces in each recording: where to centre and how far in for a head-and-shoulders webcam look
var FIT_M = { fx: 0.5, fy: 0.42, zoom: 1.05 }, FIT_D = { fx: 0.5, fy: 0.38, zoom: 1.05 }, CLOSE_M = { fx: 0.5, fy: 0.42, zoom: 1.35 }, CLOSE_D = { fx: 0.5, fy: 0.33, zoom: 1.5 };
