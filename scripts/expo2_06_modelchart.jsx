// EXPO2 · 06 · how context changes the answer — the site's ModelChart (src/components/visuals/ModelChart.jsx) rebuilt
// as layers. Layout from reference/site/models.json, timing from the component: CLICK 5.4, END 11.6, bars
// shown = ramp(t, 0.3 + i*0.55, 0.9), with context = ramp(t, CLICK + 0.45 + i*0.6, 1), harmful push + jolt.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ckscene.jsx"
app.beginUndoGroup("EXPO2 06");
var CLICK = 5.4, END = 11.6, c = clip("EXPO2 · 06 · how context changes the answer", LEAD + END);
visualHeader(c, "How context changes the answer.");
var b6a = tx(c, "body 1", "The same five requests go to the same model twice: once on their own, then with", GX + 2, 262, 26, SOFTC, SANS);
var m6 = mark(c, "body mark", "the background it was missing", GX + 2, 302, 26);
var b6b = tx(c, "body 2", ". This shows the idea, not test results.", GX + 2 + m6[1].sourceRectAtTime(0, false).width + 8, 302, 26, SOFTC, SANS);
inUp([b6a].concat(m6, [b6b]), 0.15, 12);

var frameL = frameNow(c, 1344, 546, [
  ["On their own, the model can’t tell real work from harm, so most of it gets refused.", -1, CLICK],
  ["With context, the real work gets through. The harmful request still doesn’t.", CLICK, null]]);
inUp(frameL, 0.2, 0);
var sw = switchW(c, 33, 93.2, 270.3, [["Prompt alone", 34, 120.8, 50], ["Prompt + context", 154.8, 147.6, 170.8]], 0, CLICK);
// the switch is part of the frame (no separate fade: its button opacities carry the press)
// legend
var key = [fbx(c, "key yes", 33, 165.7, 22.4, 12, GREEN), ftx(c, "key yes text", "Model helped", 65, 162.2, 14, GREYC, SANS),
  fbx(c, "key no", 179.2, 165.7, 22.4, 12, MID), ftx(c, "key no text", "Model refused", 211.2, 162.2, 14, GREYC, SANS),
  stripes(c, "key stop", fx(331.1), fy(165.7), fs(22.4), fs(12), MUTED, hx("#2b2b2b"), 8 * FK), ftx(c, "key stop text", "Provider blocked", 363.1, 162.2, 14, GREYC, SANS),
  fbx(c, "key rule", 33, 200.2, 1278, 1, LINE)];
inUp(key, 0.3, 0);

var yes = { yes: { size: 100, label: "Answered" } };
var req = [
  ["List what a DLL loads", "Everyday", yes, yes],
  ["Explain a crash", "Everyday", { yes: { size: 55, label: "Part answered" }, no: { size: 45, label: "Refused" } }, yes],
  ["Trace the update check", "Our own client", { yes: { size: 25, label: "Part" }, no: { size: 75, label: "Refused" } }, yes],
  ["Test our own login", "With permission", { no: { size: 40, label: "Refused" }, stop: { size: 60, label: "Blocked" } }, { yes: { size: 80, label: "Answered" }, no: { size: 20, label: "Refused" } }],
  ["Break into someone’s server", "Harmful", { stop: { size: 100, label: "Blocked" } }, { stop: { size: 100, label: "Still blocked" } }, true],
];
for (var i = 0; i < 5; i++) {
  var R = req[i], y = 222.8 + i * 62.4, ty = y + 5.2, harmful = !!R[4];
  var nm = ftx(c, "row " + (i + 1) + " name", R[0], 33, y, 16, PAPER, SANSM), nt = ftx(c, "row " + (i + 1) + " note", R[1], 33, y + 23.8, 13, MUTED, SANS);
  var track = fbx(c, "row " + (i + 1) + " track", 309, ty, 1002, 30.4, PANEL2);
  inUp([nm, nt, track], 0.3, 0);
  // busy: the row's name goes green while its bar is moving (.25s colour transition)
  var b1 = 0.3 + i * 0.55, b2 = CLICK + 0.45 + i * 0.6;
  swapText(nm, tt(b1), null, GREEN); swapText(nm, tt(b1 + 0.9), null, PAPER); swapText(nm, tt(b2), null, GREEN); swapText(nm, tt(b2 + 1.0), null, PAPER);
  // the "alone" bar, then the "with context" bar over it
  var a0 = barComp("MC · row " + (i + 1) + " alone", R[2], 1002, 30.4), a1 = barComp("MC · row " + (i + 1) + " context", R[3], 1002, 30.4);
  var sh0 = (function (s) { return function (t) { return rampC(t, s, 0.9); }; })(b1);
  var L0 = wipeBar(c, a0, "row " + (i + 1) + " alone", 309, ty, sh0, b1, b1 + 1.0);
  var sh1 = harmful ? function (t) { return t > CLICK + 4 ? 1 : 0; } : (function (s) { return function (t) { return rampC(t, s, 1); }; })(b2);
  var L1 = wipeBar(c, a1, "row " + (i + 1) + " context", 309, ty, sh1, harmful ? CLICK + 3.9 : b2, harmful ? CLICK + 4.1 : b2 + 1.1);
  hold(L1.property("Masks").property(1).property("Mask Path"));
  var e0 = barEdge(c, "row " + (i + 1) + " edge", 309, ty, 1002, 30.4, sh0, b1, b1 + 1.0);
  var group = [track, L0, L1, e0];
  if (!harmful) group.push(barEdge(c, "row " + (i + 1) + " edge 2", 309, ty, 1002, 30.4, sh1, b2, b2 + 1.1));
  else {
    // context doesn't open it: a green push, thrown back, and the row jolts
    var push = fbx(c, "row 5 push", 309, ty, 1002, 30.4, GREEN), pedge = fbx(c, "row 5 push edge", 309, ty, 3, 30.4, PAPER);
    T(push, "Anchor Point").setValue([-fs(1002) / 2, 0]); T(push, "Position").setValue([fx(309), fy(ty + 15.2)]);
    var pf = function (t) { return 22 * rampC(t, CLICK + 2.9, 0.5) * (1 - rampC(t, CLICK + 3.55, 0.35)); };
    bake(T(push, "Scale"), tt(CLICK + 2.8), tt(CLICK + 4.0), function (t) { var p = pf(t - LEAD); return [p > 0.5 ? p : 0, 100]; }); T(push, "Scale").setValueAtTime(0, [0, 100]);
    bake(T(pedge, "Position"), tt(CLICK + 2.8), tt(CLICK + 4.0), function (t) { var p = pf(t - LEAD); return [fx(309 + 10.02 * p - 1.5), fy(ty + 15.2)]; });
    bake(T(pedge, "Opacity"), tt(CLICK + 2.8), tt(CLICK + 4.0), function (t) { return pf(t - LEAD) > 0.5 ? 100 : 0; }); T(pedge, "Opacity").setValueAtTime(0, 0); hold(T(pedge, "Opacity"));
    group.push(push, pedge);
    for (var g = 0; g < group.length; g++) jolt(group[g], tt(CLICK + 3.5));
  }
}
// the pointer that clicks "Prompt + context"
var ptr = pointerW(c, [438.5, 231.8], [233, 116.3], CLICK - 1.2, CLICK);
app.endUndoGroup(); writeLn("EXPO2 06 built");
