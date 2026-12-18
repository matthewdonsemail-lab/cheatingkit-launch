// EXPO2 · 08 · who you'll be working with. team.js `founders` (verbatim) with the site's dithered placeholder
// portraits (captured from the page), then team.js `partners.points` as the "who we work with" row.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 08");
var DUR = 9, c = clip("EXPO2 · 08 · founders", DUR);
inUp(lines(c, "title", ["Who you’ll be working with."], GX, 200, 80, PAPER, MONOB, 82, -80), 0.1);
inUp(lines(c, "sub", ["Two open-source developers. You work with us directly, not a sales team."], GX + 2, 272, 26, SOFTC, SANS, 40), 0.22);
var people = [
  ["Matthew Don", ["Builds go-to-market tools in the open and", "ships them free — across social, content,", "websites and engineering."], ["Open source", "Security research", "Builds in public"], "SITE · portrait matt", "footage/site/portrait_0.png"],
  ["Mandeep Singh", ["Full-stack developer shipping AI products:", "browser IDEs, SaaS platforms and real-time", "web apps."], ["Open source", "Reverse engineering", "Infrastructure"], "SITE · portrait mandeep", "footage/site/portrait_1.png"],
];
var CW = (W - 2 * GX - 36) / 2, CY0 = 340, CH = 330;
for (var i = 0; i < 2; i++) {
  var P = people[i], x = GX + i * (CW + 36), at = 0.55 + i * 0.2, g = [];
  g.push(bx(c, P[0] + " card", x, CY0, CW, CH, PANEL, LINE, 1.5));
  var img = still(P[3], P[4]), ph = place(c, img, P[0] + " portrait", x + 36, CY0 + 36, 100 * 200 / img.width);
  var phb = bx(c, P[0] + " portrait frame", x + 36, CY0 + 36, 200, 200 * img.height / img.width, null, LINE, 1.5);
  // the dots arrive in four steps, like the site's steps(4) marks
  var m = ph.property("Masks").addProperty("Mask"), mp = m.property("Mask Path"), iw = img.width, ih = img.height;
  for (var k = 0; k <= 4; k++) { var sh = new Shape(), hh = ih * k / 4; sh.vertices = [[0, 0], [iw, 0], [iw, hh], [0, hh]]; sh.closed = true; mp.setValueAtTime(fr(at + 0.2 + k * 0.09), sh); } hold(mp);
  var bx0 = x + 266;
  g.push(tx(c, P[0] + " name", P[0], bx0, CY0 + 80, 36, PAPER, MONOB, -40));
  g.push(tx(c, P[0] + " role", "Open-source software developer", bx0, CY0 + 118, 23, GREEN, MONOR, -20));
  g = g.concat(lines(c, P[0] + " bio", P[1], bx0, CY0 + 168, 23, SOFTC, SANS, 34));
  var tx0 = bx0;
  for (var t = 0; t < 3; t++) { var s = P[2][t], w = monoW(s.length, 15, 0) + 24; g.push(bx(c, P[0] + " tag " + t, tx0, CY0 + 262, w, 36, null, LINE2, 1.5)); g.push(tx(c, P[0] + " tag " + t + " text", s, tx0 + 12, CY0 + 286, 15, GREYC, MONOR)); tx0 += w + 8; }
  inUp(g.concat([phb]), at, 14); span(ph, fr(at + 0.2));
}
// who we work with (team.js partners.points), the globe section's 3 columns with dashed dividers
var RY = CY0 + CH + 70;
inUp(tx(c, "partners label", "We’re looking for teams to work with.", GX, RY, 30, PAPER, MONOB, -50), 3.2);
var pts = [["You’re building software", "An app, a service or a desktop product,", "whether it’s live or about to launch."], ["You’re venture-backed", "You’re growing quickly, and security", "needs to keep up."], ["You want issues fixed", "Your engineers work with us until", "each one is closed."]];
var colW = (W - 2 * GX) / 3;
for (i = 0; i < 3; i++) { var x0 = GX + i * colW, g2 = [];
  if (i) g2.push(bx(c, "divider " + i, x0, RY + 34, 2, 150, null, STEEL, 2, 8));
  g2.push(tx(c, "point " + (i + 1), pts[i][0], x0 + (i ? 36 : 0), RY + 84, 27, i === 1 ? GREEN : PAPER, MONOB, -50));
  g2 = g2.concat(lines(c, "point " + (i + 1) + " text", [pts[i][1], pts[i][2]], x0 + (i ? 36 : 0), RY + 126, 22, SOFTC, SANS, 33));
  inUp(g2, 3.5 + i * 0.15, 12); }
app.endUndoGroup(); writeLn("EXPO2 08 built");
