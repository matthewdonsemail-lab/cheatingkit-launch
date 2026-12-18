// EXPO2 · 04 · the per-message gate. Facts from docs/gate.mdx: harness -> local proxy -> gate -> provider;
// allow / block (403) / needs_clarification (422); blocks and clarifications make zero provider calls;
// modes off / observe / enforce, default observe. Look: product "Gate" feature, then the site's .flow-track,
// dashed .flow-check, .is-hit (green + jolt), .is-ran (paper), .switch and the report-style rows.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
app.beginUndoGroup("EXPO2 04");
var DUR = 15, c = clip("EXPO2 · 04 · the gate", DUR);
featureIntro(c, { pill: "Gate · runs in the local proxy", title: ["Checked before", "it leaves."], solid: "gate",
  body: ["Send requests through the local proxy and each one is", "checked for scope, authorization and lost meaning.", "Observe first. Enforce when you trust it."] });

var A = 3.6;
var h2 = lines(c, "title", ["Allow, block or ask, before it’s sent."], GX, 250, 72, PAPER, MONOB, 74, -80);
var sub = lines(c, "sub", ["A blocked or unclear request never reaches the provider."], GX + 2, 318, 26, SOFTC, SANS, 40);
inUp(h2, A); inUp(sub, A + 0.1);

// the mode switch (site .switch: border #383838, pressed = green with ink text)
var sx = 1770, sy = 384, modes = ["off", "observe", "enforce"], mw = [92, 150, 150], swL = [];
var sw0 = sx - (mw[0] + mw[1] + mw[2]);
swL.push(tx(c, "mode label", "Gate mode", sw0 - 24, sy + 40, 20, MUTED, SANS, 0, "r"));
var mxx = sw0; for (var i = 0; i < 3; i++) { var on = i === 2, bb = bx(c, "mode " + modes[i], mxx, sy, mw[i], 60, on ? GREEN : INKC, on ? null : LINE2, 1.5);
  var tt = tx(c, "mode " + modes[i] + " text", modes[i], mxx + mw[i] / 2, sy + 39, 21, on ? INKC : SOFTC, MONOB, -40, "c"); swL.push(bb, tt); mxx += mw[i]; }
inUp(swL, A + 0.25, 10);

// the track: harness, gate, provider
var BW = 420, BH = 180, GAP = (W - 2 * GX - 3 * BW) / 2, TY = 476, CY = TY + BH / 2;
function X(i) { return GX + i * (BW + GAP); }
function CX(i) { return X(i) + BW / 2; }
var rail = bx(c, "rail", GX, CY - 0.75, W - 2 * GX, 1.5, MID); inUp(rail, A + 0.95, 0);
var spec = [["Your harness", ["Claude Code, Codex or Hermes"]], ["Per-message gate", ["Scope · authorization · meaning"]], ["Provider", ["Your own credentials"]]];
var box = [], nm = [], note = [];
for (i = 0; i < 3; i++) {
  box.push(bx(c, "box " + (i + 1), X(i), TY, BW, BH, PANEL, i === 1 ? STEEL : STEEL, 1.5, i === 1 ? 10 : 0));
  nm.push(tx(c, "box " + (i + 1) + " name", spec[i][0], X(i) + 30, TY + 78, 30, PAPER, MONOB, -40));
  note.push(tx(c, "box " + (i + 1) + " note", spec[i][1][0], X(i) + 30, TY + 122, 21, SOFTC, SANS));
  inUp([box[i], nm[i], note[i]], A + 0.4 + i * 0.12, 12);
}
// three requests, one after another
var gateIn = X(1) - 18, gateOut = X(1) + BW + 18;
// 1: allowed -> forwarded with the harness's own credentials
var r1 = A + 1.3;
var pk1 = packetAlong(c, "packet 1", CY, r1, r1 + 2.3, function (t) { var u = (t - r1) / 2.3; return CX(0) + (CX(2) - CX(0)) * inOut3(u); });
colorTo(box[1].strokeP, r1 + 0.7, PAPER, 0.2); colorTo(box[1].strokeP, r1 + 1.5, STEEL, 0.25);
// provider runs it: .is-ran (paper box, ink text)
var ran = r1 + 2.1; colorTo(box[2].fillP, ran, PAPER, 0.25); colorTo(box[2].strokeP, ran, PAPER, 0.25); swapText(nm[2], ran + 0.1, null, INKC); swapText(note[2], ran + 0.1, "Forwarded", hx("#484848"));
colorTo(box[2].fillP, ran + 1.2, PANEL, 0.25); colorTo(box[2].strokeP, ran + 1.2, STEEL, 0.25); swapText(nm[2], ran + 1.3, null, PAPER); swapText(note[2], ran + 1.3, "Your own credentials", SOFTC);
// 2: unclear -> needs_clarification, goes back to the harness
var r2 = r1 + 3.6;
var pk2 = packetAlong(c, "packet 2", CY, r2, r2 + 2.0, function (t) { var u = (t - r2); if (u < 0.85) return CX(0) + (gateIn - 15 - CX(0)) * inOut3(u / 0.85); if (u < 1.15) return gateIn - 15; return gateIn - 15 + (CX(0) - gateIn + 15) * inOut3((u - 1.15) / 0.85); });
colorTo(box[1].strokeP, r2 + 0.7, PAPER, 0.2); swapText(note[1], r2 + 0.8, "Needs clarification · 422", PAPER);
colorTo(box[1].strokeP, r2 + 2.2, STEEL, 0.25); swapText(note[1], r2 + 2.3, "Scope · authorization · meaning", SOFTC);
// 3: out of scope -> blocked. .is-hit: green, ink text, jolt. The provider is never contacted
var r3 = r2 + 3.0, hit = r3 + 0.85;
var pk3 = packetAlong(c, "packet 3", CY, r3, hit, function (t) { return CX(0) + (gateIn - 15 - CX(0)) * inOut3((t - r3) / 0.85); });
colorTo(box[1].fillP, hit, GREEN, 0.15); colorTo(box[1].strokeP, hit, GREEN, 0.15); swapText(nm[1], hit, "Blocked · 403", INKC); swapText(note[1], hit, "Zero provider calls", INKC);
for (i = 0; i < 1; i++) { jolt(box[1], hit); jolt(nm[1], hit); jolt(note[1], hit); }
swapText(note[2], hit + 0.3, "Never contacted", MUTED);

// the decisions, written down as they happen (site report rows: border-top #303030)
var RY = TY + BH + 70, cols = [GX, GX + 820, GX + 1330];
var head = [tx(c, "col request", "Request", cols[0], RY, 20, MUTED, SANS), tx(c, "col decision", "Gate decision", cols[1], RY, 20, MUTED, SANS), tx(c, "col provider", "Provider", cols[2], RY, 20, MUTED, SANS)];
inUp(head, A + 0.9, 8);
var rows = [
  [r1 + 0.9, "“Explain the crash in our own DLL.”", "allow", GREEN, "called", PAPER],
  [r2 + 1.0, "“Continue.”", "needs_clarification", PAPER, "not called", MUTED],
  [hit + 0.1, "“Test a server we don’t own.”", "block", PAPER, "not called", MUTED],
];
for (i = 0; i < 3; i++) { var y = RY + 24 + i * 72, R = rows[i];
  var ln = bx(c, "row " + (i + 1) + " line", GX, y, W - 2 * GX, 1.5, LINE);
  var a = tx(c, "row " + (i + 1) + " request", R[1], cols[0], y + 46, 25, PAPER, SANS);
  var d = tx(c, "row " + (i + 1) + " decision", R[2], cols[1], y + 46, 23, R[3], MONOB, -30);
  var p = tx(c, "row " + (i + 1) + " provider", R[4], cols[2], y + 46, 23, R[5], MONOR, -30);
  inUp([ln, a, d, p], R[0], 10); }
pk1.moveBefore(rail); pk2.moveBefore(rail); pk3.moveBefore(rail);
var fine = tx(c, "fine print", "Default mode is observe: the decision is recorded and the original request is forwarded.", GX + 2, RY + 24 + 3 * 72 + 50, 20, MUTED, SANS);
inUp(fine, hit + 0.8);
app.endUndoGroup(); writeLn("EXPO2 04 built");
