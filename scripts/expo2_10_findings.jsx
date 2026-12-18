// EXPO2 · 10 · the demonstration, as responsible disclosure: THAT we found issues, never how or where.
// Figures checked against CyberKit data/cyberkit.db on 2026-12-17:
//   1,717 venture-backed companies catalogued (all have a batch or VC partner); 54 shipped installers analysed
//   (46 Windows, 8 macOS); 238 secrets in 20 apps (84 rated high); 1,168 known CVEs in 32 apps (36 critical + 547 high).
// No company, fund, key, path or method appears. The covered rows hide nothing: there is no text under them.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 10");
var DUR = 12, c = clip("EXPO2 · 10 · findings, disclosed", DUR);
inUp(lines(c, "title", ["What we found. Not where."], GX, 200, 80, PAPER, MONOB, 82, -80), 0.1);
inUp(lines(c, "sub", ["We took apart the installers venture-backed startups ship, read them, and never ran them."], GX + 2, 272, 26, SOFTC, SANS, 40), 0.22);

var stats = [
  [54, "desktop apps taken apart", "from 1,717 venture-backed startups", PAPER],
  [238, "exposed secrets", "in 20 apps · 84 rated high", GREEN],
  [1168, "known CVEs in shipped code", "in 32 apps", PAPER],
  [583, "rated critical or high", "of those CVEs", PAPER],
];
var colW = (W - 2 * GX) / 4, SY = 360;
for (var i = 0; i < 4; i++) { var x = GX + i * colW, at = 0.6 + i * 0.25, s = stats[i];
  var ln = bx(c, "stat " + (i + 1) + " line", x, SY, colW - 30, 1.5, i === 1 ? GREEN : LINE);
  var n = tx(c, "stat " + (i + 1) + " figure", "0", x, SY + 118, 88, s[3], MONOB, -80);
  var l1 = tx(c, "stat " + (i + 1) + " label", s[1], x, SY + 170, 24, PAPER, SANSM);
  var l2 = tx(c, "stat " + (i + 1) + " note", s[2], x, SY + 204, 21, MUTED, SANS);
  inUp([ln, n, l1, l2], at, 14); countUp(n, at + 0.1, 1.4, s[0], 0, ""); }

// the report the public sees: every identifying detail covered (site .cover checker, "Held back")
var RY = 690, rows = [["Company", 420], ["Where it is", 520], ["The secret", 360], ["How to repeat it", 600]], RW = W - 2 * GX;
inUp(tx(c, "report label", "What we publish", GX, RY - 24, 20, SOFTC, SANS), 2.6);
for (i = 0; i < 4; i++) { var y = RY + i * 64, at2 = 2.9 + i * 0.22;
  var L = bx(c, "row " + (i + 1) + " line", GX, y, RW, 1.5, LINE);
  var dt = tx(c, "row " + (i + 1) + " term", rows[i][0], GX, y + 41, 21, MUTED, SANS);
  var cov = checker(c, "row " + (i + 1) + " cover", GX + 360, y + 16, rows[i][1], 34, 9, MID, DARK);
  var held = tx(c, "row " + (i + 1) + " held", "Held back", GX + RW, y + 41, 21, MUTED, SANS, 0, "r");
  inUp([L, dt], at2, 10);
  // the cover wipes on from the left (clip-path inset), then "Held back" shows
  var m = cov.property("Masks").addProperty("Mask"), mp = m.property("Mask Path"), w = rows[i][1];
  (function (mp, w, a) { bake(mp, a, a + 0.6, function (t) { var u = rampC(t, a, 0.55), r = -w / 2 + w * u; var sh = new Shape(); sh.vertices = [[-w / 2, -17], [r, -17], [r, 17], [-w / 2, 17]]; sh.closed = true; return sh; }); })(mp, w, at2 + 0.3);
  span(cov, fr(at2 + 0.3)); inUp(held, at2 + 0.7, 0); }
inUp(tx(c, "fine print", "From our own review database, 17 Dec 2026. Names, keys and methods stay private.", GX + 2, 1030, 20, MUTED, SANS), 4.4);
app.endUndoGroup(); writeLn("EXPO2 10 built");
