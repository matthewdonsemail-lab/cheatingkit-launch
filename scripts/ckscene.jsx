// Widgets for rebuilding the site's interactive visuals as layered Effectcraft comps. Coordinates are the site's
// CSS px measured from the live page (reference/site/*.json), placed through a frame origin and scale.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
var FK = 1.2, FOX = (W - 1344 * FK) / 2, FOY = 334, LEAD = 0.4;
function fx(x) { return FOX + x * FK; } function fy(y) { return FOY + y * FK; } function fs(n) { return n * FK; }
function tt(t) { return LEAD + t; }                       // site timeline seconds -> comp seconds
// a text run from a measured box: left x, top y of the text's line box, font size (CSS px)
function ftx(c, name, str, x, top, size, col, font, track, just) { return tx(c, name, str, fx(x), fy(top) + fs(size) * 0.95, fs(size), col, font, track, just); }
function fbx(c, name, x, y, w, h, fill, stroke, sw, dash) { return bx(c, name, fx(x), fy(y), fs(w), fs(h), fill, stroke, (sw || 1) * FK, dash); }

// .frame + .frame-now: a bar with one line shown at a time. lines: [[text, from, to], ...] in site seconds
function frameNow(c, w, h, lines) {
  var L = [fbx(c, "frame", 0, 0, w, h, PANEL, LINE, 1.25), fbx(c, "frame-now", 1, 1, w - 2, 60.2, PANEL2), fbx(c, "frame-now rule", 1, 61.2, w - 2, 1, LINE)];
  for (var i = 0; i < lines.length; i++) {
    var dot = fbx(c, "now " + (i + 1) + " square", 33, 26.6, 8.8, 8.8, GREEN), t = ftx(c, "now " + (i + 1), lines[i][0], 54.6, 20.6, 16, PAPER, SANS);
    showLine([dot, t], tt(lines[i][1]), lines[i][2] === null ? null : tt(lines[i][2]));
  }
  return L;
}
// .frame-now p: opacity .3s and translateY(.4rem) .4s, in and out
function showLine(Ls, on, off) {
  for (var g = 0; g < Ls.length; g++) { (function (L) { var o = T(L, "Opacity"), P = T(L, "Position"), v = P.value, d = fs(6.4);
    o.setValueAtTime(0, on <= 0 ? 100 : 0); P.setValueAtTime(0, on <= 0 ? v : [v[0], v[1] + d]);
    if (on > 0) { bake(o, on, on + 0.3, function (t) { return 100 * cssEase((t - on) / 0.3); }); bake(P, on, on + 0.4, function (t) { return [v[0], v[1] + d * (1 - bez((t - on) / 0.4))]; }); }
    if (off !== null && off !== undefined) { bake(o, off, off + 0.3, function (t) { return 100 * (1 - cssEase((t - off) / 0.3)); }); bake(P, off, off + 0.4, function (t) { return [v[0], v[1] + d * bez((t - off) / 0.4)]; }); } })(Ls[g]); }
}
// .switch: buttons [[label, x, w, textX]], pressed index changes at `at` (site seconds)
function switchW(c, x, y, w, buttons, pressed0, at) {
  var L = [fbx(c, "switch", x, y, w, 42, null, LINE2, 1)];
  for (var i = 0; i < buttons.length; i++) { var b = buttons[i], on0 = i === pressed0;
    var bg = fbx(c, "switch " + b[0], b[1], y + 1, b[2], 40, on0 ? GREEN : INKC); if (!on0) T(bg, "Opacity").setValue(0);
    var t = ftx(c, "switch " + b[0] + " text", b[0], b[3], y + 12.5, 14, on0 ? INKC : SOFTC, SANSM);
    if (at !== null) { colorTo(bg.fillP, tt(at), GREEN, 0.01); var o = T(bg, "Opacity"); o.setValueAtTime(0, on0 ? 100 : 0); o.setValueAtTime(fr(tt(at)), on0 ? 100 : 0); o.setValueAtTime(fr(tt(at) + 0.15), on0 ? 0 : 100); swapText(t, tt(at), null, on0 ? SOFTC : INKC); }
    L.push(bg, t); }
  return L;
}
// the site's Pointer: shows at `show` at `from`, glides to `to` (.85s cubic-bezier(.5,0,.1,1)), presses at `click`, leaves
function pointerW(c, from, to, show, click) {
  var P = path(c, "pointer", [[[3, 2], [18, 10], [11.5, 11.8], [8, 18]]], 0, 0, PAPER, INKC, 1.5, true); T(P, "Anchor Point").setValue([3, 2]); T(P, "Scale").setValue([100 * FK, 100 * FK]);
  var ring = fbx(c, "pointer press", 0, 0, 25.6, 25.6, null, PAPER, 2);
  var pos = T(P, "Position"), s0 = tt(show), cl = tt(click);
  function gl(u) { // cubic-bezier(.5,0,.1,1) solved numerically
    var lo = 0, hi = 1; for (var k = 0; k < 24; k++) { var m = (lo + hi) / 2, x = 3 * m * (1 - m) * (1 - m) * 0.5 + 3 * m * m * (1 - m) * 0.1 + m * m * m; if (x < u) lo = m; else hi = m; } var s = (lo + hi) / 2; return 3 * s * s * (1 - s) + s * s * s; }
  bake(pos, s0, s0 + 0.15 + 0.85, function (t) { var u = clamp01((t - s0 - 0.15) / 0.85), e = t < s0 + 0.15 ? 0 : gl(u); return [fx(3 + from[0] + (to[0] - from[0]) * e), fy(2 + from[1] + (to[1] - from[1]) * e)]; });
  var sc = T(P, "Scale"); sc.setValueAtTime(fr(cl - 0.08), [100 * FK, 100 * FK]); sc.setValueAtTime(fr(cl - 0.08 + 0.12), [78 * FK, 78 * FK]); sc.setValueAtTime(fr(cl + 0.22), [78 * FK, 78 * FK]); sc.setValueAtTime(fr(cl + 0.22 + 0.12), [100 * FK, 100 * FK]);
  T(ring, "Position").setValue([fx(to[0] + 3.2), fy(to[1] + 3.2)]); span(ring, fr(cl - 0.08), fr(cl + 0.22));
  var o = T(P, "Opacity"); o.setValueAtTime(0, 0); bake(o, s0, s0 + 0.3, function (t) { return 100 * cssEase((t - s0) / 0.3); }); o.setValueAtTime(fr(cl + 0.7), 100); o.setValueAtTime(fr(cl + 1.0), 0);
  return [P, ring];
}
// a stacked bar built in its own comp (parts + labels), so it can be wiped in with one mask like clip-path
// parts: {yes:{size,label}, no:{...}, stop:{...}}. Returns the precomp.
function barComp(name, parts, w, h) {
  var bc = comp(name, Math.round(fs(w)), Math.round(fs(h)), 30); bc.bgColor = PANEL2; var kinds = ["yes", "no", "stop"], total = 0, k;
  for (k = 0; k < 3; k++) if (parts[kinds[k]]) total += parts[kinds[k]].size;
  var x = 0, W2 = fs(w), H2 = fs(h);
  for (k = 0; k < 3; k++) { var p = parts[kinds[k]]; if (!p) continue; var pw = W2 * p.size / total;
    if (kinds[k] === "stop") stripes(bc, "stop", x, 0, pw, H2, MUTED, hx("#2b2b2b"), 8 * FK); else bx(bc, kinds[k], x, 0, pw, H2, kinds[k] === "yes" ? GREEN : MID);
    if (x > 0) bx(bc, "gap " + k, x, 0, 2 * FK, H2, PANEL);
    if (p.label) { var lw = monoW(p.label.length, fs(13), -20);
      if (kinds[k] === "stop") bx(bc, "label bg " + k, x + pw / 2 - lw / 2 - fs(8), H2 / 2 - fs(11.3), lw + fs(16), fs(22.6), INKC);
      tx(bc, "label " + k, p.label, x + pw / 2, H2 / 2 + fs(13) * 0.36, fs(13), kinds[k] === "yes" ? INKC : PAPER, MONOB, -20, "c"); }
    x += pw; }
  return bc;
}
// place a bar comp at a measured track and wipe it in: shown(t) gives 0..1 (site seconds)
function wipeBar(c, bc, name, x, y, shownFn, a, b) {
  var L = c.layers.add(bc); L.name = name; T(L, "Anchor Point").setValue([0, 0]); T(L, "Position").setValue([fx(x), fy(y)]);
  var m = L.property("Masks").addProperty("Mask"), mp = m.property("Mask Path"), w = bc.width, h = bc.height;
  function sh(u) { var r = w * u, s = new Shape(); s.vertices = [[0, -2], [r, -2], [r, h + 2], [0, h + 2]]; s.closed = true; return s; }
  mp.setValueAtTime(0, sh(shownFn(-1)));
  bake(mp, tt(a), tt(b), function (t) { return sh(shownFn(t - LEAD)); });
  return L;
}
// the paper .bar-edge that rides the front of a wipe, shown while 0 < at < .995
function barEdge(c, name, x, y, w, h, atFn, a, b) {
  var E = fbx(c, name, x - 3, y - 4.8, 3, h + 9.6, PAPER), P = T(E, "Position"), O = T(E, "Opacity"); O.setValueAtTime(0, 0);
  bake(P, tt(a), tt(b), function (t) { var u = atFn(t - LEAD); return [fx(x - 1.5 + w * u), fy(y + h / 2)]; });
  bake(O, tt(a), tt(b), function (t) { var u = atFn(t - LEAD); return u > 0 && u < 0.995 ? 100 : 0; }); hold(O);
  return E;
}
// a header above the frame, like the site's .visual header (mono h2, soft body)
function visualHeader(c, title, body) { var t = lines(c, "title", [title], GX, 196, 80, PAPER, MONOB, 82, -80); inUp(t, 0.05); return t; }
