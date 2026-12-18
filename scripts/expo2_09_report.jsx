// EXPO2 · 09 · what we publish — the site's ReportView (src/components/visuals/ReportView.jsx) rebuilt as layers.
// Layout from reference/site/disclosure_team.json; timing from the component: rows in at i*0.22, typed at
// 0.2 + i*0.22 (44 chars/s), covers at HIDE 2.6 + order*0.45, click at 5.6, covers lift at 5.9 + order*0.4.
// "Acme" is the site's own fictional sample company.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ckscene.jsx"
app.beginUndoGroup("EXPO2 09");
var HIDE = 2.6, CLICK = 5.6, END = 9.8, c = clip("EXPO2 · 09 · what we publish", LEAD + END);
visualHeader(c, "What we publish.");
var b9a = tx(c, "body 1", "We found a flaw in a sample company’s updater and wrote it up. The public and the company", GX + 2, 262, 26, SOFTC, SANS);
var b9b = tx(c, "body 2", "read the same report, but ", GX + 2, 302, 26, SOFTC, SANS);
var b9c = tx(c, "body 3", "not the same details.", GX + 2 + b9b.sourceRectAtTime(0, false).width + 7, 302, 26, PAPER, SANSB);
inUp([b9a, b9b, b9c], 0.15, 12);

inUp(frameNow(c, 1344, 560.2, [
  ["The public gets the lesson. Anything that could help an attacker is covered.", -1, CLICK],
  ["The company’s team sees everything, so they can fix it.", CLICK, null]]), 0.2, 0);
switchW(c, 33, 93.2, 170.1, [["Public", 34, 73.2, 50], ["The team", 107.2, 94.9, 123.2]], 0, CLICK);

var rows = [["Company", "Acme", true, 55.3], ["What we tested", "A desktop updater"], ["Where it breaks", "updater.exe, install step", true, 196.6],
  ["How to repeat it", "Swap the update file before it runs", true, 282.1], ["The lesson", "Check who signed a file before you run it"], ["Status", "Fixed and retested"]];
var order = 0;
for (var i = 0; i < rows.length; i++) {
  var R = rows[i], top = 175.2 + i * 60, secret = !!R[2];
  var rule = fbx(c, "row " + (i + 1) + " rule", 33, top, 1278, 1, LINE);
  var dt = ftx(c, "row " + (i + 1) + " term", R[0], 33, top + 22, 14, MUTED, SANS);
  var dd = ftx(c, "row " + (i + 1) + " text", R[1], 297, top + 19.6, 17, PAPER, SANS);
  inUp([rule, dt, dd], tt(i * 0.22), 8 * FK);
  typeIn(c, dd, tt(0.2 + i * 0.22), 44, GREEN);
  if (!secret) continue;
  var k = order++, a = HIDE + k * 0.45, lf = CLICK + 0.3 + k * 0.4, w = R[3];
  // the cover: the site's 6px checker (#6b6b6b / #1a1a1a), clip-path inset from the right as it covers, from the left as it lifts
  var cov = checker(c, "row " + (i + 1) + " cover", fx(292.2), fy(top + 16.2), fs(w), fs(28.6), fs(6), MID, DARK);
  var mp = cov.property("Masks").addProperty("Mask").property("Mask Path"), W2 = fs(w), H2 = fs(28.6);
  (function (mp, W2, H2, a, lf) { function shp(t) { var cv = rampC(t, a, 0.55), lt = rampC(t, lf, 0.6), s = new Shape(), l = -W2 / 2 + W2 * lt, r = -W2 / 2 + W2 * cv; if (r < l) r = l;
      s.vertices = [[l, -H2 / 2], [r, -H2 / 2], [r, H2 / 2], [l, H2 / 2]]; s.closed = true; return s; }
    mp.setValueAtTime(0, shp(0)); bake(mp, tt(a), tt(a + 0.6), function (t) { return shp(t - LEAD); }); bake(mp, tt(lf), tt(lf + 0.65), function (t) { return shp(t - LEAD); }); })(mp, W2, H2, a, lf);
  // "Held back" while covered; the text turns green once the team view lifts the cover
  var held = ftx(c, "row " + (i + 1) + " held back", "Held back", 1249, top + 22.4, 13, MUTED, SANS);
  var o = T(held, "Opacity"), on = tt(a + 0.55 * 0.2063), off = tt(lf + 0.6 * 0.2063);   // ramp crosses 0.5 at 20.6% of its span
  o.setValueAtTime(0, 0); o.setValueAtTime(fr(on), 0); o.setValueAtTime(fr(on + 0.3), 100); o.setValueAtTime(fr(off), 100); o.setValueAtTime(fr(off + 0.3), 0);
  var openAt = tt(lf + 0.6 * 0.072); var st = dd.property("Source Text"), td = st.valueAtTime(openAt, false);
  // colour change on the typed text: re-key the final string in green (.3s is close to instant at this size)
  td.fillColor = GREEN; st.setValueAtTime(fr(openAt + 0.15), td); hold(st);
}
pointerW(c, [424.2, 269.6], [162.3, 116.3], CLICK - 1.2, CLICK);
app.endUndoGroup(); writeLn("EXPO2 09 built");
