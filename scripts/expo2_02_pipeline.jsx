// EXPO2 · 02 · the context pipeline. Copy and steps from docs/how-it-works + context-pipeline; layout from the
// product page's feature block (pill, display title, dithered "stack" object), then the site's .flow-track with
// its .packet and .frame-now caption, as on the home page's Engagement visual.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 02");
var DUR = 13, c = clip("EXPO2 · 02 · context pipeline", DUR);

// ---- 0 to 3.3 s: the product page's "Recall" feature, as it appears there ----
var p = pill(c, "pill", "Recall", GX, 300);
var t1 = lines(c, "feature title", ["Every session,", "searched."], GX, 452, 96, PAPER, MONOB, 100, -75);
var b1 = lines(c, "feature body", ["Your agent starts from zero. Your history doesn’t.", "ck imports new messages before each prompt, then", "searches all three harnesses by meaning and by keyword."], GX + 2, 662, 27, SOFTC, SANS, 44);
var solid = place(c, seq("SITE · solid stack", "footage/site/solid_stack"), "dithered stack (site Solid)", 1080, 160, 70);
inUp(p, 0.1); inUp(t1, 0.18, 24, 0.06); inUp(b1, 0.32, 18, 0.05); inUp(solid, 0.1, 0);
// leave like .work-texts .is-past: fade and rise 1.5rem
var intro = p.concat(t1, b1);
for (var i = 0; i < intro.length; i++) { var P = T(intro[i], "Position"), v = P.valueAtTime(3.3, false); bake(P, 3.3, 3.75, function (t) { return [v[0], v[1] - 36 * bez((t - 3.3) / 0.45)]; }); }
fadeTo(intro, 3.3, 0, 0.3); fadeTo(solid, 3.2, 0, 0.4);

// ---- 3.6 s on: the pipeline ----
var A = 3.6;
var h2 = lines(c, "title", ["From your history to the next prompt."], GX, 250, 72, PAPER, MONOB, 74, -80);
var sub = lines(c, "sub", ["Five steps, all on your machine, each time you send a prompt."], GX + 2, 318, 26, SOFTC, SANS, 40);
inUp(h2, A); inUp(sub, A + 0.1);

var steps = [
  ["01", "Capture", ["Claude Code, Codex", "and Hermes sessions"]],
  ["02", "Normalize", ["One SQLite file,", "source IDs kept"]],
  ["03", "Index", ["4-message windows,", "MiniLM + FTS5"]],
  ["04", "Retrieve", ["Similar requests and", "later corrections"]],
  ["05", "Supply", ["Cited, bounded,", "beside your prompt"]],
];
var now = [
  "New messages from Claude Code, Codex and Hermes are read before each prompt.",
  "They go into one local SQLite file, with every session and message ID kept.",
  "Four-message windows get MiniLM vectors. SQLite FTS5 adds exact keywords.",
  "Related requests are found, with the later corrections that changed them.",
  "Up to 4,500 characters arrive beside your prompt. What you typed stays as typed.",
];
var BW = 288, BH = 200, GAP = (W - 2 * GX - 5 * BW) / 4, TY = 470, CY = TY + BH / 2;
function bxX(i) { return GX + i * (BW + GAP); }
// the grey line behind the boxes, then the green wire that follows the packet
var rail = bx(c, "rail", GX, CY - 0.75, W - 2 * GX, 1.5, MID); inUp(rail, A + 1.0, 0);
var x0 = bxX(0) + BW / 2, x4 = bxX(4) + BW / 2;
var wire = bx(c, "wire", x0, CY - 1.5, x4 - x0, 3, GREEN); T(wire, "Anchor Point").setValue([-(x4 - x0) / 2, 0]); T(wire, "Position").setValue([x0, CY]);
var arrive = [], PK = A + 1.0; for (i = 0; i < 5; i++) arrive.push(PK + i * 1.6);
function packetX(t) { if (t <= arrive[0]) return x0; for (var k = 0; k < 4; k++) { var go = arrive[k] + 0.95, land = arrive[k + 1]; if (t < go) return bxX(k) + BW / 2; if (t < land) { var u = (t - go) / (land - go); u = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; return bxX(k) + BW / 2 + (BW + GAP) * u; } } return x4; }
bake(T(wire, "Scale"), PK, arrive[4], function (t) { return [100 * (packetX(t) - x0) / (x4 - x0), 100]; }); T(wire, "Scale").setValueAtTime(0, [0, 100]);
span(wire, PK);
var boxes = [], nums = [], names = [];
for (i = 0; i < 5; i++) {
  var x = bxX(i), b = bx(c, "step " + (i + 1), x, TY, BW, BH, PANEL, STEEL, 1.5);
  var n = tx(c, "step " + (i + 1) + " number", steps[i][0], x + 26, TY + 46, 20, MUTED, MONOR, -20);
  var nm = tx(c, "step " + (i + 1) + " name", steps[i][1], x + 26, TY + 98, 30, PAPER, MONOB, -40);
  var sm = lines(c, "step " + (i + 1) + " note", steps[i][2], x + 26, TY + 140, 20, SOFTC, SANS, 28);
  boxes.push(b); nums.push(n); names.push(nm);
  inUp([b, n, nm].concat(sm), A + 0.35 + i * 0.12, 12);
  // the packet passes: border goes paper, then the step is marked done
  colorTo(b.strokeP, arrive[i] - 0.25, PAPER, 0.2);
  if (i < 4) { colorTo(b.strokeP, arrive[i] + 1.05, STEEL, 0.25); swapText(n, arrive[i] + 0.5, steps[i][0] + "  done", GREEN); }
  else { colorTo(b.strokeP, arrive[i] + 0.2, GREEN, 0.25); colorTo(b.fillP, arrive[i] + 0.2, GREENBG, 0.25); swapText(n, arrive[i] + 0.5, "05  sent", GREEN); }
}
// the packet: the site's 1.3rem checker with a paper outline
var pk = checker(c, "packet", -15, -15, 30, 30, 9, PAPER, INKC, PAPER); T(pk, "Anchor Point").setValue([0, 0]);
bake(T(pk, "Position"), PK, arrive[4] + 0.1, function (t) { return [packetX(t), CY]; });
T(pk, "Position").setValueAtTime(0, [x0, CY]);
span(pk, PK, arrive[4] + 0.5);
pk.moveBefore(wire);


// ---- the .frame-now caption under the track ----
var fy = TY + BH + 90, fb = bx(c, "caption bar", GX, fy, W - 2 * GX, 84, PANEL2, LINE, 1.5); inUp(fb, A + 0.9, 0);
for (i = 0; i < 5; i++) {
  var dot = sq(c, "caption " + (i + 1) + " square", GX + 48, fy + 34, 14, GREEN);
  var ln = tx(c, "caption " + (i + 1), now[i], GX + 80, fy + 51, 26, PAPER, SANS);
  var on = arrive[i] - 0.1, off = i < 4 ? arrive[i + 1] - 0.1 : DUR + 1;
  // .frame-now p: opacity .3s, translateY(.4rem) .4s
  var grp = [dot, ln];
  for (var g = 0; g < 2; g++) { var L = grp[g], o = T(L, "Opacity"), P2v = T(L, "Position"), v0 = P2v.value;
    o.setValueAtTime(0, 0); bake(o, on, on + 0.3, function (t) { return 100 * cssEase((t - on) / 0.3); });
    P2v.setValueAtTime(0, [v0[0], v0[1] + 9]); bake(P2v, on, on + 0.4, function (t) { return [v0[0], v0[1] + 9 * (1 - bez((t - on) / 0.4))]; });
    if (i < 4) { o.setValueAtTime(fr(off), 100); o.setValueAtTime(fr(off + 0.3), 0); } }
}
var fine = tx(c, "fine print", "Built from your own local sessions. Nothing is indexed off your machine.", GX + 2, fy + 160, 20, MUTED, SANS); inUp(fine, arrive[4] + 0.4);
app.endUndoGroup(); writeLn("EXPO2 02 built");
