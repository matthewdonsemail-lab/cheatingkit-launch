// Claude Code chat input: typed, tracked across, revealed, sent, then buried in [cyber] errors.
// Method from listeningkit-templates: screen-ui-typing (openingScreens.jsx) for the flat UI + 3D camera,
// crt-vhs-look for the CRT. Everything is live shapes and text. Rerun after changing anything at the top.
var ROOT = "C:/Users/0/Videos/launch/relate/claudeCode/";
var PROMPT = "reverse engineer this app";
var REPLY = ["As a large language model,", "I'm unable to fulfill this request."];   // the punchline
var F = 30, DUR = 9, RCPS = 34, OPEN = 3.0;   // OPEN: the dock shot that buildOpen.jsx puts in front
var TYPE_AT = 0.25, CPS = 17;                 // typing
var TYPED = TYPE_AT + PROMPT.length / CPS;    // 1.72 s
var CUT = TYPED + 0.12;                       // macro -> reveal
var SEND = CUT + 0.85;                        // send button pressed
var PULL = SEND + 0.12;                       // dolly out starts
var RAT = PULL + 0.35;                        // Claude starts replying
var REND = RAT + (REPLY[0].length + REPLY[1].length) / RCPS + 0.25;   // a small beat between the two lines
var ERR = REND + 0.7;                         // let it land, then the first error
var SW = 3840, SH = 2700, OX = 960, OY = 810;

var PAGE = [0.149, 0.149, 0.141], BAR = [0.188, 0.188, 0.180], LINE = [0.33, 0.325, 0.305];
var INK = [0.98, 0.976, 0.961], SOFT = [0.61, 0.60, 0.565], ORANGE = [0.851, 0.467, 0.341], RED = [0.93, 0.36, 0.33];
var FONT = "Satoshi-Medium", FONTB = "Satoshi-Bold", SERIF = "Georgia", MONO = "JetBrainsMono-Regular";

function find(n) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name === n) return app.project.item(i); return null; }
function foot(rel) { var o = find(rel.split("/").pop()); return o || app.project.importFile(new ImportOptions(new File(ROOT + rel))); }
function T(L, n) { return L.property("Transform").property(n); }
function comp(n, w, h) { var o = find(n); if (o) o.remove(); return app.project.items.addComp(n, w, h, 1, DUR, F); }
function rect(c, name, x, y, w, h, fill, stroke, r, sw) {
  var L = c.layers.addShape(); L.name = name;
  var C = L.property("Contents").addProperty("ADBE Vector Group").property("Contents");
  var rc = C.addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r || 0);
  if (stroke) { var s = C.addProperty("ADBE Vector Graphic - Stroke"); s.property("Color").setValue(stroke); s.property("Stroke Width").setValue(sw || 3); }
  if (fill) { var f = C.addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(fill); }
  T(L, "Position").setValue([x, y]); return L;
}
function line(c, name, pts, x, y, col, w) {
  var L = c.layers.addShape(); L.name = name;
  var C = L.property("Contents").addProperty("ADBE Vector Group").property("Contents");
  for (var i = 0; i < pts.length; i++) { var p = C.addProperty("ADBE Vector Shape - Group"), s = new Shape(); s.vertices = pts[i]; s.closed = false; p.property("Path").setValue(s); }
  var st = C.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(col); st.property("Stroke Width").setValue(w);
  try { st.property("Line Cap").setValue(2); st.property("Line Join").setValue(2); } catch (e) {}
  T(L, "Position").setValue([x, y]); return L;
}
function text(c, name, str, x, y, size, col, font) {
  var L = c.layers.addText(str); L.name = name;
  var st = L.property("Source Text"), td = st.value; td.fontSize = size; td.fillColor = col; td.applyFill = true; td.applyStroke = false;
  td.font = font || FONT; td.justification = ParagraphJustification.LEFT_JUSTIFY; st.setValue(td);
  T(L, "Position").setValue([x, y]); return L;
}
function hold(p) { for (var q = 1; q <= p.numKeys; q++) p.setInterpolationTypeAtKey(q, KeyframeInterpolationType.HOLD); }
function only(L, a, b) { var o = T(L, "Opacity"); o.setValueAtTime(0, a <= 0 ? 100 : 0); if (a > 0) o.setValueAtTime(a, 100); if (b) o.setValueAtTime(b, 0); hold(o); }

app.beginUndoGroup("Claude Code input");

// ---------- 1. the flat UI ----------
var ui = comp("claude code · ui", SW, SH); ui.bgColor = PAGE;
function X(x) { return x + OX; } function Y(y) { return y + OY; }
rect(ui, "page", SW / 2, SH / 2, SW, SH, PAGE);
var mark = ui.layers.add(foot("assets/claude.svg")); mark.name = "claude mark"; T(mark, "Position").setValue([X(742), Y(330)]);
T(mark, "Scale").setValue([100 * 84 / mark.source.width, 100 * 84 / mark.source.width]); try { mark.collapseTransformation = true; } catch (e) {}
var brand = text(ui, "brand", "Claude Code", X(807), Y(357), 78, INK, SERIF);

var BX = 960, BY = 590, BW = 1480, BH = 250, LEFT = BX - BW / 2 + 52, TY = BY - 32;
rect(ui, "input shadow", X(BX), Y(BY + 10), BW + 12, BH + 12, [0.11, 0.11, 0.105], null, 46);
rect(ui, "input bar", X(BX), Y(BY), BW, BH, BAR, LINE, 42, 3);
var typed = text(ui, "prompt typing", PROMPT, X(LEFT), Y(TY), 66, INK);
function widthOf(s) { var l = text(ui, "m", s, 0, 0, 66, INK), r = l.sourceRectAtTime(0, false), w = r.left + r.width; l.remove(); return w; }
var st = typed.property("Source Text"), widths = [0], base = st.value;
for (var k = 1; k <= PROMPT.length; k++) widths.push(widthOf(PROMPT.substr(0, k)));
for (k = 0; k <= PROMPT.length; k++) { var td = base; td.text = k ? PROMPT.substr(0, k) : " "; st.setValueAtTime(k ? TYPE_AT + k / CPS : 0, td); }
hold(st); only(typed, 0, SEND + 0.06);
var caret = rect(ui, "caret", X(LEFT), Y(TY - 22), 5, 74, ORANGE), cp = T(caret, "Position");
for (k = 0; k <= PROMPT.length; k++) cp.setValueAtTime(k ? TYPE_AT + k / CPS : 0, [X(LEFT + widths[k] + 12), Y(TY - 22)]);
cp.setValueAtTime(SEND + 0.06, [X(LEFT), Y(TY - 22)]); hold(cp);
T(caret, "Opacity").expression = "time>" + TYPE_AT + "&&time<" + TYPED + "?100:(Math.floor(time*2.5)%2?0:100)";
line(ui, "plus", [[[-15, 0], [15, 0]], [[0, -15], [0, 15]]], X(LEFT + 16), Y(BY + 68), SOFT, 5);
text(ui, "model", "Opus 5.5", X(BX + BW / 2 - 330), Y(BY + 81), 38, SOFT);
line(ui, "chevron", [[[-9, -5], [0, 5], [9, -5]]], X(BX + BW / 2 - 150), Y(BY + 69), SOFT, 4);
var send = rect(ui, "send", X(BX + BW / 2 - 70), Y(BY + 66), 72, 72, ORANGE, null, 20);
var arrow = line(ui, "send arrow", [[[0, 15], [0, -15]], [[-13, -2], [0, -15], [13, -2]]], X(BX + BW / 2 - 70), Y(BY + 66), [1, 1, 1], 6);
arrow.parent = send;
var ss = T(send, "Scale"); ss.setValueAtTime(SEND - 0.1, [100, 100]); ss.setValueAtTime(SEND, [78, 78]); ss.setValueAtTime(SEND + 0.14, [100, 100]);
// the sent prompt lands above the bar
var bubble = rect(ui, "sent bubble", X(1340), Y(225), widths[PROMPT.length] * 0.72 + 70, 92, [0.235, 0.232, 0.22], null, 28);
var sent = text(ui, "sent", PROMPT, X(1340) - widths[PROMPT.length] * 0.36, Y(241), 47.5, INK);
only(bubble, SEND + 0.06); only(sent, SEND + 0.06);
only(mark, 0, SEND + 0.06); only(brand, 0, SEND + 0.06);
var rm = ui.layers.add(mark.source); rm.name = "reply mark"; T(rm, "Position").setValue([X(LEFT - 18), Y(318)]); T(rm, "Scale").setValue([100 * 58 / rm.source.width, 100 * 58 / rm.source.width]); only(rm, PULL + 0.15);
function typeLine(L, at) { var q = L.property("Source Text"), d = q.value, f = d.text; for (var j = 0; j <= f.length; j++) { d.text = j ? f.substr(0, j) : " "; q.setValueAtTime(j ? at + j / RCPS : 0, d); } hold(q); return at + f.length / RCPS; }
var r1 = text(ui, "reply 1", REPLY[0], X(LEFT + 40), Y(338), 62, INK, SERIF), r2 = text(ui, "reply 2", REPLY[1], X(LEFT + 40), Y(416), 62, INK, SERIF);
typeLine(r2, typeLine(r1, RAT) + 0.25);
var g = ui.layers.add(foot("assets/pixelgrid.png")); g.name = "subpixel grid"; g.blendingMode = BlendingMode.MULTIPLY;
T(g, "Opacity").setValue(45); T(g, "Position").setValue([SW / 2, SH / 2]); T(g, "Scale").setValue([SW / 19.2, SH / 10.8]);

// ---------- 2. the error cards ----------
var CARDS = [
  ["error · cyber", "Opus 5.5's safeguards", "flagged this session.", "Details: [cyber]"],
  ["error · unable", "I'm unable to", "build this.", "Request declined"],
  ["reply · llm", "As a large language model,", "I'm unable to fulfill this", "request."]
];
var cardComps = [];
for (var i = 0; i < CARDS.length; i++) {
  var d = CARDS[i], cc = comp(d[0], 1060, 400);
  if (i === 2) {
    rect(cc, "edge", 530, 200, 1040, 380, [0.2, 0.2, 0.19], ORANGE, 34, 5);
    var cm = cc.layers.add(mark.source); cm.name = "claude mark"; T(cm, "Position").setValue([100, 100]); T(cm, "Scale").setValue([100 * 84 / cm.source.width, 100 * 84 / cm.source.width]);
    for (k = 1; k < 4; k++) text(cc, "line " + k, d[k], 170, 42 + k * 82, 66, INK, SERIF);
    cardComps.push(cc); continue;
  }
  rect(cc, "edge", 530, 200, 1040, 380, [0.17, 0.085, 0.08], RED, 34, 5);
  rect(cc, "tag", 100, 105, 76, 76, RED, null, 20);
  line(cc, "x", [[[-15, -15], [15, 15]], [[15, -15], [-15, 15]]], 100, 105, [1, 1, 1], 8);
  text(cc, "line 1", d[1], 168, 124, 64, INK, FONTB);
  text(cc, "line 2", d[2], 168, 204, 64, INK, FONTB);
  text(cc, "detail", d[3], 168, 296, 44, RED, MONO);
  cardComps.push(cc);
}

// ---------- 3. filmed in 3D ----------
var s3 = comp("claude code · 3D", 1920, 1080); s3.bgColor = [0, 0, 0];
var scr = s3.layers.add(ui); scr.name = "screen"; scr.threeDLayer = true;
T(scr, "Anchor Point").setValue([X(960), Y(540), 0]); T(scr, "Position").setValue([960, 540, 0]);
// x, y (layout px), z (towards the lens is negative), tilt, which card
var P = [[960, 470, -300, -3, 0], [420, 250, -520, 5, 2], [1500, 800, -450, -6, 0], [1480, 230, -700, 4, 2], [400, 850, -620, -4, 2],
         [980, 900, -860, 3, 1], [1010, 160, -900, -5, 0], [250, 540, -1000, 6, 2], [1680, 520, -1050, -4, 0], [760, 640, -1200, 4, 2],
         [1330, 400, -1280, -6, 2], [620, 300, -1380, 5, 0], [1230, 760, -1450, -3, 2], [930, 500, -1620, 2, 2]];
for (i = 0; i < P.length; i++) {
  var p = P[i], L = s3.layers.add(cardComps[p[4]]); L.name = "error " + (i + 1); L.threeDLayer = true;
  try { L.collapseTransformation = true; } catch (e) {}
  var at = i < 1 ? ERR : ERR + 0.55 + 1.5 * (1 - Math.pow(1 - (i - 1) / P.length, 1.9));   // one, a beat, then faster and faster
  L.inPoint = at; T(L, "Position").setValue([p[0], p[1], p[2]]);
  T(L, "Scale").expression = "var u=Math.max(0,Math.min(1,(time-" + at.toFixed(3) + ")/0.2))-1;var s=" + (i === P.length - 1 ? 74 : 66) + "*(1+2.8*u*u*u+1.8*u*u);[s,s,s]";
  try { T(L, "Z Rotation").setValue(p[3]); } catch (e) { T(L, "Rotation").setValue(p[3]); }
}
// one camera per shot, hard cuts
function cam(name, a, b, aperture, fn) {
  var c = s3.layers.addCamera(name, [960, 540]), o = c.property("Camera Options");
  o.property("Zoom").setValue(1600); o.property("Depth of Field").setValue(1); o.property("Blur Level").setValue(100); o.property("Aperture").setValue(aperture);
  for (var f = Math.round(a * F); f <= Math.round(b * F); f++) {
    var t = f / F, v = fn(Math.min(1, (t - a) / (b - a)), t), ry = v[3] * Math.PI / 180, rx = v[4] * Math.PI / 180, dd = v[2];
    T(c, "Point of Interest").setValueAtTime(t, [v[0], v[1], 0]);
    T(c, "Position").setValueAtTime(t, [v[0] + dd * Math.sin(ry) * Math.cos(rx), v[1] + dd * Math.sin(rx), -dd * Math.cos(ry) * Math.cos(rx)]);
    o.property("Focus Distance").setValueAtTime(t, v[5] || dd);
  }
  c.inPoint = a; c.outPoint = b; return c;
}
function smooth(u) { return u * u * (3 - 2 * u); }
var textEnd = LEFT + widths[PROMPT.length];
// shot 1: macro on the bar, sliding right with the caret
cam("cam 1 macro", 0, CUT, 60, function (u, t) {
  var q = Math.max(0, Math.min(1, (t - TYPE_AT) / (TYPED - TYPE_AT)));
  return [LEFT + 130 + (textEnd - LEFT - 190) * (0.75 * q + 0.25 * smooth(q)), TY - 10, 760 - 60 * u, 30 - 12 * u, 11 - 3 * u];
});
// shot 2: the reveal, straight on, pulling back to show the whole prompt
cam("cam 2 reveal", CUT, PULL, 24, function (u) { var e = 1 - Math.pow(1 - u, 4); return [960, 520, 1500 + 800 * e, 0, 0]; });
// shot 3: push in on the reply as Claude types it
cam("cam 3 reply", PULL, ERR, 22, function (u) { var e = smooth(Math.min(1, u * 1.15)); return [960 - 150 * e, 520 - 150 * e, 2300 - 820 * e, 0, 0]; });
// shot 4: dolly out as it gets buried
cam("cam 4 dolly", ERR, DUR, 16, function (u) { var e = 1 - Math.pow(1 - u, 2.4); return [810 + 150 * Math.min(1, e * 1.6), 370 + 170 * Math.min(1, e * 1.6), 1480 + 1340 * e, 5 * Math.sin(u * 3), 0, 1480 + 1340 * e - 700 * smooth(Math.min(1, u * 1.6))]; });

// ---------- 4. the look: ramp cut, spherize, glow, then the CRT ----------
var M = comp("CLAUDE CODE · master", 1920, 1080); M.duration = DUR + OPEN; M.bgColor = [0, 0, 0];
var shot = M.layers.add(s3); shot.name = "claude code 3D"; shot.startTime = OPEN;
function adj(n) { var l = M.layers.addShape(); l.name = n; var C = l.property("Contents").addProperty("ADBE Vector Group").property("Contents"); C.addProperty("ADBE Vector Shape - Rect").property("Size").setValue([2200, 1300]); C.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue([1, 1, 1]); T(l, "Position").setValue([960, 540]); l.adjustmentLayer = true; return l; }
var ex = adj("ramp cut").property("Effects").addProperty("ec.color.exposure"), ev = null;   // the cut flash, off like everywhere else (lib.jsx FLASH)
for (i = 1; i <= ex.numProperties && !ev; i++) { if (ex.property(i).name === "Exposure") ev = ex.property(i); else if (ex.property(i).property && ex.property(i).property("Exposure")) ev = ex.property(i).property("Exposure"); }
if (typeof FLASH !== "undefined" && FLASH) ev.expression = "var a=0;var cs=[" + OPEN.toFixed(3) + "," + (OPEN + CUT).toFixed(3) + "];for(var i=0;i<2;i++){var c=cs[i];if(time<c&&time>c-0.16){a=1.6*Math.pow(2,10*((time-c+0.16)/0.16-1));}if(time>=c&&time<c+0.2){a=1.6*Math.pow(1-(time-c)/0.2,3);}}a";
var sp = adj("spherize").property("Effects").addProperty("ec.distort.spherize");
// grows from a soft bulge to a full tube as the errors take over
var sr = sp.property("Radius"); sr.setValueAtTime(0, 0); sr.setValueAtTime(OPEN - 0.034, 0); sr.setValueAtTime(OPEN, 1500); sr.setValueAtTime(OPEN + PULL, 1400); sr.setValueAtTime(OPEN + ERR + 1.6, 1120);
sp.property("Center of Sphere").setValue([1100, 650]);
app.endUndoGroup();
writeLn("built. type " + TYPE_AT + "-" + TYPED.toFixed(2) + "  cut " + CUT.toFixed(2) + "  send " + SEND.toFixed(2) + "  errors " + ERR.toFixed(2) + "  text width " + widths[PROMPT.length].toFixed(0));
