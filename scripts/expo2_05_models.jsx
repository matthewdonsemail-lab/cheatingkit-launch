// EXPO2 · 05 · two small local models. The product page's "Your history stays home." panel (product.js `local`,
// docs/models.mdx): 327.6 MB, no GPU, GLiNER 2.5 303,915,018 bytes + MiniLM 23,685,047 bytes. The site's .panel,
// .label-strong, .figure and StackedBars, with the bars wiping in like ModelChart's.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 05");
var DUR = 10, c = clip("EXPO2 · 05 · local models", DUR);
// section h2 (site .section > h2: Inter 400, -.035em)
inUp(tx(c, "title", "Your history stays home.", GX - 3, 205, 76, PAPER, SANS, -35), 0.1);
var PX = GX, PY = 268, PW = W - 2 * GX, PH = 712;
var panel = bx(c, "panel", PX, PY, PW, PH, PANEL, hx("#292929"), 1.5); inUp(panel, 0.2, 16);
var L0 = PX + 60, y = PY + 84;
// left: label, figure, body, fine print
var lsq = sq(c, "label square", L0, y - 15, 13, GREEN), lab = tx(c, "label", "Runs on your CPU", L0 + 26, y, 20, PAPER, SANSB);
inUp([lsq, lab], 0.35);
var fig = tx(c, "figure", "0.0 MB.", L0 - 2, y + 112, 84, PAPER, MONOB, -80);
inUp(fig, 0.45); countUp(fig, 0.6, 1.3, 327.6, 1, " MB."); swapText(fig, 2.1, "327.6 MB. No GPU.", null);
var body = lines(c, "body", ["Two small pinned models do the indexing and extraction", "on your machine, into a SQLite file you own. Your agent’s", "model only sees the excerpts picked for that prompt."], L0, y + 196, 26, GREYC, SANS, 40);
inUp(body, 0.7, 12, 0.05);
var fine = lines(c, "fine print", ["Sizes are the pinned model files: 23,685,047 bytes for", "MiniLM and 303,915,018 bytes for GLiNER 2.5."], L0, PY + PH - 96, 21, MUTED, SANS, 32);
inUp(fine, 1.0, 10, 0.05);
// right: StackedBars
var RX = 1090, RW = PX + PW - 60 - RX, ry = y;
var cap = tx(c, "chart label", "Share of the 327.6 MB download", RX, ry, 20, SOFTC, SANS); inUp(cap, 0.6);
var ly = ry + 60, k1 = bx(c, "key green", RX, ly - 16, 34, 18, GREEN), k1t = tx(c, "key green text", "This model", RX + 48, ly, 21, GREYC, SANS);
var k2 = stripes(c, "key stripes", RX + 220, ly - 16, 34, 18, MUTED, hx("#2b2b2b"), 12), k2t = tx(c, "key stripes text", "The other model", RX + 268, ly, 21, GREYC, SANS);
var kl = bx(c, "key line", RX, ly + 28, RW, 1.5, LINE);
inUp([k1, k1t, k2, k2t, kl], 0.75, 8);
var rows = [["GLiNER 2.5", "Pulls out goals and limits · 303.9 MB", 303.9, "93%"], ["MiniLM", "Finds similar messages · 23.7 MB", 23.7, "7%"]];
for (var i = 0; i < 2; i++) {
  var R = rows[i], yy = ly + 110 + i * 170, BH2 = 46, by = yy + 58;
  var nm = tx(c, "row " + (i + 1) + " name", R[0], RX, yy, 25, PAPER, SANSM), nt = tx(c, "row " + (i + 1) + " note", R[1], RX, yy + 32, 20, MUTED, SANS);
  inUp([nm, nt], 1.0 + i * 0.2, 10);
  var track = bx(c, "row " + (i + 1) + " track", RX, by, RW, BH2, PANEL2); inUp(track, 1.1 + i * 0.2, 0);
  var gw = Math.round(RW * R[2] / 327.6), sw = RW - gw;
  var g = bx(c, "row " + (i + 1) + " this model", RX, by, gw, BH2, GREEN);
  var s = stripes(c, "row " + (i + 1) + " other model", RX + gw + 3, by, sw - 3, BH2, MUTED, hx("#2b2b2b"), 12);
  var lb = tx(c, "row " + (i + 1) + " share", R[3], RX + gw / 2, by + 30, 20, INKC, MONOB, -20, "c");
  // wipe in from the left like StackedBars `shown` (clip-path inset), with the paper .bar-edge at the front
  var a = 1.6 + i * 0.55, d = 0.9;
  var gm = g.property("Masks").addProperty("Mask"), sm = s.property("Masks").property(1);
  function wipeMask(m, left, wdt, xOrigin, a, d, total) { var P = m.property("Mask Path"); bake(P, a, a + d + 0.4, function (t) { var u = rampC(t, a, d), right = Math.max(left, Math.min(left + wdt, total * u - xOrigin)); var sh = new Shape(); sh.vertices = [[left, 0], [right, 0], [right, BH2], [left, BH2]]; sh.closed = true; return sh; }); }
  // green box: layer space is centred, so it runs from -gw/2; stripes run from 0 in their own space
  (function (m) { var P = m.property("Mask Path"); bake(P, a, a + d + 0.4, function (t) { var u = rampC(t, a, d), right = Math.min(gw, RW * u); var sh = new Shape(); sh.vertices = [[-gw / 2, -BH2 / 2], [-gw / 2 + right, -BH2 / 2], [-gw / 2 + right, BH2 / 2], [-gw / 2, BH2 / 2]]; sh.closed = true; return sh; }); })(gm);
  (function (m) { var P = m.property("Mask Path"); bake(P, a, a + d + 0.4, function (t) { var u = rampC(t, a, d), right = Math.max(0, RW * u - gw - 3); var sh = new Shape(); sh.vertices = [[0, 0], [right, 0], [right, BH2], [0, BH2]]; sh.closed = true; return sh; }); })(sm);
  var edge = bx(c, "row " + (i + 1) + " edge", RX - 3, by - 7, 4.5, BH2 + 14, PAPER);
  bake(T(edge, "Position"), a, a + d + 0.4, function (t) { return [RX - 1.5 + RW * rampC(t, a, d), by + BH2 / 2]; }); span(edge, a, a + d + 0.15);
  span([g, s], a); span(lb, a + d * 0.6);
}
app.endUndoGroup(); writeLn("EXPO2 05 built");
