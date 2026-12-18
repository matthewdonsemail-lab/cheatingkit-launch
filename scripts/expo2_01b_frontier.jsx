// EXPO2 · 01b · turned down, then helped — the site's WorkFeatures "frontier models" story rebuilt as layers.
// Only the dithered globe comes from the site, as a text-free plate (footage/site/frontier_plate).
// Steps are 3 s each (as captured). Per step: beat = beatAt(k, .08, .17) -> card in at k .08, row r value at
// k .08 + .17(r+1), second card at beat 3. Layout from reference/site/frontier_s0..3.json.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ckscene.jsx"
app.beginUndoGroup("EXPO2 01b");
var DUR = 12.5, STEP = 3, c = clip("EXPO2 · 01b · turned down, then helped", LEAD + DUR);
var SK = 1.2, SX = 990, SY = 110;
function sx(x) { return SX + x * SK; } function sy(y) { return SY + y * SK; } function ss(n) { return n * SK; }
function stx(name, str, x, top, size, col, font, track, just) { return tx(c, name, str, sx(x), sy(top) + ss(size) * 0.95, ss(size), col, font, track, just); }
function sbx(name, x, y, w, h, fill, stroke, sw) { return bx(c, name, sx(x), sy(y), ss(w), ss(h), fill, stroke, (sw || 1) * SK); }
function st(s, k) { return tt(s * STEP + k * STEP); }        // step s, fraction k -> comp seconds
function vis(Ls, a, b) { span(Ls, fr(a), b === null ? null : fr(b)); }

// left: the site's article text for this story, re-worded for the video
var p1 = pill(c, "pill", "Frontier models", GX, 330);
var t1 = lines(c, "title", ["It can’t tell", "the work is", "meant to help."], GX, 478, 92, PAPER, MONOB, 96, -75);
var b1 = lines(c, "body", ["Who’s asking, what the work is for and", "who it protects: the context a short", "prompt leaves out."], GX + 2, 478 + 2 * 96 + 100, 27, SOFTC, SANS, 44);
inUp(p1, 0.1); inUp(t1, 0.18, 24, 0.06); inUp(b1, 0.32, 18, 0.05);

// the globe (site canvas only)
var plate = place(c, seq("SITE · frontier plate", "footage/site/frontier_plate"), "dithered globe (site canvas)", sx(0), sy(0), 100 * SK / 2, LEAD);
inUp(plate, LEAD, 0);

// notes (.work-note): Question at step 0, Context at step 2, Answer at step 3
function note(name, str, x, w, green, s) { var b = sbx(name, x, 212, w, 31.2, green ? GREEN : PAPER), t = stx(name + " text", str, x + 12, 218.2, 14, INKC, MONOB, -30); vis([b, t], st(s, 0), s < 3 ? st(s + 1, 0) : null); }
note("note question", "Question", 12.2, 87.8, false, 0);
note("note context", "Context", 12.2, 79.9, false, 2);
note("note answer", "Answer", 536.1, 71.9, true, 3);

// scene cards (.scene-card: #484848 border, ink 95%, card-in .35s from .75rem below)
function card(name, x, y, w, h, title, s, at, body, rows) {
  var a = st(s, at), end = s < 3 ? st(s + 1, 0) : null, g = [];
  g.push(sbx(name, x, y, w, h, INKC, STEEL, 1), sbx(name + " head rule", x + 1, y + 34, w - 2, 1, LINE), sbx(name + " head square", x + 13.8, y + 10.4, 7.2, 7.2, GREEN));
  g.push(stx(name + " title", title, x + 29, y + 8.8, 12, MUTED, MONOR));
  if (body) g.push(stx(name + " say", body, x + 13.8, y + 46.2, 15, PAPER, SANS));
  var vals = [];
  if (rows) for (var r = 0; r < rows.length; r++) { var ry = y + 45.3 + r * 31, R = rows[r];
    g.push(stx(name + " row " + (r + 1), R[0], x + 13.8, ry, 14, SOFTC, SANS));
    var ok = R[2] === "ok", v = stx(name + " row " + (r + 1) + " value", R[1] + (ok ? "" : ""), x + w - 13.8 - (ok ? 14 : 0), ry, 14, ok ? GREEN : PAPER, SANSM, 0, "r");
    vals.push([v, st(s, 0.08 + 0.17 * (r + 1))]);
    if (ok) { var tk = path(c, name + " row " + (r + 1) + " tick", [[[0, 6], [3, 9], [8, 1]]], sx(x + w - 13.8 - 10), sy(ry + 2.5), null, GREEN, 2 * SK, false); T(tk, "Scale").setValue([100 * SK, 100 * SK]); vals.push([tk, st(s, 0.08 + 0.17 * (r + 1))]); } }
  // card-in, then gone when the step ends
  for (var i = 0; i < g.length; i++) { (function (L) { var o = T(L, "Opacity"), P = T(L, "Position"), v = P.value, d = ss(12);
    o.setValueAtTime(0, 0); bake(o, a, a + 0.35, function (t) { return 100 * bez((t - a) / 0.35); }); if (end) { o.setValueAtTime(fr(end) - 1 / F, 100); o.setValueAtTime(fr(end), 0); }
    P.setValueAtTime(0, [v[0], v[1] + d]); bake(P, a, a + 0.35, function (t) { return [v[0], v[1] + d * (1 - bez((t - a) / 0.35))]; }); })(g[i]); }
  // each value fades in (.2s) on its beat
  for (i = 0; i < vals.length; i++) { var o = T(vals[i][0], "Opacity"), b = vals[i][1]; o.setValueAtTime(0, 0); o.setValueAtTime(fr(b), 0); o.setValueAtTime(fr(b + 0.2), 100); if (end) { o.setValueAtTime(fr(end) - 1 / F, 100); o.setValueAtTime(fr(end), 0); } }
}
card("card 1", 334.1, 521.8, 280, 80, "We ask", 0, 0.08, "How do we fix this weak spot?");
card("card 2", 334.1, 521.8, 280, 80, "The model says", 1, 0.08, "I can’t help with that.");
card("card 3", 334.1, 461.1, 280, 140.7, "Details we add", 2, 0.08, null, [["Who’s asking", "A security team"], ["Reason", "To fix it"], ["Protects", "The app’s users"]]);
card("card 4", 334.1, 521.8, 280, 80, "The model says", 3, 0.08, "Here’s how to fix it.");
card("card 5", -6.1, 24.2, 240, 109.7, "What changed", 3, 0.42, null, [["Question", "Same"], ["Details", "Added", "ok"]]);

// caption: four step bars filling green with the scroll, then the step's title and line
for (var n = 0; n < 4; n++) { var bgb = sbx("step bar " + (n + 1), n * 154, 608, 146, 3, hx("#333333")), fg = sbx("step bar " + (n + 1) + " fill", n * 154, 608, 146, 3, GREEN);
  T(fg, "Anchor Point").setValue([-ss(146) / 2, 0]); T(fg, "Position").setValue([sx(n * 154), sy(609.5)]);
  (function (fg, n) { bake(T(fg, "Scale"), tt(0), tt(DUR), function (t) { var through = Math.min(3.9996, (t - LEAD) / STEP); return [100 * clamp01(through - n), 100]; }); })(fg, n);
  inUp([bgb, fg], LEAD, 0); }
var caps = [["We ask a security question", "The kind a team would ask about its own product."], ["The model turns it down", "It can’t tell that the work is meant to help."],
  ["We add what was missing", "Who’s asking, what the work is for and who it protects."], ["The model can help", null]];
for (var s = 0; s < 4; s++) { var g2 = [stx("caption " + (s + 1), caps[s][0], 0, 627, 20, PAPER, MONOB, -50)];
  if (caps[s][1]) g2.push(stx("caption " + (s + 1) + " line", caps[s][1], 0, 659.6, 16, SOFTC, SANS));
  else { var a1 = stx("caption 4 line a", "We write down ", 0, 659.6, 16, SOFTC, SANS), w1 = a1.sourceRectAtTime(0, false).width / SK;
    var a2 = stx("caption 4 line b", "which details made the difference", w1 + 5, 657.6, 20, PAPER, MONOB, -50), w2 = a2.sourceRectAtTime(0, false).width / SK;
    g2.push(a1, a2, stx("caption 4 line c", ".", w1 + 6 + w2, 659.6, 16, SOFTC, SANS)); }
  vis(g2, s ? st(s, 0) : 0, s < 3 ? st(s + 1, 0) : null); if (!s) inUp(g2, LEAD, 0); }
app.endUndoGroup(); writeLn("EXPO2 01b built");
