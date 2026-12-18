// CheatingKit site look for Effectcraft: tokens from CheatingKit-frontend/src/site.css, motion from its CSS
// transitions and useTimeline ramps. Sizes are site CSS px x S (1.5), so a 1920 comp reads like the site, bigger.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
var S = 1.5;
function hx(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
var INKC = hx("#0c0c0c"), PAPER = hx("#fafafa"), SOFTC = hx("#aeaeae"), MUTED = hx("#8c8c8c"), GREYC = hx("#d3d3d3"),
    PANEL = hx("#171717"), PANEL2 = hx("#1f1f1f"), LINE = hx("#303030"), LINE2 = hx("#383838"), STEEL = hx("#484848"),
    MID = hx("#6b6b6b"), GREEN = hx("#54d483"), GREENBG = hx("#143322"), DARK = hx("#1a1a1a");
var MONOB = "OpenTUI Mono Bold", MONOR = "OpenTUI Mono", SANS = "Inter", SANSM = "Inter Medium", SANSB = "Inter Bold";
var W = 1920, H = 1080, GX = 150;   // left gutter of every clip

function clamp01(n) { return Math.max(0, Math.min(1, n)); }
function rampC(t, from, span) { var n = clamp01((t - from) / span); return 1 - Math.pow(1 - n, 3); }   // useTimeline ramp
function bez(u) { return 1 - Math.pow(1 - clamp01(u), 4); }                                         // cubic-bezier(.2,.8,.2,1)
function cssEase(u) { u = clamp01(u); return u * u * (3 - 2 * u); }                                 // CSS "ease", close enough
function fr(t) { return Math.round(t * F) / F; }
function bake(prop, a, b, fn) { var f0 = Math.round(a * F), f1 = Math.round(b * F); if (f0 > 0) prop.setValueAtTime((f0 - 1) / F, fn((f0 - 1) / F)); for (var f = f0; f <= f1; f++) prop.setValueAtTime(f / F, fn(f / F)); }

// ---- layers --------------------------------------------------------------------------------------------
// text: x, y = left (or centre/right) of the BASELINE. track in 1/1000 em (site letter-spacing -.08em = -80)
function tx(c, name, str, x, y, size, col, font, track, just) {
  var L = c.layers.addText(str); L.name = name; var st = L.property("Source Text"), td = st.value;
  td.font = font || SANS; td.fontSize = size; td.fillColor = col; td.applyFill = true; td.applyStroke = false; td.tracking = track || 0;
  td.justification = just === "c" ? ParagraphJustification.CENTER_JUSTIFY : just === "r" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY;
  st.setValue(td); T(L, "Position").setValue([x, y]); return L;
}
// several lines, one layer each (exact leading). returns the layers
function lines(c, name, arr, x, y, size, col, font, lead, track, just) { var out = []; for (var i = 0; i < arr.length; i++) out.push(tx(c, name + " " + (i + 1), arr[i], x, y + i * lead, size, col, font, track, just)); return out; }
function monoW(n, size, track) { return n * size * (0.6 + (track || 0) / 1000); }   // OpenTUI Mono advance is 0.6 em
// a box from its top-left corner. returns the layer with .fillP / .strokeP for animation
function bx(c, name, x, y, w, h, fill, stroke, sw, dash) {
  var L = c.layers.addShape(); L.name = name; var C = contents(L), r = C.addProperty("ADBE Vector Shape - Rect"); r.property("Size").setValue([w, h]);
  if (stroke) { var s = C.addProperty("ADBE Vector Graphic - Stroke"); s.property("Color").setValue(stroke); s.property("Stroke Width").setValue(sw || 1.5);
    if (dash) { try { var d = s.property("Dashes"); d.addProperty("ADBE Vector Stroke Dash 1").setValue(dash); d.addProperty("ADBE Vector Stroke Gap 1").setValue(dash * 0.75); } catch (e) {} } L.strokeP = s.property("Color"); L.strokeW = s.property("Stroke Width"); }
  if (fill) { var f = C.addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(fill); L.fillP = f.property("Color"); }
  T(L, "Position").setValue([x + w / 2, y + h / 2]); L.box = [x, y, w, h]; return L;
}
// a checkerboard square (the site's .packet / .cover conic-gradient): size px, cell px, two colours
function checker(c, name, x, y, w, h, cell, a, b, outline) {
  var L = c.layers.addShape(); L.name = name; var root = L.property("Contents");   // first group draws on top
  if (outline) { var g2 = root.addProperty("ADBE Vector Group").property("Contents"); g2.addProperty("ADBE Vector Shape - Rect").property("Size").setValue([w, h]); var s = g2.addProperty("ADBE Vector Graphic - Stroke"); s.property("Color").setValue(outline); s.property("Stroke Width").setValue(1.5); }
  var g = root.addProperty("ADBE Vector Group").property("Contents");
  for (var j = 0; j * cell < h; j++) for (var i = (j % 2); i * cell < w; i += 2) { var r = g.addProperty("ADBE Vector Shape - Rect"); var cw = Math.min(cell, w - i * cell), ch = Math.min(cell, h - j * cell); r.property("Size").setValue([cw, ch]); r.property("Position").setValue([-w / 2 + i * cell + cw / 2, -h / 2 + j * cell + ch / 2]); }
  g.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(a);
  var g0 = root.addProperty("ADBE Vector Group").property("Contents"); var r0 = g0.addProperty("ADBE Vector Shape - Rect"); r0.property("Size").setValue([w, h]); g0.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(b);
  T(L, "Position").setValue([x + w / 2, y + h / 2]); return L;
}
// 45deg stripes in a box (the site's .part-stop: #8c8c8c 4px / #2b2b2b 4px, x S)
function stripes(c, name, x, y, w, h, a, b, step) {
  // drawn in layer space from (0,0) to (w,h); the anchor stays at 0,0 and a mask trims the ends
  var L = c.layers.addShape(); L.name = name; var root = L.property("Contents");   // stripes first: the first group draws on top
  var g = root.addProperty("ADBE Vector Group").property("Contents"); var p = step || 12;
  for (var k = -h; k < w + p; k += p) { var s = new Shape(); s.vertices = [[k, 0], [k + p / 2, 0], [k + p / 2 + h, h], [k + h, h]]; s.closed = true; g.addProperty("ADBE Vector Shape - Group").property("Path").setValue(s); }
  g.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(a);
  var g0 = root.addProperty("ADBE Vector Group").property("Contents"); var r0 = g0.addProperty("ADBE Vector Shape - Rect"); r0.property("Size").setValue([w, h]); r0.property("Position").setValue([w / 2, h / 2]); g0.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(b);
  T(L, "Anchor Point").setValue([0, 0]); T(L, "Position").setValue([x, y]);
  var m = L.property("Masks").addProperty("Mask"); var ms = new Shape(); ms.vertices = [[0, 0], [w, 0], [w, h], [0, h]]; ms.closed = true; m.property("Mask Path").setValue(ms);
  return L;
}
function sq(c, name, x, y, s, col) { return bx(c, name, x, y, s, s, col); }   // the site's little square bullets

// ---- motion ----------------------------------------------------------------------------------------------
// the site's ".is-in": opacity .35s, translateY(.5rem -> 0) over .45s cubic-bezier(.2,.8,.2,1). dy in comp px
function inUp(Ls, at, dy, stagger) {
  if (!(Ls instanceof Array)) Ls = [Ls];
  for (var i = 0; i < Ls.length; i++) { var L = Ls[i], a = at + (stagger || 0) * i, p = T(L, "Position"), v = p.value, o = T(L, "Opacity"), d = dy === undefined ? 12 : dy;
    if (a > 0) o.setValueAtTime(0, 0);
    bake(o, Math.max(0, a), a + 0.35, function (t) { return 100 * cssEase((t - a) / 0.35); });
    if (d) { if (a > 0) p.setValueAtTime(0, [v[0], v[1] + d]); bake(p, Math.max(0, a), a + 0.45, function (t) { return [v[0], v[1] + d * (1 - bez((t - a) / 0.45))]; }); } }
  return Ls;
}
function fadeTo(Ls, at, to, dur) { if (!(Ls instanceof Array)) Ls = [Ls]; for (var i = 0; i < Ls.length; i++) { var o = T(Ls[i], "Opacity"), from = o.valueAtTime(at, false); o.setValueAtTime(fr(at), from); o.setValueAtTime(fr(at + (dur || 0.3)), to); } }
function colorTo(prop, at, col, dur) { var from = prop.valueAtTime(at, false); prop.setValueAtTime(fr(at), from); prop.setValueAtTime(fr(at + (dur || 0.25)), col); }
// change a text layer's colour/string at a moment (held)
function swapText(L, at, str, col) { var st = L.property("Source Text"), td = st.valueAtTime(Math.max(0, at - 1 / F), false); if (!st.numKeys) st.setValueAtTime(0, td); if (str !== null && str !== undefined) td.text = str; if (col) td.fillColor = col; st.setValueAtTime(fr(at), td); hold(st); }
// type in at the site's speed (Typed: 38 chars/s), with the green caret block while typing
function typeIn(c, L, at, cps, caretCol) {
  var st = L.property("Source Text"), td = st.value, full = td.text, size = td.fontSize, n = full.length, end = at + n / cps;
  for (var k = 0; k <= n; k++) { td.text = k ? full.substr(0, k) : " "; st.setValueAtTime(k ? fr(at + k / cps) : 0, td); } hold(st);
  if (caretCol) { var p = T(L, "Position").valueAtTime(end + 1, false), mono = td.font.indexOf("Mono") >= 0, cw = size * 0.5, ws = [];
    // measure each prefix on a scratch copy (Inter is proportional)
    var M = c.layers.addText(full), ms = M.property("Source Text"), md = ms.value; md.font = td.font; md.fontSize = size; md.tracking = td.tracking; md.justification = ParagraphJustification.LEFT_JUSTIFY;
    for (k = 0; k <= n; k++) { if (mono) { ws.push(monoW(k, size, td.tracking)); continue; } md.text = full.substr(0, k) || "."; ms.setValue(md); var r = M.sourceRectAtTime(0, false); ws.push(k ? r.left + r.width : 0); }
    M.remove();
    var car = bx(c, L.name + " caret", p[0], p[1] - size * 0.78, cw, size * 0.95, caretCol), cp = T(car, "Position");
    for (k = 0; k <= n; k++) cp.setValueAtTime(fr(at + k / cps), [p[0] + ws[k] + 2 + cw / 2, p[1] - size * 0.78 + size * 0.475]);
    hold(cp); span(car, fr(at), fr(end + 0.05)); }
  return end;
}
// count a number up (ease-out), formatted with commas and fixed decimals
function countUp(L, at, dur, to, dec, suffix) { var st = L.property("Source Text"), td = st.value;
  bake(st, Math.max(0, at), at + dur, function (t) { var v = to * rampC(t, at, dur); var s = v.toFixed(dec || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ","); td.text = s + (suffix || ""); return td; }); if (at > 0) { td.text = (0).toFixed(dec || 0) + (suffix || ""); st.setValueAtTime(0, td); } hold(st); }
// a little shake (the site's @keyframes jolt: -6, 5, -3 px over .35s), in comp px x S
function jolt(L, at) { var p = T(L, "Position"), v = p.valueAtTime(at, false); var ks = [[0, 0], [0.07, -9], [0.16, 7.5], [0.245, -4.5], [0.35, 0]]; for (var i = 0; i < ks.length; i++) p.setValueAtTime(fr(at + ks[i][0]), [v[0] + ks[i][1], v[1]]); }

// ---- site pieces -------------------------------------------------------------------------------------------
// .pill: Inter Medium 13px, padding .4rem .75rem, border #6b6b6b on ink. returns [box, text]
function pill(c, name, str, x, y) { var size = 13 * S, w = str.length * size * 0.56 + 2 * 12 * S, h = size * 1.2 + 2 * 6.4 * S;
  var t = tx(c, name, str, x + 12 * S, y + 6.4 * S + size * 0.98, size, PAPER, SANSM); var r = t.sourceRectAtTime(0, false); w = r.width + 24 * S;
  var b = bx(c, name + " box", x, y, w, h, INKC, MID, 1.5); b.moveAfter(t); return [b, t]; }
// a section header: optional pill, mono display title (one or two lines), soft body lines. returns all layers by role
function header(c, o) { var y = o.y || 150, out = { all: [] }, size = o.size || 80;
  if (o.pill) { out.pill = pill(c, "pill", o.pill, GX, y - 20); out.all = out.all.concat(out.pill); y += 70; }
  out.title = lines(c, "title", o.title, GX, y + size * 0.78, size, PAPER, MONOB, size * 1.02, -80); out.all = out.all.concat(out.title); y += o.title.length * size * 1.02 + 26;
  if (o.body) { out.body = lines(c, "body", o.body, GX + 2, y + 26, 26, SOFTC, SANS, 40); out.all = out.all.concat(out.body); }
  return out; }
// highlight behind words, the site's ==mark== (green bg, ink text). x, y = text baseline start
function mark(c, name, str, x, y, size, font) { var t = tx(c, name, str, x + 3, y, size, INKC, font || SANS); var r = t.sourceRectAtTime(0, false);
  var b = bx(c, name + " bg", x, y - size * 0.86, r.width + 6, size * 1.12, GREEN); b.moveAfter(t); return [b, t]; }
// a whole comp, cleared and rebuilt
function clip(name, dur) { var c = comp(name, W, H, dur); c.bgColor = INKC; bx(c, "ink", 0, 0, W, H, INKC); return c; }
// import a numbered PNG sequence once, by a stable name
function seq(name, dir) { var o = find(name); if (o) return o; var io = new ImportOptions(new File(ROOT + dir + "/f0000.png")); io.sequence = true; var it = app.project.importFile(io); it.name = name; return it; }
function still(name, rel) { var o = find(name); if (o) return o; var it = app.project.importFile(new ImportOptions(new File(ROOT + rel))); it.name = name; return it; }
// place footage by its top-left corner at a scale (100 = its own pixels)
function place(c, item, name, x, y, sc, at) { var L = c.layers.add(item); L.name = name; T(L, "Anchor Point").setValue([0, 0]); T(L, "Scale").setValue([sc, sc]); T(L, "Position").setValue([x, y]); if (at) L.startTime = at; return L; }

// The product page's feature block: pill, display title, body, dithered object on the right. Leaves at `out`
// like .work-texts .is-past (fade, rise 1.5rem). Returns the layers.
function featureIntro(c, o) {
  var p = pill(c, "pill", o.pill, GX, 300);
  var t1 = lines(c, "feature title", o.title, GX, 452, 96, PAPER, MONOB, 100, -75);
  var b1 = lines(c, "feature body", o.body, GX + 2, 452 + (o.title.length - 1) * 100 + 110, 27, SOFTC, SANS, 44);
  var sol = place(c, seq("SITE · solid " + o.solid, "footage/site/solid_" + o.solid), "dithered " + o.solid + " (site Solid)", 1080, 160, 70);
  inUp(p, 0.1); inUp(t1, 0.18, 24, 0.06); inUp(b1, 0.32, 18, 0.05); inUp(sol, 0.1, 0);
  var all = p.concat(t1, b1), out = o.out || 3.3;
  for (var i = 0; i < all.length; i++) { (function (L) { var P = T(L, "Position"), v = P.valueAtTime(out, false); bake(P, out, out + 0.45, function (t) { return [v[0], v[1] - 36 * bez((t - out) / 0.45)]; }); })(all[i]); }
  fadeTo(all, out, 0, 0.3); fadeTo(sol, out - 0.1, 0, 0.4);
  return all.concat([sol]);
}
// moves a packet along x(t) at y between a and b (baked), hidden outside
function packetAlong(c, name, y, a, b, fx) { var pk = checker(c, name, -15, -15, 30, 30, 9, PAPER, INKC, PAPER); T(pk, "Anchor Point").setValue([0, 0]);
  bake(T(pk, "Position"), a, b, function (t) { return [fx(t), y]; }); span(pk, a, b); return pk; }
function inOut3(u) { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
