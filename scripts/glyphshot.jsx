// EXPO3 · glyph shots: the structure of the reference (reference/cobi, stepped at 0.25-0.5 s) in CheatingKit's look.
//   0-0.55 s  a tight block of 1-bit glyph tiles in the centre, scrambling
//   0.55-1.3  it bursts outward, wave by wave, into the hero icon (fills the frame)
//   1.35-2.1  the camera pulls back and tilts; the icon sits in a site .frame panel; satellites step in around it
//   2.1-end   slow drift, cells twinkle, meters move. No text anywhere.
// Hero icons are the site's own dithered 3D objects (Solid.jsx), rendered to glyph grids by scripts/glyph/grid.mjs.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
var CS = 23, WAVES = 7;
function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function readJSON(rel) { var f = new File(ROOT + rel); f.open("r"); var s = f.read(); f.close(); return eval("(" + s + ")"); }
function shape3(c, name) { var L = c.layers.addShape(); L.name = name; L.threeDLayer = true; return L; }
function rectIn(g, x, y, w, h) { var r = g.addProperty("ADBE Vector Shape - Rect"); r.property("Size").setValue([w, h]); r.property("Position").setValue([x, y]); }
function lineIn(g, pts) { var s = new Shape(); s.vertices = pts; s.closed = false; g.addProperty("ADBE Vector Shape - Group").property("Path").setValue(s); }
// one layer per (wave, colour, stroke|fill) holding every cell of that kind
function glyphLayer(c, name, cells, N, stroke, col) {
  var L = shape3(c, name), g = L.property("Contents").addProperty("ADBE Vector Group").property("Contents"), h = CS / 2 - 2.5, n = 0;
  for (var k = 0; k < cells.length; k++) { var e = cells[k], x = (e[0] + 0.5 - N / 2) * CS, y = (e[1] + 0.5 - N / 2) * CS, gl = e[2];
    if (stroke) { if (gl < 2 || gl > 4) continue; rectIn(g, x, y, 2 * h, 2 * h); n++;
      if (gl === 3) lineIn(g, [[x - h, y + h], [x + h, y - h]]);
      if (gl === 4) { lineIn(g, [[x - h, y + h], [x + h, y - h]]); lineIn(g, [[x - h, y - h], [x + h, y + h]]); } }
    else { if (gl === 1) { rectIn(g, x, y, 5, 5); n++; }
      else if (gl === 5) { var q = (2 * h) / 3; for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if ((a + b) % 2 === 0) rectIn(g, x - h + q * a + q / 2, y - h + q * b + q / 2, q, q); n++; }
      else if (gl === 6) { rectIn(g, x, y, 2 * h + 1, 2 * h + 1); n++; } } }
  if (stroke) { var s = g.addProperty("ADBE Vector Graphic - Stroke"); s.property("Color").setValue(col); s.property("Stroke Width").setValue(2); }
  else g.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col);
  if (!n) { L.remove(); return null; }
  T(L, "Position").setValue([W / 2, H / 2, 0]); return L;
}
// held every `every` frames: on/off pattern from a seed (the reference's scramble / twinkle)
function flick(L, a, b, every, onP, seed) { var o = T(L, "Opacity"); for (var f = Math.round(a * F), k = 0; f <= Math.round(b * F); f += every, k++) o.setValueAtTime(f / F, rnd(seed + k * 1.7) < onP ? 100 : 0); hold(o); }

function glyphShot(name, shapeId, o) {
  o = o || {}; var DUR = o.dur || 5, c = clip(name, DUR), d = readJSON("reference/glyph/" + shapeId + ".json"), N = d.n, cells = d.cells, i, w;
  c.layer("ink").remove(); c.bgColor = INKC;
  // background: ink with the dot grid, far behind
  var bg = c.layers.add(still("ASSET · dot grid", "assets/dotgrid.png")); bg.name = "dot grid"; bg.threeDLayer = true; T(bg, "Position").setValue([W / 2, H / 2, 900]); T(bg, "Scale").setValue([170, 170, 100]);
  // the panel (site .frame) with its own dot field, tick strip and green handles: behind the icon
  var PW = 1300, PH = 900, pz = 30, panel = [];
  panel.push(bx(c, "panel", W / 2 - PW / 2, H / 2 - PH / 2, PW, PH, PANEL, LINE, 2));
  var tick = shape3(c, "panel ticks"), tg = tick.property("Contents").addProperty("ADBE Vector Group").property("Contents");
  for (i = 0; i < 44; i++) rectIn(tg, -PW / 2 + 30 + i * 7, -PH / 2 + 26, 2, 12); tg.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(STEEL); T(tick, "Position").setValue([W / 2, H / 2, 0]); panel.push(tick);
  var dots = shape3(c, "panel dots"), dg = dots.property("Contents").addProperty("ADBE Vector Group").property("Contents");
  for (var yy = -PH / 2 + 60; yy < PH / 2 - 20; yy += 30) for (var xx = -PW / 2 + 30; xx < PW / 2 - 20; xx += 30) rectIn(dg, xx, yy, 2, 2);
  dg.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(hx("#2c2c2c")); T(dots, "Position").setValue([W / 2, H / 2, 0]); panel.push(dots);
  var cs = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; for (i = 0; i < 4; i++) panel.push(bx(c, "panel handle " + (i + 1), W / 2 + cs[i][0] * PW / 2 - 6, H / 2 + cs[i][1] * PH / 2 - 6, 12, 12, GREEN));
  for (i = 0; i < panel.length; i++) { var P = panel[i]; P.threeDLayer = true; var v = T(P, "Position").value; T(P, "Position").setValue([v[0], v[1], pz]);
    // the site's hero-mark entrance: scale 1.5 -> 1 in four steps
    var S = T(P, "Scale"); for (var k = 0; k <= 4; k++) S.setValueAtTime(fr(1.3 + k * 0.07), [150 - k * 12.5, 150 - k * 12.5, 100]); hold(S); span(P, fr(1.3), null); T(P, "Anchor Point").setValue([0, 0, 0]); }
  // re-centre panel scaling on the frame centre (shape layers' anchor is their own origin)
  // the hero icon, in waves from the centre outwards; accent cells green, the rest the site's greys
  var maxd = N * 0.72, layers = [];
  for (w = 0; w < WAVES; w++) for (var acc = 0; acc < 2; acc++) {
    var sel = []; for (i = 0; i < cells.length; i++) { var e = cells[i]; if (e[3] !== acc) continue; var dd = Math.sqrt(Math.pow(e[0] + 0.5 - N / 2, 2) + Math.pow(e[1] + 0.5 - N / 2, 2)) / maxd * WAVES + (rnd(e[0] * 53 + e[1]) - 0.5) * 1.6;
      if (Math.max(0, Math.min(WAVES - 1, Math.floor(dd))) === w) sel.push(e); }
    for (var st = 0; st < 2; st++) { var L = glyphLayer(c, "icon w" + (w + 1) + (acc ? " green" : " grey") + (st ? " lines" : " fills"), sel, N, !!st, acc ? GREEN : (st ? MUTED : hx("#6b6b6b"))); if (L) layers.push([L, w]); } }
  for (i = 0; i < layers.length; i++) { (function (L, w, s) {
    var S = T(L, "Scale"), Pp = T(L, "Position"), R = T(L, "Z Rotation"), tb = 0.55 + w * 0.07, dur = 0.5, rz = (rnd(s) - 0.5) * 24;
    S.setValueAtTime(0, [24, 24, 100]); bake(S, tb, tb + dur, function (t) { var u = clamp01((t - tb) / dur), c1 = 2.4, e = 1 + (c1 + 1) * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2), k = 24 + 76 * e; return [k, k, 100]; });
    Pp.setValueAtTime(0, [W / 2, H / 2, 0]); bake(Pp, tb, tb + dur, function (t) { var u = clamp01((t - tb) / dur); return [W / 2, H / 2, -260 * (1 - u) * (1 - u)]; });
    R.setValueAtTime(0, rz); bake(R, tb, tb + dur, function (t) { return rz * (1 - bez((t - tb) / dur)); });
    flick(L, 0, 0.55, 2, 0.6, s); var O = T(L, "Opacity"); O.setValueAtTime(fr(0.57), 100); for (var f = 0; f < 5; f++) O.setValueAtTime(fr(tb + f / F * 2), f % 2 ? 30 : 100); O.setValueAtTime(fr(tb + 0.34), 100); hold(O);
  })(layers[i][0], layers[i][1], i * 17 + 3); }
  // twinkle: a few cells light up paper and go out, stepped
  for (var tw = 0; tw < 6; tw++) { var pick = []; for (i = 0; i < 9; i++) { var e2 = cells[Math.floor(rnd(tw * 97 + i * 13) * cells.length)]; pick.push([e2[0], e2[1], 6, 0]); }
    var TL = glyphLayer(c, "twinkle " + (tw + 1), pick, N, false, PAPER); flick(TL, 2.1, DUR, 3 + tw % 3, 0.22, tw * 41); var to = T(TL, "Opacity"); to.setValueAtTime(0, 0); to.setValueAtTime(fr(2.1) - 1 / F, 0); }
  // satellites, stepped in around the panel (each from just off its side, four steps)
  function stepIn(Ls, at, dx, dy) { for (var q = 0; q < Ls.length; q++) { var L = Ls[q]; L.threeDLayer = true; var P = T(L, "Position"), v = P.value; if (v.length < 3) v = [v[0], v[1], 0];
    for (var k = 0; k <= 4; k++) P.setValueAtTime(fr(at + k * 0.05), [v[0] + dx * (1 - k / 4), v[1] + dy * (1 - k / 4), v[2]]); hold(P); span(L, fr(at), null); } }
  var L0 = W / 2 - PW / 2, T0 = H / 2 - PH / 2, R0 = W / 2 + PW / 2, B0 = H / 2 + PH / 2;
  // legend row above the panel: the site's marks as 1-bit swatches
  var leg = [], lx = L0 + 4, sw = 40;
  leg.push(bx(c, "legend dashed", lx, T0 - 66, sw, sw, null, STEEL, 2, 4)); leg.push(bx(c, "legend dot", lx + 72 + 16, T0 - 66 + 16, 8, 8, MUTED));
  leg.push(bx(c, "legend outline", lx + 144, T0 - 66, sw, sw, null, PAPER, 2)); leg.push(bx(c, "legend inset", lx + 216, T0 - 66, sw, sw, null, PAPER, 2)); leg.push(bx(c, "legend inset core", lx + 216 + 12, T0 - 66 + 12, 16, 16, null, PAPER, 2));
  leg.push(stripes(c, "legend stripes", lx + 288, T0 - 66, sw, sw, MUTED, INKC, 10)); leg.push(checker(c, "legend checker", lx + 360, T0 - 66, sw, sw, 8, PAPER, INKC, PAPER)); leg.push(bx(c, "legend solid", lx + 432, T0 - 66, sw, sw, GREEN));
  stepIn(leg, 1.55, -60, 0);
  // top-right tile: another of the site's dithered objects turning
  var tile = [bx(c, "tile frame", R0 - 150, T0 - 120, 330, 330, INKC, LINE, 2)], so = o.tile || "orbit";
  var tl = place(c, seq("SITE · solid " + so, "footage/site/solid_" + so), "tile object", R0 - 150, T0 - 120, 100 * 330 / 1080); tile.push(tl);
  stepIn(tile, 1.7, 80, -40);
  // bottom-left: a thumbnail of a real site scene (text-free plate)
  var th = [], pl = o.thumb || ["SITE · frontier plate", "footage/site/frontier_plate", 1216];
  th.push(bx(c, "thumb frame", L0 - 170, B0 - 200, 300, 300, INKC, LINE, 2)); th.push(place(c, seq(pl[0], pl[1]), "thumb", L0 - 170, B0 - 200, 100 * 300 / pl[2]));
  stepIn(th, 1.8, -80, 40);
  // bottom-right meter: segmented columns, heights stepping (the reference's equaliser, in the site's bars)
  var mx = R0 - 40, my = B0 + 40, meter = [];
  for (i = 0; i < 9; i++) { var col = i === 3 || i === 6 ? GREEN : MUTED, ML = shape3(c, "meter " + (i + 1)), mg = ML.property("Contents").addProperty("ADBE Vector Group").property("Contents");
    for (k = 0; k < 14; k++) rectIn(mg, 0, -k * 11, 22, 6); mg.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col);
    T(ML, "Position").setValue([mx + i * 30, my, 0]); T(ML, "Anchor Point").setValue([0, 0, 0]);
    var MS = T(ML, "Scale"); for (var f2 = 0, kk = 0; f2 <= DUR * F; f2 += 3, kk++) MS.setValueAtTime(f2 / F, [100, Math.round((20 + rnd(i * 7 + kk) * 80) / 7.14) * 7.14, 100]); hold(MS); meter.push(ML); }
  stepIn(meter, 1.9, 60, 60);
  // progress bar bottom-left of frame and tick strip top-left (fixed to the frame like a HUD: far from the icon in z)
  var prog = shape3(c, "progress"), pg = prog.property("Contents").addProperty("ADBE Vector Group").property("Contents"); for (i = 0; i < 40; i++) rectIn(pg, i * 9, 0, 6, 14); pg.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(GREEN);
  T(prog, "Position").setValue([L0 - 160, B0 + 160, 0]); T(prog, "Anchor Point").setValue([0, 0, 0]);
  var pm = prog.property("Masks").addProperty("Mask").property("Mask Path"); bake(pm, 1.9, DUR, function (t) { var r = 360 * clamp01((t - 1.9) / (DUR - 1.9)), s = new Shape(); s.vertices = [[-4, -10], [r, -10], [r, 10], [-4, 10]]; s.closed = true; return s; });
  stepIn([prog], 1.9, -60, 0);
  // camera: tight on the icon for the burst, then pull back and tilt to the full layout, then drift
  var cam = cam3(c, "camera", 0, DUR, 50, function (u, t) {
    var a = clamp01((t - 1.3) / 0.85); a = a * a * (3 - 2 * a);
    var near = 1600 / 1.42, far = 1600 / 0.8, dist = near + (far - near) * a, yaw = -3 + 11 * a - 3 * clamp01((t - 2.1) / (DUR - 2.1)), pitch = -6 * a;
    dist *= 1 - 0.04 * clamp01((t - 2.1) / (DUR - 2.1));
    return [W / 2, H / 2, dist, yaw, pitch]; });
  cam.property("Camera Options").property("Depth of Field").setValue(0);
  return c;
}
