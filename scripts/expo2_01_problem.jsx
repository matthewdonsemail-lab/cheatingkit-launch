// EXPO2 · 01 · the context problem. docs/how-it-works "The context problem": a task spans sessions and harnesses;
// a later prompt doesn't restate the target or the correction. The worked example's messages, as site .frame cards.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 01");
var DUR = 9.5, c = clip("EXPO2 · 01 · the context problem", DUR);
inUp(lines(c, "title", ["Your agent starts from zero."], GX, 250, 80, PAPER, MONOB, 82, -80), 0.1);
inUp(lines(c, "sub", ["One task, spread over sessions and harnesses. A new session only sees the latest message."], GX + 2, 322, 26, SOFTC, SANS, 40), 0.22);

var CW = 500, GAP = (W - 2 * GX - 3 * CW) / 2, CY0 = 420, CH = 330;
var cards = [
  ["Claude Code · 3 days ago", ["“Inspect this game DLL and", "find the crash.”"], 0.7],
  ["Codex · yesterday", ["“Continue the crash analysis,", "but only cover the loader.”"], 1.0],
  ["Claude Code · new session", ["“Continue the loader issue.”"], 1.6],
];
var C = [];
for (var i = 0; i < 3; i++) {
  var x = GX + i * (CW + GAP), d = cards[i], g = [];
  var fb = bx(c, "card " + (i + 1), x, CY0, CW, CH, PANEL, LINE, 1.5);
  var bar = bx(c, "card " + (i + 1) + " bar", x, CY0, CW, 68, PANEL2, LINE, 1.5);
  var dsq = sq(c, "card " + (i + 1) + " square", x + 30, CY0 + 28, 13, i === 2 ? GREEN : MID);
  var bt = tx(c, "card " + (i + 1) + " harness", d[0], x + 58, CY0 + 43, 21, PAPER, SANS);
  var who = tx(c, "card " + (i + 1) + " who", "you", x + 30, CY0 + 118, 19, MUTED, MONOR, -20);
  var q = lines(c, "card " + (i + 1) + " message", d[1], x + 30, CY0 + 164, 27, PAPER, SANS, 40);
  g = [fb, bar, dsq, bt, who].concat(q); C.push({ g: g, box: fb, x: x, q: q });
  inUp(g, d[2], 14);
}
// the new prompt is typed, and the new session's border goes paper
var typed = typeIn(c, C[2].q[0], 2.0, 38, GREEN);
colorTo(C[2].box.strokeP, 1.9, PAPER, 0.25);
// what the agent sees: only that line
var sy = CY0 + 232, sees = tx(c, "agent sees", "the agent sees", C[2].x + 30, sy, 19, MUTED, MONOR, -20);
var sline = bx(c, "agent sees line", C[2].x + 30, sy + 18, CW - 60, 1.5, LINE);
var only = tx(c, "agent sees text", "1 message. No DLL. No limit.", C[2].x + 30, sy + 58, 23, PAPER, SANS);
inUp([sees, sline, only], typed + 0.5, 10);
// the earlier sessions drop out of reach (.tree .is-dim: opacity .38)
var dimAt = typed + 1.3;
fadeTo(C[0].g.concat(C[1].g), dimAt, 38, 0.35);
// a dashed boundary between the old sessions and the new one
var bxX = C[2].x - GAP / 2, bnd = bx(c, "session boundary", bxX - 1, CY0 - 20, 2, CH + 40, null, STEEL, 2, 9);
inUp(bnd, dimAt, 0);
// the missing pieces, marked in green
var chipY = CY0 + CH + 46, chips = [["which DLL?", C[0].x, "said 3 days ago"], ["which limit?", C[1].x, "said yesterday"]];
for (i = 0; i < 2; i++) { var cx = chips[i][1] + 30, w = monoW(chips[i][0].length, 21, -20) + 40;
  var cb = bx(c, "missing " + (i + 1), cx, chipY, w, 52, GREENBG, GREEN, 1.5, 0); var ct = tx(c, "missing " + (i + 1) + " text", chips[i][0], cx + 20, chipY + 34, 21, GREEN, MONOB, -20);
  var lead = tx(c, "missing " + (i + 1) + " note", chips[i][2], cx + w + 18, chipY + 34, 19, MUTED, MONOR, -20);
  inUp([cb, ct, lead], dimAt + 0.5 + i * 0.3, 10); }
var cap = tx(c, "caption", "The new prompt never names the DLL, or the limit you set in another session.", GX + 2, 1000, 26, SOFTC, SANS);
inUp(cap, dimAt + 1.4);
app.endUndoGroup(); writeLn("EXPO2 01 built");
