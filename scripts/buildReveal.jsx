// 8. The reveal: the riser drops into black, the CheatingKit wordmark builds, one hard hit, then the title.
// In the site's style: the wordmark is the site's own (".wordmark" / ".footer-mark": OpenTUI Mono Bold, letter-spacing -.06em,
// paper on ink), the title is the hero h1 (mono bold, -.08em), the square is the site's bullet, green is --accent.
// Each letter builds out of 1-bit glyph tiles (as the glyph shots do) and scrambles before it lands.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
var BUILD = 0.55, HIT = 1.75, TITLE = 2.45, END = 4.9, DUR = 7.2;
var WORD = "cheatingkit", WS = 236, WT = -60, ADV = WS * (0.6 + WT / 1000), WX = 960 - ADV * WORD.length / 2, WY = 540 + WS * 0.36;
var GLYPH = "\u2588\u2593\u2592\u2591#/\\<>=+*%";
function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
app.beginUndoGroup("Reveal");
var M = comp("REVEAL · master", W, H, DUR); M.bgColor = INKC; bx(M, "ink", 0, 0, W, H, INKC);
// the wordmark: one layer per letter, scrambling through glyphs until it lands, one after another
var word = [], land = [];
for (var i = 0; i < WORD.length; i++) {
  var x = WX + i * ADV, a = BUILD + i * 0.045, b = BUILD + 0.42 + i * 0.07; land.push(b);
  var L = tx(M, "wordmark " + WORD.charAt(i), WORD.charAt(i), x, WY, WS, PAPER, MONOB, WT); word.push(L);
  var st = L.property("Source Text"), td = st.value, f0 = Math.round(a * F), f1 = Math.round(b * F);
  td.text = " "; st.setValueAtTime(0, td);
  for (var f = f0, k = 0; f < f1; f += 2, k++) { td.text = GLYPH.charAt(Math.floor(rnd(i * 31 + k) * GLYPH.length)); td.fillColor = rnd(i * 7 + k) < 0.25 ? GREEN : PAPER; st.setValueAtTime(f / F, td); }
  td.text = WORD.charAt(i); td.fillColor = PAPER; st.setValueAtTime(f1 / F, td); hold(st);
  // the tile it builds from: a paper block that flickers, then drops away as the letter lands
  var tile = bx(M, "tile " + i, x + 4, WY - WS * 0.74, ADV - 8, WS * 0.86, PAPER); var o = T(tile, "Opacity"); o.setValueAtTime(0, 0);
  for (f = f0 - 4, k = 0; f < f1; f += 2, k++) o.setValueAtTime(Math.max(0, f) / F, rnd(i * 13 + k * 3) < 0.45 ? 100 : 0); o.setValueAtTime(f1 / F, 0); hold(o);
}
// a field of glyph tiles round it that scrambles and then clears on the hit
var field = [];
for (i = 0; i < 46; i++) { var gx = 120 + rnd(i * 3.1) * 1680, gy = 120 + rnd(i * 5.7) * 840; if (Math.abs(gy - 540) < 190 && Math.abs(gx - 960) < 760) continue;
  var g = tx(M, "glyph " + i, GLYPH.charAt(i % GLYPH.length), gx, gy, 34, i % 5 ? MID : GREEN, MONOR, 0); var gs = g.property("Source Text"), gd = gs.value, go = T(g, "Opacity");
  go.setValueAtTime(0, 0); for (f = Math.round((BUILD - 0.2 + rnd(i) * 0.4) * F), k = 0; f < Math.round(HIT * F); f += 3, k++) { gd.text = GLYPH.charAt(Math.floor(rnd(i * 11 + k) * GLYPH.length)); gs.setValueAtTime(f / F, gd); go.setValueAtTime(f / F, rnd(i + k * 0.7) < 0.6 ? 100 : 0); }
  hold(gs); go.setValueAtTime(HIT, 0); hold(go); field.push(g); }
// the hit: the site's green square lands after the last letter, everything jolts, the frame flashes
var dot = sq(M, "accent square", WX + ADV * WORD.length + 14, WY - 26, 26, GREEN); T(dot, "Opacity").setValueAtTime(0, 0); T(dot, "Opacity").setValueAtTime(HIT, 100); hold(T(dot, "Opacity"));
var grp = M.layers.addNull(); grp.name = "wordmark move"; T(grp, "Position").setValue([960, 540]);
for (i = 0; i < word.length; i++) word[i].parent = grp; dot.parent = grp;
jolt(grp, HIT);
// then the wordmark steps up and shrinks to make room for the title
var gp = T(grp, "Position"), gz = T(grp, "Scale");
bake(gp, TITLE - 0.05, TITLE + 0.5, function (t) { var u = bez((t - TITLE + 0.05) / 0.55); return [960, 540 - 250 * u]; });
bake(gz, TITLE - 0.05, TITLE + 0.5, function (t) { var u = bez((t - TITLE + 0.05) / 0.55); var s = 100 - 62 * u; return [s, s]; });
// TITLE: the hero h1, two lines like the site's
var t1 = tx(M, "title 1", "Stop your subscriptions", 960, 560, 112, PAPER, MONOB, -80, "c"), t2 = tx(M, "title 2", "from saying no.", 960, 680, 112, PAPER, MONOB, -80, "c");
inUp([t1, t2], TITLE + 0.15, 18, 0.12);
fadeTo([t1, t2, grp], END - 0.02, 0, 0.02); for (i = 0; i < word.length; i++) fadeTo(word[i], END - 0.02, 0, 0.02); fadeTo(dot, END - 0.02, 0, 0.02);
// TITLE: CheatingKit. Hard cut to the footer mark: the wordmark across the whole width
var big = tx(M, "footer mark", WORD, 940, 600, 280, PAPER, MONOB, -60, "c"); T(big, "Opacity").setValueAtTime(0, 0); T(big, "Opacity").setValueAtTime(END, 100); hold(T(big, "Opacity"));
T(big, "Scale").setValueAtTime(END, [100, 100]); T(big, "Scale").setValueAtTime(DUR, [104, 104]);
var bsq = sq(M, "footer square", 940 + 280 * 0.54 * WORD.length / 2 + 14, 600 - 30, 30, GREEN); T(bsq, "Opacity").setValueAtTime(0, 0); T(bsq, "Opacity").setValueAtTime(END, 100); hold(T(bsq, "Opacity"));
exposure(M, "exposure ramp", ramp([HIT, END]), true);   // the one flash we keep: the hit
app.endUndoGroup(); writeLn("reveal built: hit at " + HIT + " s, title " + TITLE + " s, CheatingKit " + END + " s, " + DUR + " s long");
