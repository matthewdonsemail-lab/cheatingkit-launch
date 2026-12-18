// EXPO2 · 03 · context matching. The worked example from the product page / docs/models.mdx: an earlier goal,
// a later correction, a new prompt that names neither. The site's .trace (Goal / Correction / Unchanged) and a
// context pack in the site's .frame + report-row style. Message IDs are illustrative, said so on screen.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 03");
var DUR = 12.5, c = clip("EXPO2 · 03 · context matching", DUR);
featureIntro(c, { pill: "Context", title: ["The right history,", "with receipts."], solid: "links",
  body: ["Related requests, later corrections and past warnings", "arrive beside your prompt. Each one carries its", "message ID. What you typed stays as you typed it."] });

var A = 3.6;
inUp(lines(c, "title", ["“Continue” is not a task."], GX, 250, 72, PAPER, MONOB, 74, -80), A);
inUp(lines(c, "sub", ["The new prompt never names the DLL or the limit you set. CheatingKit finds both."], GX + 2, 318, 26, SOFTC, SANS, 40), A + 0.1);

// ---- left: the trace (site .trace, x S) ----
var LX = GX, LW = 790, ty = 420;
inUp(tx(c, "trace label", "What CheatingKit lines up", LX, ty, 20, SOFTC, SANS), A + 0.4);
var items = [
  ["Earlier session", "Goal", "“Inspect this game DLL and find the crash.”", PAPER],
  ["Later message", "Correction", "“Continue the crash analysis, but only cover the loader.”", GREEN],
  ["New prompt", "Unchanged", "“Continue the loader issue.”", PAPER],
];
var IH = 128, iy0 = ty + 50, found = [A + 2.4, A + 2.9], at = [found[0], found[1], A + 0.9];
var spine = bx(c, "trace spine", LX + 6, iy0 + 8, 1.5, IH * 2, LINE2); inUp(spine, A + 0.6, 0);
var itemL = [];
for (var i = 0; i < 3; i++) {
  var y = iy0 + i * IH, acc = i === 1, it = items[i];
  var s = sq(c, "trace " + (i + 1) + " square", LX, y + 3, 13, MID);
  var lab = tx(c, "trace " + (i + 1) + " label", it[0], LX + 42, y + 17, 20, SOFTC, SANS);
  var em = tx(c, "trace " + (i + 1) + " mark", it[1], LX + LW, y + 17, 20, PAPER, MONOR, 0, "r");
  var q = tx(c, "trace " + (i + 1) + " quote", it[2], LX + 42, y + 62, 27, PAPER, SANS);
  itemL.push([s, lab, em, q]);
  inUp([s, lab, em, q], at[i], 12);
  if (i === 2) { typeIn(c, q, at[i] + 0.2, 38, GREEN); }
  // found by search: the site's .is-checking scan (paper outline + a green sweep), then it settles
  if (i < 2) { var hl = bx(c, "trace " + (i + 1) + " check", LX + 30, y - 10, LW - 18, 96, null, PAPER, 1.5);
    var sweep = bx(c, "trace " + (i + 1) + " sweep", LX + 30, y - 10, 300, 96, hx("#1d4a30")); sweep.moveAfter(s);
    (function (L, a, yy) { bake(T(L, "Position"), a, a + 0.75, function (t) { return [LX + 30 + 150 + (LW - 18 - 300) * ((t - a) / 0.75), yy]; }); })(sweep, at[i], y - 10 + 48);
    span([hl, sweep], at[i], at[i] + 0.75); }
}
// the correction wins: accent square, green mark
var win = A + 3.9;
colorTo(itemL[1][0].fillP, win, GREEN, 0.2); swapText(itemL[1][2], win, "Correction", GREEN);

// ---- right: the context pack (site .frame with its .frame-now bar, report rows) ----
var RX = 1010, RW = W - GX - RX, ry = 404, pk = [];
var fr0 = bx(c, "pack frame", RX, ry, RW, 560, PANEL, LINE, 1.5);
var bar = bx(c, "pack bar", RX, ry, RW, 74, PANEL2, LINE, 1.5);
var bsq = sq(c, "pack bar square", RX + 32, ry + 31, 13, GREEN);
var btx = tx(c, "pack bar text", "Context pack · 2 sources · up to 4,500 characters", RX + 62, ry + 46, 23, PAPER, SANS);
inUp([fr0, bar, bsq, btx], A + 1.6, 14);
var rows = [
  ["claude code · session 3f9a · message 12", "“Inspect this game DLL and find the crash.”", "earlier goal", MUTED, found[0] + 0.5],
  ["codex · session 81c4 · message 7", "“Continue the crash analysis, but", "later correction · counts", GREEN, found[1] + 0.5, "only cover the loader.”"],
];
var y0 = ry + 110;
for (i = 0; i < 2; i++) { var R = rows[i], yy = y0 + i * 150;
  var L1 = bx(c, "pack row " + (i + 1) + " line", RX + 32, yy - 22, RW - 64, 1.5, LINE);
  var m = tx(c, "pack row " + (i + 1) + " id", R[0], RX + 32, yy + 12, 19, MUTED, MONOR, -20);
  var tag = tx(c, "pack row " + (i + 1) + " tag", R[2], RX + RW - 32, yy + 12, 19, R[3], MONOR, -20, "r");
  var qq = tx(c, "pack row " + (i + 1) + " quote", R[1], RX + 32, yy + 56, 25, PAPER, SANS);
  var grp = [L1, m, tag, qq]; if (R[5]) grp.push(tx(c, "pack row " + (i + 1) + " quote 2", R[5], RX + 32, yy + 92, 25, PAPER, SANS));
  inUp(grp, R[4], 12); }
// your prompt, unchanged, under the pack
var py = y0 + 300;
var pl = bx(c, "prompt line", RX + 32, py - 22, RW - 64, 1.5, LINE);
var pid = tx(c, "prompt label", "your prompt", RX + 32, py + 12, 19, MUTED, MONOR, -20);
var ptag = tx(c, "prompt tag", "unchanged", RX + RW - 32, py + 12, 19, PAPER, MONOB, -20, "r");
var pq = tx(c, "prompt quote", "“Continue the loader issue.”", RX + 32, py + 56, 25, PAPER, SANS);
inUp([pl, pid, ptag, pq], A + 3.5, 12);
var fine = tx(c, "fine print", "Illustrative, from the worked example in our docs. Session and message IDs are examples.", GX + 2, 1010, 20, MUTED, SANS);
inUp(fine, A + 4.3);
app.endUndoGroup(); writeLn("EXPO2 03 built");
