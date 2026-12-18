// Cutaway 3: Log on ourselves. Matt types a Log search in the terminal and it pulls up the DMs we just saw.
// The output is Log's real output for this search (bun bin/log.ts search "claude usage so high", 18 Dec 2026), cut to two hits.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
app.beginUndoGroup("Log search");
var CMD = 'log search "claude usage so high"', TYPE0 = 0.9, CPS = 22, ENTER = TYPE0 + CMD.length / CPS + 0.25, THINK = 0.75, DUR = ENTER + THINK + 4.6;
var DIM = [0.55, 0.56, 0.6], BODY = [0.86, 0.87, 0.9], GRN = [0.36, 0.86, 0.5], ORG = [0.851, 0.467, 0.341];
var OUT = [
  ['log search "claude usage so high": 3 hits in 4634.6 ms (keyword + meaning)', WHITE],
  ["  1. discord group (deepman) \u00b7 sourcedandsold\u2026 \u00b7 2026-10-15 15:51 \u00b7 keyword #1, meaning #1", DIM],
  ["     @deepman: That\u2019s what matter a", BODY],
  ["     @sourcedandsold\u2026: It could be better im just making another video", BODY],
  ["     @deepman: why is my claude usage so high", GRN],
  ["  2. discord group (deepman) \u00b7 sourcedandsold\u2026 \u00b7 2026-10-15 15:53 \u00b7 keyword #2, meaning #5", DIM],
  ["     @deepman: why is my claude usage so high", GRN],
  ["     @sourcedandsold\u2026: no one is using ur buzz", BODY],
  ["     @sourcedandsold\u2026: i dont message ur buzz", BODY],
  ["  3. discord group (deepman) \u00b7 sourcedandsold\u2026 \u00b7 2026-11-22 21:22 \u00b7 keyword #4, meaning #10", DIM],
  ["     @sourcedandsold\u2026: you asked me why is the claude out of usage", BODY]];
K = 2; DX = DY = 0; var D = comp("mac · log search", 3840, 2160, DUR + 0.2);
deskBase(D, "Fri 18 Dec  11:02 AM", ["Terminal", "Shell", "Edit", "View", "Window", "Help"]);
// the Terminal window
var WX = 960, WY = 500, WW = 1480, WH = 820, L0 = WX - WW / 2 + 30, T0 = WY - WH / 2;
shadow(D, "terminal", WX, WY, WW, WH); rect(D, "terminal", WX, WY, WW, WH, [0.075, 0.075, 0.085], [0.3, 0.3, 0.33], 14, 1);
rect(D, "terminal bar", WX, T0 + 20, WW - 2, 38, [0.16, 0.16, 0.18]); for (var i = 0; i < 3; i++) dot(D, "terminal light " + i, WX - WW / 2 + 24 + i * 21, T0 + 20, 13, TL[i]);
text(D, "terminal title", "log-cli \u2014 zsh \u2014 148\u00d742", WX, T0 + 26, 15, DIM, FONTB, "c");
var LH = 34, Y0 = T0 + 84, SZ = 19;
text(D, "prompt 0", "matt@mac log-cli %", L0, Y0, SZ, GRN, MONO);
var cmd = text(D, "command", CMD, L0 + 232, Y0, SZ, WHITE, MONO); typeOn(cmd, TYPE0, CPS);
var cur = rect(D, "caret", 0, Y0 - 7, 11, 22, WHITE); var cp = T(cur, "Position");
for (var k = 0; k <= CMD.length; k++) cp.setValueAtTime(k ? TYPE0 + k / CPS : 0, P2(L0 + 238 + k * SZ * 0.6, Y0 - 7)); hold(cp); T(cur, "Opacity").expression = "time<" + ENTER.toFixed(3) + "?(Math.floor(time*2.2)%2?0:100):0";
// the wait, then the hits stream in a line at a time
var sp = text(D, "spinner", "searching keyword + meaning \u2026", L0, Y0 + LH * 1.4, SZ, ORG, MONO); span(sp, ENTER, ENTER + THINK);
var lines = [], at = [];
for (i = 0; i < OUT.length; i++) { var y = Y0 + LH * (1.4 + i + (i > 0 ? 0.4 : 0) + (i > 4 ? 0.3 : 0) + (i > 8 ? 0.3 : 0)); var t = ENTER + THINK + (i ? 0.25 + i * 0.16 : 0);
  var L = text(D, "out " + i, OUT[i][0], L0, y, SZ, OUT[i][1], MONO); span(L, t); lines.push(y); at.push(t); }
// the cut: wide on the terminal, macro sliding along the command as it types, then macro on each hit as it comes in
var M = comp("LOG SEARCH · master", 1920, 1080, DUR); M.bgColor = [0, 0, 0];
var S = M.layers.add(D); S.name = "desktop";
var r0 = ENTER + THINK, SH = [[0, TYPE0, [960, 500, 1800], [800, 380, 1500]], [TYPE0, ENTER, [L0 + 260, Y0, 520], [L0 + 520, Y0, 480]],
  [r0, at[4], [L0 + 420, lines[0], 900], [L0 + 360, lines[3], 780]], [at[4], at[6] - 0.02, [L0 + 300, lines[4], 520], [L0 + 340, lines[4], 470]],
  [at[6] - 0.02, at[9], [L0 + 330, lines[7], 600], [L0 + 300, lines[8], 540]], [at[9], DUR, [960, 500, 1500], [920, 480, 1380]]];
film(S, SH); var cuts = []; for (i = 1; i < SH.length; i++) cuts.push(SH[i][0]); exposure(M, "exposure ramp", ramp(cuts));
var vg = rect(M, "soft edges", 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); T(vg, "Opacity").setValue(50); vg.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(190);
app.endUndoGroup(); writeLn("log search built: " + DUR.toFixed(2) + " s, enter at " + ENTER.toFixed(2));
