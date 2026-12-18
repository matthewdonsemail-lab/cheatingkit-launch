// Both on a Discord call, then an exposure cut to each face: Claude's screen reflected on it, replies and errors popping up all over the screen.
// Drop the shouting webcam clips into "FACE · Matt shouting" and "FACE · Mandeep shouting" (face in the middle).
// Run after buildClaudeCode.jsx (uses its UI and cards).
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/discord.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/takes.jsx"
// after the call it whips between the two faces, each stay shorter (frames, Matt first) and closer (camera distance) than the last
// timed to the takes (takes.jsx): the call runs as long as Mandeep's "Claude, please do it"; whip 1 is Matt's "JUST DO IT!", 2 Mandeep's
// "Don't shout at it!", 3 "I PAID $200 FOR IT!", then the whips speed up into both shouting "CLAUDE!" on the last one
function LEAD(k) { return tkPre(k) - TK_PRE; }   // a line's lead-in beyond the old 0.25 s: start it that much earlier so its first word lands on its cut
function tkFr(k) { return Math.round(tkTight(k) * F); }   // whips keep the tight timing; the sound runs on under the next shot
var CUT = tkTight("mdPlease") - 0.1, STAY = [tkFr("mJust"), tkFr("mdShout"), tkFr("mPaid"), 22, 16, 12, 9, 8, Math.round(Math.max(tkLen("mClaude"), tkLen("mdClaude")) * F) + 4]   /* the last face holds until both "CLAUDE!"s ring out */, NEAR = [2020, 1900, 1760, 1620, 1490, 1370, 1260, 1170, 1090], WHIP_OUT = 3, WHIP_IN = 5;
var SEG = [], total = 0; for (var g = 0; g < STAY.length; g++) { SEG.push([total / F, (total + STAY[g]) / F, NEAR[g]]); total += STAY[g]; }
var SHOT = total / F, DUR = CUT + SHOT, REPLY = ["As a large language model,", "I'm unable to fulfill this request."];
var FACE_LIGHT = { Matt: -0.6, Mandeep: -0.9 };   // the real takes (the photos sat at -2.5 and -3)
var ORANGE = [0.851, 0.467, 0.341], RED = [0.93, 0.36, 0.33];
app.beginUndoGroup("Faces");
K = 1; DX = DY = 0;
function face(n, bg, skin) { var c = comp("FACE · " + n, 1920, 1080, DUR); rect(c, "wall", 960, 540, 1920, 1080, bg); rect(c, "shoulders", 960, 1120, 1250, 480, [bg[0] * 0.45, bg[1] * 0.45, bg[2] * 0.5], null, 220);
  rect(c, "head", 960, 520, 520, 690, skin, null, 260); var dk = [skin[0] * 0.3, skin[1] * 0.3, skin[2] * 0.35]; dot(c, "eye l", 850, 450, 54, dk); dot(c, "eye r", 1070, 450, 54, dk);
  var m = rect(c, "mouth", 960, 690, 170, 130, dk, null, 62); T(m, "Scale").expression = "[100,70+45*Math.abs(Math.sin(time*9))]"; text(c, "label", n, 960, 70, 34, WHITE, FONTB, "c"); return c; }
// close-ups, with the face on (960, 480), and the same cameras wide for the call tiles
function close(n, rel, fx, fy, s) { var c = comp("FACE · " + n + " close", 1920, 1080, 20), L = c.layers.add(foot(rel)); L.name = rel.split("/").pop(); T(L, "Anchor Point").setValue([fx * L.source.width, fy * L.source.height]); T(L, "Position").setValue([960, 480]); T(L, "Scale").setValue([s, s]); return c; }
function wide(n, rel) { var c = comp("FACE · " + n + " call", 1920, 1080, 20); cover(c, rel, 1920, 1080, 0.5, 0.5, 1); return c; }
// the cameras: Matt and Mandeep's meltdown takes. Matt's close-ups run in shot time (master - CUT); Mandeep's are shot 2 s on (shot(..., 2.0))
var FACES = [tkCam("Matt · meltdown close", 1920, 1080, SHOT + 3, CLOSE_M, [tm("14_38_44"), 124, 131], [[SEG[0][0] - LEAD("mJust"), "mJust"], [SEG[2][0] - LEAD("mPaid"), "mPaid"], [SEG[8][0] - LEAD("mClaude"), "mClaude"]]),
  tkCam("Mandeep · meltdown close", 1920, 1080, SHOT + 3, CLOSE_D, [td("17_23_38_43"), 40, 60], [[2.0 + SEG[1][0] - LEAD("mdShout"), "mdShout"], [2.0 + SEG[8][0] - LEAD("mdClaude"), "mdClaude"]])];
var WIDE = [tkCam("Matt · meltdown call", 1920, 1080, CUT + 0.5, FIT_M, [tm("14_38_44"), 40, 52], []), tkCam("Mandeep · meltdown call", 1920, 1080, CUT + 0.5, FIT_D, [td("17_23_38_43"), 100, 112], [[0, "mdPlease"]])];
var UI = find("claude code · ui"), CY = find("error · cyber"), LL = find("reply · llm"), UN = find("error · unable");

// ---------- the Discord call ----------
// Discord full screen, the video call from the recording with both cameras on
var aMatt = avatar("Matt", "footage/matt_laptop.jpg", 0.519, 0.36, 2.0), aMan = avatar("Mandeep", "footage/mandeep_laptop.jpg", 0.487, 0.3, 2.3);
K = 2; DX = 0; DY = -218; var C = comp("discord call · ui", 3840, 2160, CUT + 0.2); C.bgColor = DC.base; discord(C, 1080, true, aMatt, aMan, WIDE);
var fl = [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]]; for (var i = 0; i < 3; i++) dot(C, "light " + i, 24 + i * 25, 129, 15, fl[i]);

K = 1; DX = DY = 0;
var CD = discordDesk("mac · discord call", C, CUT + 0.2, "Thu 17 Dec  2:24 PM"); K = 1; DX = DY = 0;
// ---------- one face shot ----------
function shot(n, src, offset, dir) {
  var c = comp("face shot · " + n, 1920, 1080, SHOT); c.bgColor = [0, 0, 0];
  var f = c.layers.add(src); f.name = "face"; f.startTime = -offset; f.inPoint = 0; f.outPoint = SHOT; f.threeDLayer = true; T(f, "Position").setValue([960, 470, 0]); T(f, "Scale").setValue([122, 122, 122]);
  // FACE_LIGHT: the CRT glow lifts everything, so the face sits dark, lit by the screen. Raise it if real footage is too dark.
  var fe = f.property("Effects").addProperty("ec.color.exposure"), fv = null; for (var y = 1; y <= fe.numProperties && !fv; y++) { var yq = fe.property(y); if (yq.name === "Exposure") fv = yq; else if (yq.property && yq.property("Exposure")) fv = yq.property("Exposure"); } fv.setValue(FACE_LIGHT[n]);
  var hs = f.property("Effects").addProperty("ADBE HUE SATURATION"); try { hs.property("Master Saturation").setValue(-38); } catch (e) {}
  // the glow of the monitor on the face, then the screen itself, mirrored as a reflection
  var gl = rect(c, "screen light", 960, 560, 900, 620, ORANGE, null, 300); gl.threeDLayer = true; gl.blendingMode = BlendingMode.SCREEN; gl.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(220); T(gl, "Opacity").expression = "11+4*Math.sin(time*13)";
  var rf = c.layers.add(UI); rf.name = "reflection · claude typing"; rf.startTime = -offset; rf.inPoint = 0; rf.outPoint = SHOT; rf.threeDLayer = true; rf.blendingMode = BlendingMode.SCREEN; T(rf, "Anchor Point").setValue([1850, 1190, 0]); T(rf, "Position").setValue([960, 410, -30]); T(rf, "Scale").setValue([-50, 50, 50]); T(rf, "Opacity").setValue(80);
  var lv = rf.property("Effects").addProperty("ADBE Easy Levels2"); try { lv.property("Input Black").setValue(0.24); lv.property("Input White").setValue(0.8); } catch (e) {}
  var bg = rf.property("Effects").addProperty("ec.distort.bulge"); bg.property("Horizontal Radius").setValue(900); bg.property("Vertical Radius").setValue(800); bg.property("Bulge Center").setValue([1850, 1190]); bg.property("Bulge Height").setValue(0.9);
  // the pile, as in Facebook4.webm: each card is full size in 3 frames, overshoots, settles, and the next one lands on top of it, until the space round the face is full
  function pop(L, at, x, y, size, rot, i) { var tau = "var q=Math.max(0,time-" + at.toFixed(3) + ");"; L.inPoint = at; L.outPoint = SHOT; try { L.collapseTransformation = true; } catch (e) {}
    T(L, "Position").expression = tau + "var k=Math.exp(-7*q);[" + x + "+" + ((960 - x) * 0.16).toFixed(1) + "*k," + y + "+" + ((540 - y) * 0.16).toFixed(1) + "*k]";
    T(L, "Scale").expression = tau + "var s=" + size + "*(1-Math.exp(-12*q)*Math.cos(20*q))*(1+0.02*q);[s,s]"; T(L, "Rotation").expression = tau + rot + "+7*Math.exp(-5*q)*Math.sin(24*q)+0.9*Math.sin(time*7+" + i + ")"; }
  function shade(x, y, w, h, at, i, size, rot) { var S = rect(c, "shadow " + (i + 1), 0, 0, w, h, [0, 0, 0], null, 40); S.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(60); pop(S, at, x + 8, y + 14, size, rot, i); T(S, "Opacity").setValue(75); }
  // [x, y, size, tilt, card]. Kept in from the edges: the spherize pushes them out
  var SPOTS = [[480, 290, 40, -2, CY], [1450, 770, 42, 2, CY], [1440, 290, 39, 2, LL], [480, 790, 40, -1, UN], [410, 430, 38, 1, LL], [1510, 620, 40, -2, CY], [570, 400, 34, 2, CY], [1385, 430, 36, -1, UN], [430, 640, 42, -2, CY], [1530, 440, 36, 2, CY], [590, 250, 33, 1, UN],
    [1340, 680, 35, -2, LL], [580, 560, 33, -1, LL], [1340, 250, 34, 1, CY], [400, 260, 36, -2, CY], [1430, 550, 38, 1, LL], [390, 820, 38, 2, LL], [1540, 840, 38, -1, CY], [600, 700, 34, 2, CY], [1550, 260, 36, -2, CY], [470, 510, 40, 1, CY], [1370, 850, 37, 2, UN],
    // these keep coming until the cut, closing in on the face
    [600, 330, 38, -2, CY], [1330, 600, 38, 2, CY], [520, 660, 40, 1, LL], [1400, 340, 40, -1, CY], [610, 800, 38, 2, CY], [1310, 420, 36, 1, UN], [450, 360, 40, -1, CY], [1440, 700, 42, -2, CY], [640, 480, 35, 2, LL], [1300, 300, 37, -2, CY], [560, 250, 40, 1, CY], [1290, 740, 38, 1, LL], [630, 620, 37, -2, CY], [1480, 480, 42, 2, CY], [430, 560, 42, 1, UN], [1280, 520, 36, -1, CY],
    [700, 260, 40, -2, CY], [1230, 840, 42, 2, CY], [560, 440, 42, 1, LL], [1350, 480, 42, -1, CY], [690, 720, 40, 2, CY], [1240, 330, 40, -2, UN], [1210, 620, 42, 1, CY], [700, 430, 42, -1, CY], [800, 230, 42, 2, LL], [1120, 730, 44, -2, CY], [780, 590, 44, 1, CY], [1130, 400, 46, -1, CY], [930, 300, 48, 2, CY], [960, 560, 54, -2, CY]], at = 0.45;
  for (i = 0; i < SPOTS.length && at < SHOT - 0.05; i++) { var sp = SPOTS[i], cx = dir > 0 ? sp[0] : 1920 - sp[0]; shade(cx, sp[1], sp[4].width * 0.96, sp[4].height * 0.94, at, i, sp[2], dir * sp[3]); var L = c.layers.add(sp[4]); L.name = "pop " + (i + 1); pop(L, at, cx, sp[1], sp[2], dir * sp[3], i); at += Math.max(0.067, 0.2 - i * 0.0031); }
  writeLn(n + ": " + i + " of " + SPOTS.length + " warnings, next would be at " + at.toFixed(2) + " of " + SHOT);
  // always pushing in
  cam3(c, "cam push", 0, SHOT, 10, function (u, t) { var k = 0; while (k < SEG.length - 1 && t >= SEG[k][1] - 0.001) k++; var w = Math.min(1, (t - SEG[k][0]) / (SEG[k][1] - SEG[k][0])), z = SEG[k][2]; return [960, 540 - 70 * (2020 - z) / 930, z - (90 + 3 * STAY[k]) * w, dir * (4 - 8 * u), 2 - 3 * u]; });
  return c; }
var A = shot("Matt", FACES[0], 0, 1), B = shot("Mandeep", FACES[1], 2.0, -1);

// ---------- together ----------
var M = comp("FACES · master", 1920, 1080, DUR); M.bgColor = [0, 0, 0];
function put(c, n, a, b) { var L = M.layers.add(c); L.name = n; L.startTime = a; L.inPoint = a; L.outPoint = b; return L; }
// handheld shake that grows from a tremor to violent over the whole run. amp in px, seed keeps layers out of step
function shakeOn(L, x, y, gain, seed) { var h = "var p=Math.max(0,Math.min(1,(time-" + CUT.toFixed(3) + ")/" + SHOT.toFixed(3) + "));var a=" + gain + "*(4+46*Math.pow(p,1.7));";
  T(L, "Position").expression = h + "[" + x + "+a*(Math.sin(time*43+" + seed + ")+0.6*Math.sin(time*71+" + seed * 2 + "))/1.6," + y + "+a*0.8*(Math.sin(time*49+" + seed * 3 + ")+0.6*Math.sin(time*79+" + seed + "))/1.6]";
  T(L, "Rotation").expression = h + "a*0.045*Math.sin(time*37+" + seed + ")"; }
function shakeAt(t, seed) { var a = 0.6 * (4 + 46 * Math.pow(Math.max(0, Math.min(1, (t - CUT) / SHOT)), 1.7)); return [a * (Math.sin(t * 43 + seed) + 0.6 * Math.sin(t * 71 + seed * 2)) / 1.6, a * 0.8 * (Math.sin(t * 49 + seed * 3) + 0.6 * Math.sin(t * 79 + seed)) / 1.6]; }
// the whip: motion tile (mirrored) throws the picture sideways and directional blur smears it, out of one face and into the next
function whip(L, k) { var a = CUT + SEG[k][0], b = CUT + SEG[k][1], way = k % 2 ? -1 : 1, wi = STAY[k] < 13 ? 3 : WHIP_IN, wo = STAY[k] < 13 ? 2 : WHIP_OUT, e = L.property("Effects").addProperty("ADBE Tile"); e.property("Mirror Edges").setValue(1); e.property("Output Width").setValue(125); e.property("Output Height").setValue(125); var bl = L.property("Effects").addProperty("ADBE Motion Blur"); bl.property("Direction").setValue(90);
  var tc = e.property("Tile Center"), bv = bl.property("Blur Length"), q, f, u; tc.setValueAtTime(a, [960, 540]); bv.setValueAtTime(a, 0);
  if (k > 0) for (f = 0; f <= wi; f++) { u = f / wi; q = Math.pow(1 - u, 2.4); tc.setValueAtTime(a + f / F, [960 - way * 1500 * q, 540]); bv.setValueAtTime(a + f / F, 260 * Math.pow(1 - u, 1.6)); }
  if (k < SEG.length - 1) for (f = 0; f <= wo; f++) { u = f / wo; q = Math.pow(u, 2); tc.setValueAtTime(b + (f - wo) / F, [960 - way * 1500 * q, 540]); bv.setValueAtTime(b + (f - wo) / F, 260 * u); } }
for (g = SEG.length - 1; g >= 0; g--) { var fl2 = M.layers.add(g % 2 ? B : A); fl2.name = "face shot " + (g + 1) + (g % 2 ? " Mandeep" : " Matt"); fl2.startTime = CUT; fl2.inPoint = CUT + SEG[g][0]; fl2.outPoint = CUT + SEG[g][1]; whip(fl2, g); shakeOn(fl2, 960, 540, 1, g); }
var dl = put(CD, "call", 0, CUT); try { dl.collapseTransformation = true; } catch (e) {}
// the call only pushes in slowly; the exposure ramp does the cut to Matt's face
var sc = T(dl, "Scale"); T(dl, "Anchor Point").setValue([1920, 1080]); T(dl, "Position").setValue([960, 540]); sc.setValueAtTime(0, [50, 50]); sc.setValueAtTime(CUT, [51.5, 51.5]);

// ---------- the input and the reply, giant, over everything ----------
// Each is one long strip. The camera rides the caret, so the text runs through the top or bottom of the screen while the faces whip behind it
var ASK = "reverse engineer this app", SAY = "As a large language model, I'm unable to fulfill this request.", SZ = 190, RIDE = 1500;
function big(n, str, isReply, at, cps, y, out) {
  K = 1; DX = DY = 0; var life = (out ? out + 0.45 : SHOT) - at, c = comp("BIG · " + n, 7000, 420, life + 0.1), f = isReply ? SERIF : FONT, x0 = isReply ? 330 : 130, w = [0], k;
  for (k = 1; k <= str.length; k++) { var m = text(c, "m", str.substr(0, k), 0, 0, SZ, INK, f), q = m.sourceRectAtTime(0, false); w.push(q.left + q.width); m.remove(); }
  var W = x0 + w[str.length] + 170; T(rect(c, "panel", W / 2, 210, W - 24, 330, isReply ? [0.16, 0.15, 0.14] : [0.1, 0.1, 0.1], null, 70), "Opacity").setValue(66); rect(c, "panel edge", W / 2, 210, W - 24, 330, null, isReply ? ORANGE : [0.6, 0.58, 0.54], 70, 7);
  if (isReply) { var mk = c.layers.add(foot("assets/claude.svg")); mk.name = "claude mark"; T(mk, "Position").setValue([190, 210]); T(mk, "Scale").setValue([17000 / mk.source.width, 17000 / mk.source.width]); T(mk, "Rotation").expression = "time*120"; }
  var tx = text(c, "text", str, x0, 275, SZ, INK, f), end = typeOn(tx, 0.12, cps), cr = rect(c, "caret", x0, 210, 14, 210, ORANGE), cp = T(cr, "Position");
  for (k = 0; k <= str.length; k++) cp.setValueAtTime(k ? 0.12 + k / cps : 0, [x0 + w[k] + 26, 210]); hold(cp);
  var sh = rect(M, "big shadow · " + n, 0, 0, W, 350, [0, 0, 0], null, 80), L = M.layers.add(c); sh.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(90); T(sh, "Opacity").setValue(62); L.name = "big · " + n; L.blendingMode = BlendingMode.SCREEN; L.startTime = CUT + at; try { L.collapseTransformation = true; } catch (e) {}
  T(L, "Anchor Point").setValue([0, 210]); T(L, "Scale").setValue([84, 84]); T(sh, "Scale").setValue([84, 84]); var side = y < 540 ? -1 : 1, px = 230, P = T(L, "Position"), Q = T(sh, "Position");
  for (var fr = 0; fr <= Math.round(life * F); fr++) { var t = fr / F, nc = Math.max(0, Math.min(str.length, (t - 0.12) * cps)), lo = Math.floor(nc), cx = x0 + w[lo] + (lo < str.length ? (w[lo + 1] - w[lo]) * (nc - lo) : 0), want = Math.min(230, RIDE - cx * 0.84); px += (want - px) * 0.55;
    var go = out && t > out - at ? (t - (out - at)) / 0.4 : 0, x = px - (W + 400) * go * go, yy = y + side * 420 * Math.exp(-11 * t) * Math.cos(15 * t); var sk = shakeAt(CUT + at + t, at * 7); x += sk[0]; yy += sk[1]; P.setValueAtTime(CUT + at + t, [x, yy]); Q.setValueAtTime(CUT + at + t, [x + W * 0.42, yy + 22]); }
  L.inPoint = sh.inPoint = CUT + at; L.outPoint = sh.outPoint = Math.min(DUR, CUT + at + life); return CUT + at + end; }
var TOP = 298, LOW = 782;
big("input", ASK, false, 0.2, 21, TOP, 1.9); big("reply 1", SAY, true, 1.5, 32, LOW, 3.65);
big("reply 2", SAY, true, 3.2, 44, TOP, 4.85); big("reply 3", SAY, true, 4.45, 60, LOW, 5.7);
big("reply 4", SAY, true, 5.3, 75, TOP, 0); big("reply 5", SAY, true, 5.9, 90, LOW, 0);

// ---------- hard cuts between the whips: tight on one part of the face, closer every time ----------
// Only the face is zoomed. The responses keep their size, sit round it at different depths and land in their places during the cut.
// [first frame, frames, part of the face, 1 = focus on the responses in front and let the face go soft]
var PART = { eyes: [[960, 400], [960, 405]], mouth: [[975, 660], [965, 615]], eye: [[860, 400], [1045, 402]], hand: [[975, 660], [1440, 900]] };
var HARD = [[22, 9, "eyes", 0], [40, 9, "mouth", 0], [66, 8, "eyes", 0], [78, 7, "hand", 0], [86, 6, "mouth", 1], [104, 6, "mouth", 0], [110, 5, "eyes", 1], [115, 6, "eye", 0], [132, 5, "eyes", 0], [137, 4, "eye", 1], [141, 4, "mouth", 0],
  [152, 5, "mouth", 0], [157, 4, "eye", 0], [168, 5, "eye", 0], [179, 4, "mouth", 0], [188, 3, "eyes", 0], [197, 4, "eye", 0], [201, 4, "mouth", 0]];
// places round the frame: [x, y, size on screen, depth (minus = towards us), tilt]
var ROUND = [[420, 285, 33, 60, -3], [1480, 800, 36, -120, 3], [1500, 290, 33, 140, 3], [400, 800, 36, -60, -2], [345, 545, 46, -620, 2], [1560, 545, 30, 260, -2], [1290, 900, 48, -680, -3], [640, 215, 28, 320, 2], [1270, 205, 44, -560, 2], [640, 890, 30, 200, 3], [400, 410, 28, 380, -2], [1530, 670, 28, 340, 2]], KIND = [CY, LL, CY, UN, CY, LL, CY, LL];
for (var hc = 0; hc < HARD.length; hc++) { var hd = HARD[hc], h0 = hd[0] / F, len = hd[1] / F, sn = 0; while (sn < SEG.length - 1 && h0 >= SEG[sn][1] - 0.001) sn++;
  var who = sn % 2, pr = h0 / SHOT, zo = 175 + 190 * pr, near = hd[3], hn = "cut " + (hc + 1) + " · " + (who ? "Mandeep " : "Matt ") + hd[2], cc = comp(hn, 1920, 1080, len + 0.1); cc.bgColor = [0, 0, 0];
  var fc = cc.layers.add(FACES[who]); fc.name = "face"; fc.threeDLayer = true; T(fc, "Anchor Point").setValue([PART[hd[2]][who][0], PART[hd[2]][who][1], 0]); T(fc, "Position").setValue([960, 540, 0]); T(fc, "Scale").setValue([zo, zo, zo]);
  var he = fc.property("Effects").addProperty("ec.color.exposure"); for (var hy = 1; hy <= he.numProperties; hy++) { var hq = he.property(hy), lv2 = who ? -4.1 : -3.1; if (hq.name === "Exposure") hq.setValue(lv2); else if (hq.property && hq.property("Exposure")) hq.property("Exposure").setValue(lv2); }
  var hu = fc.property("Effects").addProperty("ADBE HUE SATURATION"); try { hu.property("Master Saturation").setValue(-30); } catch (e) {}
  var gl2 = rect(cc, "screen light", 960, 540, 1300, 800, ORANGE, null, 300); gl2.blendingMode = BlendingMode.SCREEN; gl2.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(260); T(gl2, "Opacity").setValue(12);
  var count = Math.min(ROUND.length, 6 + Math.round(5 * pr)), pre = len < 0.15 ? 0.045 : 0.015;
  for (i = 0; i < count; i++) { var ro = ROUND[i], fx = (1600 + ro[3]) / 1600, rx0 = who ? 1920 - ro[0] : ro[0], wx = 960 + (rx0 - 960) * fx, wy = 540 + (ro[1] - 540) * fx, rs = ro[2] * fx, L = cc.layers.add(KIND[(i + hc) % KIND.length]); L.name = "response " + (i + 1); L.threeDLayer = true; var le = L.property("Effects").addProperty("ADBE Easy Levels2"); try { le.property("Input Black").setValue(0.2); } catch (e) {} L.blendingMode = BlendingMode.SCREEN;
    var tq = "var q=Math.max(0,time+" + pre + "-" + (i * Math.min(0.018, len / 18)).toFixed(4) + ");";
    var pl = rect(cc, "plate " + (i + 1), 0, 0, L.source.width * 0.97, L.source.height * 0.95, [0, 0, 0], null, 40); pl.moveAfter(L); pl.threeDLayer = true; T(pl, "Opacity").setValue(58);
    T(L, "Position").expression = tq + "var k=Math.exp(-15*q);[" + wx.toFixed(1) + "+" + ((960 - wx) * 0.45).toFixed(1) + "*k," + wy.toFixed(1) + "+" + ((540 - wy) * 0.45).toFixed(1) + "*k," + ro[3] + "+500*k]";
    T(L, "Scale").expression = tq + "var s=" + rs.toFixed(2) + "*(1-Math.exp(-17*q)*Math.cos(24*q));[s,s,s]"; var rz2 = T(L, "Z Rotation") || T(L, "Rotation"); rz2.expression = tq + (who ? -ro[4] : ro[4]) + "+9*Math.exp(-8*q)*Math.sin(26*q)+Math.sin(time*9+" + i + ")"; T(pl, "Position").expression = T(L, "Position").expression; T(pl, "Scale").expression = T(L, "Scale").expression; (T(pl, "Z Rotation") || T(pl, "Rotation")).expression = rz2.expression; }
  var cm = cam3(cc, "cam push", 0, len + 0.1, 26, function (u) { return [960, 540, 1600 - 110 * u, (who ? -1 : 1) * (2.5 - 4 * u), 0]; }), fo = cm.property("Camera Options").property("Focus Distance");
  if (near) for (var nf = 0; nf <= Math.round((len + 0.1) * F); nf++) fo.setValueAtTime(nf / F, 980 - 110 * nf / Math.round((len + 0.1) * F));
  var H = M.layers.add(cc); H.name = "face shot hard " + hn; H.startTime = CUT + h0; H.inPoint = CUT + h0; H.outPoint = CUT + h0 + len; T(H, "Scale").setValue([106, 106]); shakeOn(H, 960, 540, 1.1, hc + 20); }
// last, so the curve and the CRT sit over everything, the giant text included
// a flash up to each close-up cut and back down after it, in and out. Shorter cuts get a shorter, softer one so they never stay white
var RAMP = ramp([CUT]); RAMP = RAMP.substr(0, RAMP.length - 1);
for (hc = 0; hc < HARD.length; hc++) for (var io = 0; io < 2; io++) { var ct = CUT + (HARD[hc][0] + (io ? HARD[hc][1] : 0)) / F, sf = Math.min(1, HARD[hc][1] / 8), up = (0.05 + 0.05 * sf).toFixed(3), dn = (0.07 + 0.09 * sf).toFixed(3), am = ((io ? 0.9 : 1.5) * (0.65 + 0.35 * sf)).toFixed(2); ct = ct.toFixed(3);
  RAMP += "if(time<" + ct + "-0.005&&time>" + ct + "-" + up + "){a=Math.max(a," + am + "*Math.pow((time-" + ct + "+" + up + ")/" + up + ",2));}if(time>=" + ct + "-0.005&&time<" + ct + "+" + dn + "){a=Math.max(a," + am + "*Math.pow(1-Math.max(0,time-" + ct + ")/" + dn + ",2));}"; }
exposure(M, "ramp cut", RAMP + "a"); var sp = adj(M, "spherize").property("Effects").addProperty("ec.distort.spherize"); sp.property("Center of Sphere").setValue([1100, 650]); var sr = sp.property("Radius"); sr.setValueAtTime(0, 0); sr.setValueAtTime(CUT - 0.034, 0); sr.setValueAtTime(CUT, 1500); sr.setValueAtTime(DUR, 1250);
tkVox(M, "meltdown", [[0, "mdPlease"], [CUT + SEG[0][0] - LEAD("mJust"), "mJust"], [CUT + SEG[1][0] - LEAD("mdShout"), "mdShout"], [CUT + SEG[2][0] - LEAD("mPaid"), "mPaid"], [CUT + SEG[8][0] - LEAD("mClaude"), "mClaude"], [CUT + SEG[8][0] - LEAD("mdClaude"), "mdClaude"]]);
app.endUndoGroup(); writeLn("faces built, " + DUR.toFixed(2) + " s");
