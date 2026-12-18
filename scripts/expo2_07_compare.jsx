// EXPO2 · 07 · a report your team can use — the site's Compare (src/components/Compare.jsx) rebuilt as layers.
// Only the two dithered canvases come from the site, as a text-free plate (footage/site/compare_plate).
// Messy notes: in at 0.4 + n*0.55 from translate(-1rem,-1rem) rotate(4deg), then the steps(2) fidget.
// Clear list: in at 3.6 + i*0.6, rising .8rem. Layout from reference/site/compare.json.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ckscene.jsx"
app.beginUndoGroup("EXPO2 07");
FOY = 350;
var DUR = 8, c = clip("EXPO2 · 07 · a report your team can use", LEAD + DUR);
inUp(tx(c, "title", "A report your team can use.", W / 2, 196, 80, PAPER, MONOB, -80, "c"), 0.05);
var b7 = [tx(c, "body 1", "The same review can arrive as noise or as a plan.", W / 2, 262, 26, SOFTC, SANS, 0, "c")];
var b7b = tx(c, "body 2", "We write ours so your engineers can start on it", 0, 302, 26, SOFTC, SANS), w7 = b7b.sourceRectAtTime(0, false).width;
var m7 = mark(c, "body mark", "the same day", 0, 302, 26), wm = m7[1].sourceRectAtTime(0, false).width + 6, x7 = W / 2 - (w7 + 8 + wm) / 2;
T(b7b, "Position").setValue([x7, 302]); T(m7[1], "Position").setValue([x7 + w7 + 8 + 3, 302]); T(m7[0], "Position").setValue([x7 + w7 + 8 + wm / 2, 302 - 26 * 0.86 + 26 * 0.56]);
inUp(b7.concat([b7b], m7), 0.15, 12, 0.05);

// the dithered fields (site canvases only)
var plate = place(c, seq("SITE · compare plate", "footage/site/compare_plate"), "dither fields (site canvases)", fx(0), fy(0), 100 * FK / 2, LEAD);
inUp(plate, LEAD, 0);
// headings
var h1bg = fbx(c, "messy title bg", 159.3, 41, 354.4, 49.9, INKC), h1 = ftx(c, "messy title", "A typical report", 173.7, 41.8, 38.4, PAPER, MONOB, -70);
var h2 = ftx(c, "clear title", "A report from us", 1007.5 - 0.5, 41.8, 38.4, INKC, MONOB, -70, "c");
inUp([h1bg, h1, h2], LEAD, 0);

// the messy notes
var notes = [["A long list, in no order", 40.4, 123.8, 251.7, 56.7, 216.6], ["Is this one real?", 289.5, 198.6, 187, 46.3, 153], ["Marked urgent. So is everything else.", 229.8, 259.5, 368.6, 61.6, 333.5],
  ["Who owns this?", 170.9, 332.5, 161.8, 52.9, 126.6], ["No steps to repeat it", 109.9, 406.4, 223, 46.3, 189], ["Seen this one before?", 47.1, 472.4, 224.7, 55.5, 189.6]];
for (var n = 0; n < 6; n++) {
  var N = notes[n], cx = N[1] + N[3] / 2, cy = N[2] + N[4] / 2, w = N[5] + 34, h = 46.3, rot = ((n % 3) - 1) * 2.4, at = tt(0.4 + n * 0.55);
  var box = bx(c, "note " + (n + 1), fx(cx) - fs(w) / 2, fy(cy) - fs(h) / 2, fs(w), fs(h), PANEL, STEEL, FK);
  var t = tx(c, "note " + (n + 1) + " text", N[0], fx(cx) - fs(N[5]) / 2, fy(cy) + fs(15) * 0.36, fs(15), PAPER, MONOR);
  t.parent = box;
  (function (box, txt, cx, cy, rot, at, n) {
    var P = T(box, "Position"), Rt = T(box, "Rotation"), O = T(box, "Opacity"), ph = -0.7 * n;
    function fid(t) { if (t < at) return [0, 0]; var u = ((t - at - ph) % 3.1 + 3.1) % 3.1; return u < 0.775 ? [0, 0] : u < 1.55 ? [1.5, -1] : u < 2.325 ? [3, -2] : [1.5, -1]; }
    O.setValueAtTime(0, 0); bake(O, at, at + 0.25, function (t) { return 100 * cssEase((t - at) / 0.25); });
    var O2 = T(txt, "Opacity"); O2.setValueAtTime(0, 0); bake(O2, at, at + 0.25, function (t) { return 100 * cssEase((t - at) / 0.25); });
    bake(P, at, LEAD + DUR, function (t) { var e = bez((t - at) / 0.35), f = fid(t); return [fx(cx - 16 * (1 - e) + f[0]), fy(cy - 16 * (1 - e) + f[1])]; });
    Rt.setValueAtTime(0, 4); bake(Rt, at, at + 0.35, function (t) { return 4 + (rot - 4) * bez((t - at) / 0.35); });
  })(box, t, cx, cy, rot, at, n);
}
// the clear list (ink rows, green tick, Inter Medium)
var clear = ["Confirmed on your product", "Most serious first", "Steps to fix each one", "Checked again afterwards"];
for (var i = 0; i < 4; i++) {
  var y = 146.9 + i * 62.4, g = [fbx(c, "clear " + (i + 1), 868.6, y, 277.8, 50.4, INKC)];
  var tick = path(c, "clear " + (i + 1) + " tick", [[[3, 9.5], [7, 13.5], [15, 5]]], fx(888.6), fy(y + 16.2), null, GREEN, 2 * FK, false); T(tick, "Scale").setValue([100 * FK, 100 * FK]);
  g.push(tick, ftx(c, "clear " + (i + 1) + " text", clear[i], 921, y + 15.2, 16, PAPER, SANSM));
  inUp(g, tt(3.6 + i * 0.6), 12.8 * FK);
}
// the site's .handles frame
var hb = fbx(c, "handles border", 0, 0, 1344, 546, null, STEEL, 1, 6), hs = [hb], cs = [[0, 0], [1344, 0], [0, 546], [1344, 546]];
for (i = 0; i < 4; i++) hs.push(fbx(c, "handle " + (i + 1), cs[i][0] - 5.5, cs[i][1] - 5.5, 11, 11, GREEN));
inUp(hs, LEAD, 0);
app.endUndoGroup(); writeLn("EXPO2 07 built");
