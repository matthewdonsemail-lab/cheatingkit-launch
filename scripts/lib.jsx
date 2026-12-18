var ROOT = "C:/Users/0/Videos/launch/relate/claudeCode/", F = 30;
var INK = [0.98, 0.976, 0.961], SOFT = [0.61, 0.60, 0.565], WHITE = [1, 1, 1], BLACK = [0.07, 0.07, 0.08];
var FONT = "Satoshi-Medium", FONTB = "Satoshi-Bold", SERIF = "Georgia", MONO = "JetBrainsMono-Regular";
var K = 1, DX = 0, DY = 0;   // layout px -> comp px
function find(n) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name === n) return app.project.item(i); return null; }
function foot(rel) { var n = rel.split("/").pop(), o = find(n); return o || app.project.importFile(new ImportOptions(new File(ROOT + rel))); }
function T(L, n) { return L.property("Transform").property(n); }
function comp(n, w, h, d) { var o = find(n); if (o) o.remove(); return app.project.items.addComp(n, w, h, 1, d, F); }
function P2(x, y) { return [x * K + DX, y * K + DY]; }
function contents(L) { return L.property("Contents").addProperty("ADBE Vector Group").property("Contents"); }
function paint(C, fill, stroke, sw) {
  if (stroke) { var s = C.addProperty("ADBE Vector Graphic - Stroke"); s.property("Color").setValue(stroke); s.property("Stroke Width").setValue((sw || 2) * K); try { s.property("Line Cap").setValue(2); s.property("Line Join").setValue(2); } catch (e) {} }
  if (fill) { var f = C.addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(fill); }
}
// x, y are the centre
function rect(c, name, x, y, w, h, fill, stroke, r, sw) { var L = c.layers.addShape(); L.name = name; var C = contents(L), rc = C.addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w * K, h * K]); rc.property("Roundness").setValue((r || 0) * K); paint(C, fill, stroke, sw); T(L, "Position").setValue(P2(x, y)); return L; }
function dot(c, name, x, y, d, fill, stroke, sw) { var L = c.layers.addShape(); L.name = name; var C = contents(L); C.addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([d * K, d * K]); paint(C, fill, stroke, sw); T(L, "Position").setValue(P2(x, y)); return L; }
function path(c, name, pts, x, y, fill, stroke, sw, closed) { var L = c.layers.addShape(); L.name = name; var C = contents(L);
  for (var i = 0; i < pts.length; i++) { var p = C.addProperty("ADBE Vector Shape - Group"), s = new Shape(), v = []; for (var j = 0; j < pts[i].length; j++) v.push([pts[i][j][0] * K, pts[i][j][1] * K]); s.vertices = v; s.closed = !!closed; p.property("Path").setValue(s); }
  paint(C, fill, stroke, sw); T(L, "Position").setValue(P2(x, y)); return L; }
function text(c, name, str, x, y, size, col, font, just) { var L = c.layers.addText(str); L.name = name; var st = L.property("Source Text"), td = st.value; td.fontSize = size * K; td.fillColor = col; td.applyFill = true; td.applyStroke = false; td.font = font || FONT;
  td.justification = just === "c" ? ParagraphJustification.CENTER_JUSTIFY : just === "r" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY; st.setValue(td); T(L, "Position").setValue(P2(x, y)); return L; }
function hold(p) { for (var q = 1; q <= p.numKeys; q++) p.setInterpolationTypeAtKey(q, KeyframeInterpolationType.HOLD); }
function span(Ls, a, b) { if (!(Ls instanceof Array)) Ls = [Ls]; for (var i = 0; i < Ls.length; i++) { var o = T(Ls[i], "Opacity"); o.setValueAtTime(0, a <= 0 ? 100 : 0); if (a > 0) o.setValueAtTime(a, 100); if (b) o.setValueAtTime(b, 0); hold(o); } return Ls; }
function typeOn(L, at, cps) { var st = L.property("Source Text"), td = st.value, full = td.text; for (var k = 0; k <= full.length; k++) { td.text = k ? full.substr(0, k) : " "; st.setValueAtTime(k ? at + k / cps : 0, td); } hold(st); return at + full.length / cps; }
function press(L, t) { var s = T(L, "Scale"); s.setValueAtTime(t - 0.08, [100, 100]); s.setValueAtTime(t, [90, 90]); s.setValueAtTime(t + 0.12, [100, 100]); }
// the mac pointer: tip at the position. keys: [time, x, y]
function pointer(c, keys, size) { var z = size || 1, pts = [[0, 0], [0, 21], [4.9, 16.6], [8.2, 24], [11.7, 22.5], [8.5, 15.2], [15, 15.2]]; for (var i = 0; i < pts.length; i++) pts[i] = [pts[i][0] * z, pts[i][1] * z];
  var L = path(c, "pointer", [pts], 0, 0, [0, 0, 0], WHITE, 2.2 * z, true), p = T(L, "Position"); for (i = 0; i < keys.length; i++) p.setValueAtTime(keys[i][0], P2(keys[i][1], keys[i][2]));
  for (i = 1; i <= p.numKeys; i++) { try { p.setTemporalEaseAtKey(i, [new KeyframeEase(0, 75)], [new KeyframeEase(0, 75)]); } catch (e) {} } return L; }
function adj(c, n, w, h) { var l = c.layers.addShape(); l.name = n; var C = contents(l); C.addProperty("ADBE Vector Shape - Rect").property("Size").setValue([(w || 1920) + 280, (h || 1080) + 220]); C.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(WHITE); T(l, "Position").setValue([(w || 1920) / 2, (h || 1080) / 2]); l.adjustmentLayer = true; return l; }
// the white exposure flash on a cut: off (it read as a glitch on every cut). Pass keep = true for a flash that is the point (the reveal hit)
var FLASH = false;
function exposure(c, name, expr, keep) { if (!FLASH && !keep) return null; var ex = adj(c, name).property("Effects").addProperty("ec.color.exposure"), ev = null; for (var i = 1; i <= ex.numProperties && !ev; i++) { var q = ex.property(i); if (q.name === "Exposure") ev = q; else if (q.property && q.property("Exposure")) ev = q.property("Exposure"); } ev.expression = expr; }
function ramp(cuts) { var s = "var a=0;"; for (var i = 0; i < cuts.length; i++) { var c = cuts[i].toFixed(3); s += "if(time<" + c + "&&time>" + c + "-0.16){a=1.6*Math.pow(2,10*((time-" + c + "+0.16)/0.16-1));}if(time>=" + c + "&&time<" + c + "+0.2){a=1.6*Math.pow(1-(time-" + c + ")/0.2,3);}"; } return s + "a"; }
function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
function out4(u) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 4); }
function cam3(s3, name, a, b, aperture, fn) {   // fn(u, t) -> [x, y, distance, yaw, pitch]
  var c = s3.layers.addCamera(name, [960, 540]), o = c.property("Camera Options"); o.property("Zoom").setValue(1600); o.property("Depth of Field").setValue(1); o.property("Blur Level").setValue(100); o.property("Aperture").setValue(aperture);
  for (var f = Math.round(a * F); f <= Math.round(b * F); f++) { var t = f / F, v = fn(Math.min(1, (t - a) / (b - a)), t), ry = v[3] * Math.PI / 180, rx = v[4] * Math.PI / 180, d = v[2];
    T(c, "Point of Interest").setValueAtTime(t, [v[0], v[1], 0]); T(c, "Position").setValueAtTime(t, [v[0] + d * Math.sin(ry) * Math.cos(rx), v[1] + d * Math.sin(rx), -d * Math.cos(ry) * Math.cos(rx)]); o.property("Focus Distance").setValueAtTime(t, d); }
  c.inPoint = a; c.outPoint = b; return c; }
// a photo (or clip) filling a w x h box in a K=1 comp: fx, fy = the point to centre on (0-1), zoom 1 = just covers
function cover(c, rel, w, h, fx, fy, zoom) { var L = c.layers.add(foot(rel)), iw = L.source.width, ih = L.source.height, s = Math.max(w / iw, h / ih) * (zoom || 1);
  var hw = w / 2 / s, hh = h / 2 / s, x = Math.max(hw, Math.min(iw - hw, fx * iw)), y = Math.max(hh, Math.min(ih - hh, fy * ih)); L.name = rel.split("/").pop(); T(L, "Anchor Point").setValue([x, y]); T(L, "Position").setValue([w / 2, h / 2]); T(L, "Scale").setValue([s * 100, s * 100]); return L; }
// a comp, photo or logo cut to a rounded box (x, y = centre). r = w / 2 makes a circle
function masked(c, src, name, x, y, w, h, r) { var L = c.layers.add(src); L.name = name; T(L, "Position").setValue(P2(x, y)); var s = Math.max(w / src.width, h / src.height) * K * 100; T(L, "Scale").setValue([s, s]);
  var m = rect(c, name + " shape", x, y, w, h, WHITE, null, r); m.moveBefore(L); L.setTrackMatte ? L.setTrackMatte(m, TrackMatteType.ALPHA) : L.trackMatteType = TrackMatteType.ALPHA; m.enabled = false; return L; }
function icon(c, rel, name, x, y, size) { var L = c.layers.add(foot("assets/" + rel)); L.name = name; T(L, "Position").setValue(P2(x, y)); var s = size * K * 100 / L.source.width; T(L, "Scale").setValue([s, s]); return L; }
function logo(c, n, name, x, y, size) { return n === "finder" ? icon(c, "logos/finder.png", name, x, y, size * 1.24) : masked(c, foot("assets/logos/" + n + ".png"), name, x, y, size, size, size * 0.225); }
function avatar(n, rel, fx, fy, zoom) { var nm = "AVATAR · " + n, o = find(nm); if (o) return o; var c = comp(nm, 320, 320, 20); cover(c, rel, 320, 320, fx, fy, zoom); return c; }
