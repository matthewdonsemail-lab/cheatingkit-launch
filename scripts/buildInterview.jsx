// 4. The interview, from the takes recorded on 18 Dec (takes.jsx): the Zoom call full screen, gallery view, and the
// camera cuts to whoever is talking (the interviewer bottom centre). Picks up from DESKTOP · master, where the
// interviewer joins. Pauses are left in on purpose: the last question has no music and the silences are the joke.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/takes.jsx"
var SEQ = [["I", "intQ1", 0.3], ["D", "mdA1", 0.2], ["I", "intQ2", 0.3], ["M", "mA2", 0.2], ["I", "intQ3", 0.3], ["D", "mdA3", 0.2], ["I", "intQ4", 0.3], ["M", "mA4", 0.15], ["D", "mdA4", 0.9],
  ["I", "intQ5", 1.1], ["D", "mdA5", 0.2], ["D", "mdShut", 0.5], ["D", "mdTrans", 1.0], ["I", "intBye", 1.2]];   // [who, line, pause after]
var t = 0.6, AT = []; for (var i = 0; i < SEQ.length; i++) { AT.push(t); t += tkLen(SEQ[i][1]) + SEQ[i][2]; } var DUR = t;
app.beginUndoGroup("Interview");
// each camera: listening from the same session, the line on top at its time
function lines(w) { var o = []; for (var i = 0; i < SEQ.length; i++) if (SEQ[i][0] === w) o.push([AT[i], SEQ[i][1]]); return o; }
var CM = tkCam("Matt · interview", 1280, 720, DUR, FIT_M, [tm("14_31_57"), 16, 36], lines("M")),
    CD = tkCam("Mandeep · interview", 1280, 720, DUR, FIT_D, [td("17_23_35_12"), 4, 40], lines("D")),
    CI = tkCam("Interviewer · interview", 1280, 720, DUR, FIT_M, [tm("14_35_06"), 56, 70], lines("I"));
// Zoom, gallery view, full screen on Matt's Mac (desktop px, K = 2)
K = 2; DX = DY = 0; var Z = comp("zoom · interview", 3840, 2160, DUR); Z.bgColor = [0.1, 0.1, 0.11];
rect(Z, "zoom", 960, 540, 1920, 1080, [0.1, 0.1, 0.11]); rect(Z, "zoom top", 960, 22, 1920, 44, [0.14, 0.14, 0.15]); text(Z, "zoom title", "Zoom Meeting", 960, 29, 18, WHITE, FONTB, "c");
for (i = 0; i < 3; i++) dot(Z, "light " + i, 24 + i * 21, 22, 13, [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]][i]);
rect(Z, "zoom bar", 960, 1052, 1920, 56, [0.14, 0.14, 0.15]); var bt = ["Mute", "Stop Video", "Participants", "Chat", "Share Screen", "Record", "Reactions"]; for (i = 0; i < bt.length; i++) text(Z, "bar " + bt[i], bt[i], 420 + i * 170, 1060, 16, [0.85, 0.85, 0.87], FONT, "c");
rect(Z, "zoom end", 1820, 1052, 92, 36, [1, 0.27, 0.23], null, 8); text(Z, "zoom end text", "End", 1820, 1059, 17, WHITE, FONTB, "c");
var TW = 840, TH = 472, TILE = { M: [500, 300], D: [1420, 300], I: [960, 790] }, NAME = { M: "Matt", D: "Mandeep", I: "Interviewer" }, SRC = { M: CM, D: CD, I: CI };
for (var k in TILE) { var p = TILE[k]; rect(Z, "tile back " + k, p[0], p[1], TW, TH, [0.05, 0.05, 0.06], null, 10); masked(Z, SRC[k], "tile " + NAME[k], p[0], p[1], TW, TH, 10);
  var nw = NAME[k].length * 10 + 24; rect(Z, "name back " + k, p[0] - TW / 2 + 12 + nw / 2, p[1] + TH / 2 - 24, nw, 30, [0, 0, 0], null, 4); text(Z, "name " + k, NAME[k], p[0] - TW / 2 + 24, p[1] + TH / 2 - 17, 17, WHITE, FONT); }
// the speaker's tile gets Zoom's active-speaker frame
for (i = 0; i < SEQ.length; i++) { var q = TILE[SEQ[i][0]], hl = rect(Z, "speaking " + (i + 1), q[0], q[1], TW + 6, TH + 6, null, [0.3, 0.85, 0.35], 12, 4); span(hl, AT[i], AT[i] + tkLen(SEQ[i][1])); }
// the cut: wide on the gallery, then onto each speaker; wide again for the last question and the goodbye
K = 1; var M = comp("INTERVIEW · master", 1920, 1080, DUR); M.bgColor = [0, 0, 0]; var L = M.layers.add(Z); L.name = "zoom";
var SH = [[0, AT[0], [960, 540, 1920], [960, 540, 1840]]];
for (i = 0; i < SEQ.length; i++) { var w = SEQ[i][0], c0 = TILE[w], a = AT[i], b = i + 1 < SEQ.length ? AT[i + 1] : DUR;
  if (SEQ[i][1] === "intQ5" || SEQ[i][1] === "intBye") SH.push([a, b, [960, 540, 1920], [960, 545, 1780]]);
  else SH.push([a, b, [c0[0], c0[1], w === "I" ? 1000 : 960], [c0[0], c0[1], w === "I" ? 940 : 880]]); }
film(L, SH);
var cuts = []; for (i = 1; i < SH.length; i++) cuts.push(SH[i][0]); exposure(M, "ramp cut", ramp(cuts));
tkVox(M, "interview", (function () { var o = []; for (var i = 0; i < SEQ.length; i++) o.push([AT[i], SEQ[i][1]]); return o; })());
app.endUndoGroup(); writeLn("interview built: " + SEQ.length + " lines, " + DUR.toFixed(1) + " s (missing: MATT \"It won't do anything.\")");
