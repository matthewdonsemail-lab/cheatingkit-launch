// 7. The rejection: both of us on the Discord call, Matt shares his screen with the email open. Slow zoom into the call,
// then into the shared screen; hard cuts across the email, each tighter; cuts between our faces, dead silent; then Matt.
// Same look as the invite: the Gmail is "chrome · gmail" from buildYC.jsx, copied and given the rejection.
// Run after buildFaces.jsx and buildYC.jsx.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/discord.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/takes.jsx"
var ZOOM = 3.2, LINE1 = ZOOM, LINE2 = 4.7, F1 = 5.9, F2 = 6.5, F3 = 7.1, F4 = 7.5, DROP = 7.9, DUR = Math.max(10.2, DROP + 0.5 + tkLen("mFuck"));   // runs until Matt's line has played out
var AR = "ArialMT", BK = [0, 0, 0];
var BODY = [["gm r1", "Thanks for interviewing with us for Log.", 215], ["gm r2", "Unfortunately, you were not accepted.", 240], ["gm r3", "We\u2019re unable to tell you why.", 264], ["gm r4", "\u2014YC", 288]];
app.beginUndoGroup("Rejection");
// --- the email: the invite's Gmail, with the rejection in it
var old = find("chrome · gmail · rejection"); if (old) old.remove();
var R = find("chrome · gmail").duplicate(); R.name = "chrome · gmail · rejection";
var fs = 0, drop = /^(gm (p1|p2|p3|link|link line|luck|yc)|highlight|site|url 1|tab on 220)/;
for (var i = R.numLayers; i >= 1; i--) { var L = R.layer(i); if (L.name === "gm p1") fs = L.property("Source Text").value.fontSize; }
var seenTab = false;
for (i = R.numLayers; i >= 1; i--) { L = R.layer(i); if (drop.test(L.name) || (L.name === "tab CheatingKit220" && !seenTab && (seenTab = true))) { L.remove(); continue; }
  var o = T(L, "Opacity"); while (o.numKeys) o.removeKey(1); if (L.enabled) o.setValue(100); }
function retext(n, s) { for (var j = 1; j <= R.numLayers; j++) if (R.layer(j).name === n) { var st = R.layer(j).property("Source Text"), d = st.value; d.text = s; st.setValue(d); } }
retext("gm date", "9:56 AM (2 minutes ago)"); retext("gm count", "1 of 31");
K = 2; DX = 0; DY = 118 * K;
for (i = 0; i < BODY.length; i++) { var b = text(R, BODY[i][0], BODY[i][1], 246, BODY[i][2], 20, BK, AR), st = b.property("Source Text"), d = st.value; d.fontSize = fs; st.setValue(d); }
// --- Matt's desktop with Chrome on the email: what he shares
DX = DY = 0; var WS = 0.84, WX = 960, WY = 512; function gx(x) { return WX + (x - 960) * WS; } function gy(y) { return WY + (y - 554) * WS; }
var S = comp("shared screen · rejection", 3840, 2160, DUR + 0.5); deskBase(S, "Mon 21 Dec  9:58 AM", ["Chrome", "File", "Edit", "View", "History", "Bookmarks", "Window", "Help"]);
shadow(S, "chrome", WX, WY, 1920 * WS, 1052 * WS); pane(S, R, "chrome", WX, WY, 1920 * WS, 1052 * WS, 1920, 1108, WS / 2, 14);
pointer(S, [[0, 1180, 700], [DUR, 1180, 700]], 1.25);
// --- the call, both cameras, Matt's screen shared
var aMatt = avatar("Matt", "footage/matt_laptop.jpg", 0.519, 0.36, 2.0), aMan = avatar("Mandeep", "footage/mandeep_laptop.jpg", 0.487, 0.3, 2.3), WIDE = [tkCam("Matt · rejection call", 1920, 1080, DUR + 0.5, FIT_M, [tm("14_46_00"), 46, 56], []), tkCam("Mandeep · rejection call", 1920, 1080, DUR + 0.5, FIT_D, [td("17_23_46_05"), 16, 30], [])];
K = 2; DX = 0; DY = -218; var C = comp("discord share · ui", 3840, 2160, DUR + 0.5); C.bgColor = DC.base; discord(C, 1080, true, aMatt, aMan, WIDE, S);
for (i = 0; i < 3; i++) dot(C, "light " + i, 24 + i * 25, 129, 15, [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]][i]);
K = 1; DX = DY = 0; var CD = discordDesk("mac · discord share", C, DUR + 0.5, "Mon 21 Dec  9:59 AM"); K = 1; DX = DY = 0;
// where the shared screen sits on the desktop (from discord.jsx's share layout and discordDesk's window)
var SX = 960 + (1195 * 2 - 1920) * 0.40625, SY = 488, SW = 1190 * 2 * 0.40625;   // SY measured on the render
// --- our faces, lit by the email, with it reflected on them
// the faces: the rejection takes (takes.jsx), reading the email in silence; Matt's line lands just after the drop
var SAY = DROP + 0.5, REJ = { Matt: tkCam("Matt · rejection", 1920, 1080, DUR + 0.5, CLOSE_M, [tm("14_46_00"), 56, 80], [[SAY, "mFuck"]]), Mandeep: tkCam("Mandeep · rejection", 1920, 1080, DUR + 0.5, CLOSE_D, [td("17_23_46_05"), 16, 60], []) };
function look(n, ev) { var c = comp("looking · " + n + " · rejection", 1920, 1080, DUR + 0.5), f = c.layers.add(REJ[n]); f.name = "face"; T(f, "Scale").expression = "var s=106+1.2*time;[s,s]";
  var e = f.property("Effects").addProperty("ec.color.exposure"), q = null; for (var y = 1; y <= e.numProperties && !q; y++) { var z = e.property(y); if (z.name === "Exposure") q = z; else if (z.property && z.property("Exposure")) q = z.property("Exposure"); } q.setValue(ev);
  try { f.property("Effects").addProperty("ADBE HUE SATURATION").property("Master Saturation").setValue(-30); } catch (e2) {}
  var r = c.layers.add(S); r.name = "email reflected"; r.blendingMode = BlendingMode.SCREEN; T(r, "Anchor Point").setValue([gx(600) * 2, gy(360) * 2]); T(r, "Position").setValue([960, 430]); T(r, "Scale").setValue([-113, 113]); T(r, "Opacity").setValue(15); r.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(2.5); return c; }
var LMt = look("Matt", 0), LMd = look("Mandeep", -0.2);
// --- the cut
var M = comp("REJECT · master", 1920, 1080, DUR); M.bgColor = [0, 0, 0];
var call = M.layers.add(CD); call.name = "the call"; call.outPoint = LINE1;
film(call, [[0, LINE1, [960, 540, 1920], [SX, SY, SW * 1.06]]]);
var em = M.layers.add(S); em.name = "the email"; em.inPoint = LINE1; em.outPoint = F1;
var y2 = gy(240 + 118), y3 = gy(264 + 118), x0 = gx(246);
film(em, [[LINE1, LINE2, [x0 + 71, y2, 200], [x0 + 71, y2, 178]], [LINE2, F1, [x0 + 55, y3, 140], [x0 + 55, y3, 122]]]);
function put(c, n, a, b, s0, s1) { var L = M.layers.add(c); L.name = n; L.inPoint = a; L.outPoint = b; T(L, "Position").setValue([960, 540]); var z = T(L, "Scale"); z.setValueAtTime(a, [s0, s0]); z.setValueAtTime(b, [s1, s1]); return L; }
put(LMt, "matt, silent", F1, F2, 100, 102); put(LMd, "mandeep, silent", F2, F3, 104, 106); put(LMt, "matt, closer", F3, F4, 112, 114); put(LMd, "mandeep, closer", F4, DROP, 118, 120);
put(LMt, "matt: i don't give a fuck", DROP, DUR, 108, 104);
exposure(M, "exposure ramp", ramp([LINE1, LINE2, F1, DROP]));
tkVox(M, "rejection", [[SAY, "mFuck"]]);
var vg = rect(M, "soft edges", 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); T(vg, "Opacity").setValue(55); vg.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(190);
app.endUndoGroup(); writeLn("rejection built: shared screen at " + SX.toFixed(0) + "," + SY.toFixed(0) + " w " + SW.toFixed(0) + ", gmail body size " + fs);
