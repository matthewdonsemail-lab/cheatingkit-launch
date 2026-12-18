// EXPO2 v2 · cinematic, no-text versions of the Part 2 exposition comps.
// Takes each v1 comp ("EXPO2 · NN · ...", kept as is), duplicates it to "EXPO2 v2 · NN · ...", then:
//  1. removes the headline/paragraph/caption/fine-print text (and anything only there to hold it)
//  2. makes every layer 3D and frames the resting scene dead centre with a moving camera (depth of field on)
//  3. every group of elements (layers that appear on the same frame) flies in from depth with rotation,
//     overshoot and a stepped flicker, landing on its v1 resting position; at the end they fly out past camera
//  4. blasts (green/paper squares + an expanding ring) on the clip's key moments
//  5. a green square opens each clip into the scene's frame and closes it back to a square: clips morph into each other
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
var SPECS = [
  ["01 · the context problem", /^(title|sub|caption|missing \d note|agent sees|card \d who)/, [4.6]],
  ["01b · turned down, then helped", /^(title|body|pill|caption)/, [6.7, 9.6]],
  ["02 · context pipeline", /^(title|sub|pill|feature |fine print|caption|step \d note)/, [11.0], 3.3],
  ["03 · context matching", /^(title|sub|pill|feature |fine print|trace label|trace \d label|pack row \d id|pack bar text|prompt label)/, [7.5], 3.3],
  ["04 · the gate", /^(title|sub|pill|feature |fine print|mode label|col |row \d)/, [7.0, 12.35], 3.3],
  ["05 · local models", /^(title|body|fine print|chart label|key |label)/, [2.1]],
  ["06 · how context changes the answer", /^(title|body|now \d|frame-now|key |row \d note)/, [5.8, 9.8]],
  ["07 · a report your team can use", /^(title|body)/, [4.0]],
  ["08 · founders", /^(title|sub|.* bio|partners label|point|divider)/, [1.0]],
  ["09 · what we publish", /^(title|body|now \d|frame-now)/, [6.0]],
  ["10 · findings, disclosed", /^(title|sub|stat \d note|report label|fine print)/, [2.2]],
];
function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function folder(n) { return find(n) || app.project.items.addFolder(n); }
var F1 = folder("EXPO2 · v1 (with text)"), F2 = folder("EXPO2 · v2 (cinematic)");

function firstSeen(L, end) { var o = T(L, "Opacity"); for (var f = 0; f <= Math.round(end * F); f++) { var t = f / F; if (t < L.inPoint || t > L.outPoint) continue; if (o.valueAtTime(t, false) > 4) return t; } return -1; }
function bounds(c, ls, t) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (var i = 0; i < ls.length; i++) { var L = ls[i]; if (L.parent || t < L.inPoint || t > L.outPoint || T(L, "Opacity").valueAtTime(t, false) < 5) continue;
    var r; try { r = L.sourceRectAtTime(t, false); } catch (e) { continue; } if (!r || r.width <= 0) continue;
    var p = T(L, "Position").valueAtTime(t, false), a = T(L, "Anchor Point").valueAtTime(t, false), s = T(L, "Scale").valueAtTime(t, false);
    var l = p[0] + (r.left - a[0]) * s[0] / 100, tp = p[1] + (r.top - a[1]) * s[1] / 100, rr = l + r.width * s[0] / 100, bb = tp + r.height * s[1] / 100;
    if (rr - l > W * 1.5) continue; x0 = Math.min(x0, l); y0 = Math.min(y0, tp); x1 = Math.max(x1, rr); y1 = Math.max(y1, bb); }
  return [x0, y0, x1 - x0, y1 - y0]; }

// a 50% dither block: only the "on" cells of a 6px checker, no background (the site's dither, never a soft dot)
function ditherBit(c, name, cells, col) { var L = c.layers.addShape(); L.name = name; var g = L.property("Contents").addProperty("ADBE Vector Group").property("Contents"), cs = 6, w = cells * cs;
  for (var j = 0; j < cells; j++) for (var i = j % 2; i < cells; i += 2) { var r = g.addProperty("ADBE Vector Shape - Rect"); r.property("Size").setValue([cs, cs]); r.property("Position").setValue([-w / 2 + i * cs + cs / 2, -w / 2 + j * cs + cs / 2]); }
  g.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col); L.threeDLayer = true; return L; }
function blast(c, x, y, at, seed, big) {
  var n = 26, out = [];
  for (var i = 0; i < n; i++) { var s = seed * 31 + i, cells = 2 + Math.floor(rnd(s) * 4), col = rnd(s + 1) < 0.75 ? GREEN : PAPER;
    var P = ditherBit(c, "blast " + seed + " bit " + (i + 1), cells, col);
    var th = rnd(s + 2) * Math.PI * 2, ph = (rnd(s + 3) - 0.5) * Math.PI * 0.8, sp = (420 + rnd(s + 4) * 820) * (big ? 1.35 : 1);
    var dx = Math.cos(th) * Math.cos(ph) * sp, dy = Math.sin(th) * Math.cos(ph) * sp, dz = Math.sin(ph) * sp * 1.4, life = 0.45 + rnd(s + 5) * 0.4;
    (function (P, dx, dy, dz, life) { var Pp = T(P, "Position");
      // held every 2 frames and snapped to the 6px grid: it steps like the site's dither, it doesn't glide
      for (var f = Math.round(at * F); f <= Math.round((at + life) * F); f += 2) { var t = f / F, e = 1 - Math.pow(1 - clamp01((t - at) / life), 3); Pp.setValueAtTime(t, [Math.round((x + dx * e) / 6) * 6, Math.round((y + dy * e) / 6) * 6, Math.round(dz * e / 6) * 6]); }
      hold(Pp); })(P, dx, dy, dz, life);
    span(P, fr(at), fr(at + life)); out.push(P); }
  var ring = bx(c, "blast " + seed + " ring", -20, -20, 40, 40, null, GREEN, 2); ring.threeDLayer = true; T(ring, "Position").setValue([x, y, 0]);
  var RS = ring.property("Contents").property(1).property("Contents").property("ADBE Vector Shape - Rect").property("Size");
  bake(RS, at, at + 0.6, function (t) { var e = 1 - Math.pow(1 - clamp01((t - at) / 0.6), 4), k = 40 + e * (big ? 1700 : 1100); return [k, k]; });
  bake(T(ring, "Opacity"), at, at + 0.6, function (t) { var u = clamp01((t - at) / 0.6); return u < 0.6 ? 100 : (Math.floor(u * 30) % 2 ? 100 : 0); }); hold(T(ring, "Opacity")); span(ring, fr(at), fr(at + 0.62));
  return out;
}
// the square that opens into the frame (and closes back): fill green while small, outline + corner handles when open
function morphSquare(c, cx, cy, bw, bh, a, b, opening) {
  var L = c.layers.addShape(); L.name = opening ? "morph in" : "morph out"; var C = contents(L), r = C.addProperty("ADBE Vector Shape - Rect");
  var st = C.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(GREEN); st.property("Stroke Width").setValue(2.5);
  var fl = C.addProperty("ADBE Vector Graphic - Fill"); fl.property("Color").setValue(GREEN);
  L.threeDLayer = true; T(L, "Position").setValue([cx, cy, 0]);
  var S = r.property("Size"), FO = fl.property("Opacity");
  bake(S, a, b, function (t) { var x = 1 - Math.pow(2, -10 * clamp01((t - a) / (b - a))), e = opening ? x : 1 - x; return [24 + (bw + 60 - 24) * e, 24 + (bh + 60 - 24) * e]; });
  bake(FO, a, b, function (t) { var u = clamp01((t - a) / (b - a)); return opening ? 100 * (1 - clamp01(u * 4)) : 100 * clamp01(u * 4 - 3); });
  var corners = [];
  for (var k = 0; k < 4; k++) { var q = bx(c, L.name + " handle " + (k + 1), -6, -6, 12, 12, GREEN); q.threeDLayer = true; corners.push(q);
    (function (q, k) { bake(T(q, "Position"), a, b, function (t) { var sz = S.valueAtTime(t, false); return [cx + (k % 2 ? 1 : -1) * sz[0] / 2, cy + (k < 2 ? -1 : 1) * sz[1] / 2, 0]; }); })(q, k); }
  var all = [L].concat(corners);
  if (opening) { fadeTo(all, b + 0.25, 0, 0.35); span(all, 0, fr(b + 0.62)); } else span(all, fr(a), null);
  return all;
}

function build(spec) {
  var src = find("EXPO2 · " + spec[0]); if (!src) { writeLn("missing " + spec[0]); return; }
  src.parentFolder = F1;
  var old = find("EXPO2 v2 · " + spec[0]); if (old) old.remove();
  var c = src.duplicate(); c.name = "EXPO2 v2 · " + spec[0]; c.parentFolder = F2; c.bgColor = INKC;
  var END = c.duration, REST = END - 0.75, i;
  // 1. strip the text and the pure-background ink plate
  for (i = c.numLayers; i >= 1; i--) { var L = c.layer(i); if (L.name === "ink" || spec[1].test(L.name)) L.remove(); }
  var ls = []; for (i = 1; i <= c.numLayers; i++) ls.push(c.layer(i));
  // 2. frame: where the scene rests (and, for clips with a dithered-object intro, where the object sits first)
  var bb = bounds(c, ls, REST), cx = bb[0] + bb[2] / 2, cy = bb[1] + bb[3] / 2;
  var fit = Math.min(1.3, 0.84 * W / bb[2], 0.8 * H / bb[3]), D = 1600 / fit;
  var intro = spec[3], ib = intro ? bounds(c, ls, 1.5) : null;
  // 3. fly-ins, grouped by the frame each element first appears on
  var groups = {}, order = [];
  for (i = 0; i < ls.length; i++) { var L2 = ls[i]; L2.threeDLayer = true; if (L2.parent) continue; var t0 = firstSeen(L2, END); if (t0 < 0) continue;
    var key = Math.round(t0 * F); if (!groups[key]) { groups[key] = []; order.push(key); } groups[key].push(L2); }
  for (var g = 0; g < order.length; g++) { var key2 = order[g], s = key2 * 7 + g * 13, start = key2 / F + rnd(s) * 0.12, dur = 0.85;
    var dx = (rnd(s + 1) - 0.5) * 1100, dy = (rnd(s + 2) - 0.5) * 700, dz = rnd(s + 3) < 0.7 ? 1400 + rnd(s + 4) * 2200 : -(500 + rnd(s + 5) * 500);
    var ry = (rnd(s + 6) - 0.5) * 150, rx = (rnd(s + 7) - 0.5) * 90, rz = (rnd(s + 8) - 0.5) * 40, ex = REST + 0.1 + rnd(s + 9) * 0.25;
    var fly = "var a=" + start.toFixed(3) + ",d=" + dur + ",u=Math.min(1,Math.max(0,(time-a)/d)),c1=2.2,c3=c1+1,e=u<=0?0:1+c3*Math.pow(u-1,3)+c1*Math.pow(u-1,2),k=1-e;" +
      "var b=" + ex.toFixed(3) + ",v=Math.min(1,Math.max(0,(time-b)/0.55)),x=v*v*v;";
    for (var j = 0; j < groups[key2].length; j++) { var L3 = groups[key2][j];
      T(L3, "Position").expression = fly + "[value[0]+" + dx.toFixed(1) + "*k+(" + cx.toFixed(1) + "-value[0])*0.6*x, value[1]+" + dy.toFixed(1) + "*k+(" + cy.toFixed(1) + "-value[1])*0.6*x, value[2]+" + dz.toFixed(1) + "*k-2400*x]";
      T(L3, "Y Rotation").expression = fly + "value+" + ry.toFixed(1) + "*k+" + (ry > 0 ? -40 : 40) + "*x";
      T(L3, "X Rotation").expression = fly + "value+" + rx.toFixed(1) + "*k";
      T(L3, "Z Rotation").expression = fly + "value+" + rz.toFixed(1) + "*k";
      T(L3, "Opacity").expression = fly + "var f=u<0.32?(Math.floor(u*28)%2?1:0.15):1, g=v<=0?1:(v>=0.85?0:(Math.floor(v*24)%2?1:0.2)); time<a?0:value*f*g"; } }
  // 4. camera: swing in from an orbit, settle square-on to the scene, slow push, then punch through at the end
  var icx = intro ? ib[0] + ib[2] / 2 : cx, icy = intro ? ib[1] + ib[3] / 2 : cy, iD = intro ? 1600 / Math.min(1.5, 0.7 * H / ib[3]) : D;
  var cam = cam3(c, "camera", 0, END, 28, function (u, t) {
    var X = cx, Y = cy, d = D;
    if (intro) { var m = clamp01((t - intro + 0.1) / 0.8); m = m * m * (3 - 2 * m); X = icx + (cx - icx) * m; Y = icy + (cy - icy) * m; d = iD + (D - iD) * m; }
    var a = 1 - Math.pow(1 - clamp01(t / 1.6), 3), yaw = 34 * (1 - a) - 3 * clamp01(t / END), pitch = -16 * (1 - a);
    var dd = d * (1.9 - 0.9 * a) * (1 - 0.04 * clamp01(t / END));
    var o = clamp01((t - (END - 0.7)) / 0.7); dd *= 1 - 0.55 * o * o; yaw += 12 * o * o;
    return [X, Y, dd, yaw, pitch]; });
  cam.property("Camera Options").property("Depth of Field").setValue(0);
  // 5. blasts on the key moments, and the morph square in and out
  var bl = spec[2]; for (i = 0; i < bl.length; i++) blast(c, cx, cy, bl[i], i + 1, i === bl.length - 1);
  if (intro) blast(c, icx, icy, intro, 9, false);
  morphSquare(c, intro ? icx : cx, intro ? icy : cy, intro ? ib[2] : bb[2], intro ? ib[3] : bb[3], 0, 0.6, true);
  morphSquare(c, cx, cy, bb[2], bb[3], END - 0.55, END, false);
  writeLn("v2 " + spec[0] + "  rest box " + Math.round(bb[2]) + "x" + Math.round(bb[3]) + "  groups " + order.length);
}
app.beginUndoGroup("EXPO2 v2");
var ONLY = (typeof V2_ONLY !== "undefined") ? V2_ONLY : null;
for (var q = 0; q < SPECS.length; q++) if (!ONLY || SPECS[q][0].indexOf(ONLY) === 0) build(SPECS[q]);
app.endUndoGroup();
