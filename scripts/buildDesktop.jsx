// The opening: everything happens on Matt's Mac, cut like the MISSING trailer (reference/missing.mp4).
// Each FACE comp holds one photo from footage/. Swap the file for a video clip there and every window updates.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/discord.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/takes.jsx"
// FaceTime is timed to the recorded lines (takes.jsx): F1 Matt, F2 Mandeep, F3 Matt, F4 Mandeep, F5 Matt; everything after moves by X
var ACCEPT = 1.5, CALL = 2.1, F1 = CALL, F2 = F1 + tkLen("ft1"), F3 = F2 + tkLen("ftLog") + 0.15, F4 = F3 + tkLen("ft2"), F5 = F4 + tkLen("ftAI") + 0.05, MAIL = F5 + tkLen("ft3") + 0.1, X = MAIL - 4.5;
var MAC = 5.7 + X, CLICK = 6.9 + X, DISC = 7.3 + X, SENT = 9.1 + X, ZOOM = 9.5 + X, CLOCK = 10.4 + X, ASLEEP = 13.0 + X, JOIN = 17.0 + X, DUR = JOIN + tkLen("int1") + 1.6;
var GREEN = [0.2, 0.78, 0.35], REDB = [1, 0.27, 0.23], BLUE = [0.04, 0.48, 1], ZBLUE = [0.05, 0.36, 0.95], GLASS = [0.16, 0.14, 0.2], LITE = [0.97, 0.97, 0.98], GREY = [0.45, 0.45, 0.48];
app.beginUndoGroup("Desktop");
K = 1; DX = DY = 0;
function face(n, bg, skin, asleep) { var c = comp("FACE · " + n, 1280, 800, DUR); rect(c, "wall", 640, 400, 1280, 800, bg); dot(c, "lamp", 1080, 190, 420, [bg[0] + 0.07, bg[1] + 0.06, bg[2] + 0.05]);
  var b = rect(c, "shoulders", 640, 800, 760, 420, [bg[0] * 0.45, bg[1] * 0.45, bg[2] * 0.5], null, 190), h = rect(c, "head", 640, 390, 280, 370, skin, null, 140);
  if (asleep) { h.parent = b; T(b, "Rotation").setValue(9); T(b, "Position").expression = "[640,815+10*Math.sin(time*2.2)]"; text(c, "z", "z z z", 850, 250, 84, WHITE, FONTB); }
  text(c, "label", n, 640, 90, 38, WHITE, FONTB, "c"); return c; }
function camera(n, rel, w, h, fx, fy, zoom) { var c = comp("FACE · " + n, w, h, DUR); cover(c, rel, w, h, fx, fy, zoom); return c; }
// the cameras: the takes from the call (takes.jsx), at desktop time. FaceTime: Mandeep's camera fills the phone window,
// Matt's sits under the ringing call and in the corner. Zoom: waiting, asleep, then awake when the interviewer joins.
var MCAM = tkCam("Matt · FaceTime", 1280, 720, DUR, FIT_M, [tm("14_23_08"), 8, 20], [[F1, "ft1"], [F3, "ft2"], [F5, "ft3"]]);
var pMan = tkCam("Mandeep · FaceTime", 1120, 1560, DUR, { fx: 0.5, fy: 0.4, zoom: 1 }, [td("17_23_22_41"), 36, 56], [[F2, "ftLog"], [F4, "ftAI"]]);
var fMan = null, mRing = MCAM, mPip = MCAM;
function zoomCam(n, file, parts) { var c = comp("CAM · " + n, 1280, 800, DUR); c.bgColor = [0, 0, 0]; for (var i = 0; i < parts.length; i++) { var e = parts[i]; tkClip(c, file, e[0], e[1], e[1] + (e[2] - e[0]), n.indexOf("Matt") >= 0 ? FIT_M : FIT_D, false); } return c; }
var fMattZ = zoomCam("Matt · Zoom", tm("14_29_14"), [[ZOOM, 30, ASLEEP], [ASLEEP, 92 - (JOIN - ASLEEP), JOIN], [JOIN, 95.3, DUR]]), fManZ = zoomCam("Mandeep · Zoom", td("17_23_29_20"), [[ZOOM, 0, ASLEEP], [ASLEEP, 71.5 - (JOIN - ASLEEP), JOIN], [JOIN, 71.5, DUR]]);
var fMattS = fMattZ, fManS = fManZ, fMatt = fMattZ; fMan = fManZ;
// the interviewer: Matt's interviewer takes for now (a made-up face goes over it later)
var fInt = tkCam("Interviewer · Zoom", 1280, 800, DUR, FIT_M, [tm("14_35_06"), 56, 70], [[JOIN + 0.5, "int1"]]);
K = 2;
var D = comp("mac · desktop", 3840, 2160, DUR); D.bgColor = [0.3, 0.15, 0.5];
function video(src, name, x, y, w, h, r) { var L = D.layers.add(src); L.name = name; T(L, "Position").setValue(P2(x, y)); var s = Math.max(w / src.width, h / src.height) * K * 100; T(L, "Scale").setValue([s, s]);
  var m = rect(D, name + " shape", x, y, w, h, WHITE, null, r); m.moveBefore(L); L.setTrackMatte ? L.setTrackMatte(m, TrackMatteType.ALPHA) : L.trackMatteType = TrackMatteType.ALPHA; m.enabled = false; return L; }
function win(n, x, y, w, h, col, dark) { var L = [rect(D, n + " shadow", x, y + 14, w + 26, h + 26, [0.06, 0.03, 0.1], null, 26), rect(D, n, x, y, w, h, col, dark ? [0.3, 0.3, 0.33] : [0.8, 0.8, 0.82], 14, 1)]; T(L[0], "Opacity").setValue(70); var sb = L[0].property("Effects").addProperty("ADBE Gaussian Blur 2"); sb.property("Blurriness").setValue(70);
  var tl = [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]]; for (var i = 0; i < 3; i++) L.push(dot(D, n + " light " + i, x - w / 2 + 24 + i * 21, y - h / 2 + 22, 13, tl[i])); return L; }
// wallpaper
rect(D, "wallpaper", 960, 540, 1920, 1080, [0.36, 0.17, 0.62]);
var w1 = path(D, "wallpaper wave 1", [[[-1100, -700], [1100, -700], [1100, -120], [300, 60], [-420, -220], [-1100, 180]]], 960, 540, [0.86, 0.42, 0.66], null, 0, true), w2 = path(D, "wallpaper wave 2", [[[-1100, 700], [1100, 700], [1100, 120], [420, 330], [-260, 110], [-1100, 420]]], 960, 540, [0.2, 0.11, 0.43], null, 0, true);
var bl = adj(D, "wallpaper blur", 3840, 2160).property("Effects").addProperty("ADBE Gaussian Blur 2"); try { bl.property("Blurriness").setValue(150); bl.property("Repeat Edge Pixels").setValue(1); } catch (e) {}
// menu bar, folders, dock
var mb = rect(D, "menu bar", 960, -86, 2300, 228, [0.12, 0.07, 0.2]); T(mb, "Opacity").setValue(55);
icon(D, "logos/apple_white.svg", "apple", 26, 14, 17); var menus = ["Finder", "File", "Edit", "View", "Go", "Window", "Help"], mx = 50; for (var i = 0; i < menus.length; i++) { text(D, "menu " + menus[i], menus[i], mx, 20, 15, WHITE, i ? FONT : FONTB); mx += menus[i].length * 8.2 + 24; }
// the clock, one layer per digit so nothing jumps sideways. It runs 3:00 to 3:47 in the CLOCK shot, faster and faster
text(D, "clock date", "Thu 17 Dec", 1824, 20, 15, WHITE, FONT, "r"); text(D, "clock pm", "PM", 1890, 20, 15, WHITE, FONT, "r"); text(D, "clock colon", ":", 1842, 19, 15, WHITE, FONT, "c");
var ck = [text(D, "clock hour", "2", 1835.5, 20, 15, WHITE, FONT, "c"), text(D, "clock tens", "5", 1849, 20, 15, WHITE, FONT, "c"), text(D, "clock ones", "8", 1858, 20, 15, WHITE, FONT, "c")], RUN = CLOCK + 0.45, STOP = ASLEEP - 0.4;
function minuteAt(t) { if (t < DISC) return 178; if (t < ZOOM) return 179; if (t < RUN) return 180; return 180 + Math.min(47, 1 + Math.floor(46 * Math.pow(Math.min(1, (t - RUN) / (STOP - RUN)), 2.6) + 0.001)); }
for (var d = 0; d < 3; d++) { var st = ck[d].property("Source Text"), td = st.value, was = ""; for (var f = 0; f < DUR * F; f++) { var mn = minuteAt(f / F + 0.001), dg = String([Math.floor(mn / 60), Math.floor(mn % 60 / 10), mn % 10][d]); if (dg !== was) { td.text = dg; st.setValueAtTime(f / F, td); was = dg; } } hold(st); }
var fo = ["launch video", "cheatingkit", "log", "invoices"]; for (i = 0; i < fo.length; i++) { rect(D, "folder tab " + i, 1848, 228 + i * 112, 30, 12, [0.32, 0.68, 0.93], null, 4); rect(D, "folder " + i, 1862, 254 + i * 112, 66, 48, [0.42, 0.77, 0.98], null, 7); text(D, "folder name " + i, fo[i], 1862, 298 + i * 112, 14, WHITE, FONTB, "c"); }
var dk = rect(D, "dock", 960, 1026, 520, 84, [0.75, 0.68, 0.85], WHITE, 22, 1); T(dk, "Opacity").setValue(38);
var ic = [[0.1, 0.55, 0.98], GREEN, [0.15, 0.6, 1], [0.345, 0.396, 0.949], ZBLUE, [0.851, 0.467, 0.341]]; var apps = ["finder", "facetime", "mail", "discord", "zoom", "claude"]; for (i = 0; i < 6; i++) logo(D, apps[i], "app " + apps[i], 750 + i * 84, 1026, 62);

// --- the mess on the desktop, as in MISSING: windows piled behind the call
var PAPER = [0.98, 0.98, 0.98], TAB = [0.87, 0.87, 0.89];
win("terminal", 190, 360, 480, 520, [0.08, 0.08, 0.09], 1); var tx = ["~ % claude", "Opus 5.5", "", "> fix the landing page"]; for (i = 0; i < tx.length; i++) if (tx[i]) text(D, "terminal " + i, tx[i], 20, 170 + i * 34, 19, i === 1 ? [0.85, 0.47, 0.34] : [0.8, 0.8, 0.8], MONO);
win("notes", 170, 830, 560, 380, [0.96, 0.96, 0.95]); var nx = ["Launch video", "FaceTime, then the Zoom interview.", "Buy Claude. It says no.", "We lose our minds."]; for (i = 0; i < nx.length; i++) text(D, "notes " + i, nx[i], 40, 710 + i * 42, i ? 21 : 27, i ? GREY : BLACK, i ? FONT : FONTB);
var L_BROWSER = win("browser", 690, 470, 900, 820, PAPER); rect(D, "browser tabs", 690, 82, 898, 44, TAB, null, 0);   // square corners on the browser
for (var sq = 0; sq < 2; sq++) L_BROWSER[sq].property("Contents").property(1).property("Contents").property(1).property("Roundness").setValue(0);
 rect(D, "browser tab", 480, 86, 230, 34, PAPER, null, 8); text(D, "browser tab text", "CheatingKit", 400, 92, 16, BLACK); for (i = 0; i < 3; i++) dot(D, "browser light " + i, 264 + i * 21, 82, 13, [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]][i]);
rect(D, "browser bar", 690, 124, 840, 34, [0.93, 0.93, 0.94], null, 17); text(D, "browser url", "cheatingkit.com", 300, 130, 16, GREY); // the real landing page (cheatingkit-frontend at 1199 x 979 css px, 1.5x), under the URL bar, clipped to the window
var sImg = foot("cheatingkit/landing_window.png"), sL = D.layers.add(sImg), sS = 898 * K / sImg.width * 100; sL.name = "site screenshot"; T(sL, "Scale").setValue([sS, sS]); T(sL, "Position").setValue(P2(690, 147 + sImg.height * sS / 100 / K / 2));
var sM = rect(D, "site screenshot matte", 690, 470, 900, 820, WHITE); sL.moveBefore(L_BROWSER[1]); sM.moveBefore(sL); sL.setTrackMatte ? sL.setTrackMatte(sM, TrackMatteType.ALPHA) : sL.trackMatteType = TrackMatteType.ALPHA;
win("messages", 1500, 620, 600, 700, WHITE); rect(D, "messages top", 1500, 292, 598, 44, [0.95, 0.95, 0.96], null, 12); for (i = 0; i < 3; i++) dot(D, "messages light " + i, 1224 + i * 21, 292, 13, [0.8, 0.8, 0.82]); text(D, "messages to", "To: Mandeep", 1440, 299, 18, GREY);
var bb = [["yo", 1752, 520, 1], ["you about?", 1718, 570, 1], ["2 mins", 1252, 630, 0], ["interview is at 3", 1692, 700, 1], ["calling you now", 1290, 760, 0]]; for (i = 0; i < bb.length; i++) { var bw = bb[i][0].length * 10.5 + 32; rect(D, "bubble " + i, bb[i][3] ? 1782 - bw / 2 : 1222 + bw / 2, bb[i][2], bw, 38, bb[i][3] ? [0.04, 0.52, 1] : [0.91, 0.91, 0.93], null, 19); text(D, "bubble text " + i, bb[i][0], bb[i][3] ? 1782 - bw / 2 : 1222 + bw / 2, bb[i][2] + 7, 19, bb[i][3] ? WHITE : BLACK, FONT, "c"); }
rect(D, "imessage box", 1500, 930, 520, 40, WHITE, [0.82, 0.82, 0.84], 20, 1.5); text(D, "imessage", "iMessage", 1262, 937, 18, [0.7, 0.7, 0.72]);
rect(D, "sticky blue", 560, 890, 330, 230, [0.68, 0.77, 0.98]); var sb2 = ["LAUNCH", "- film the intro", "- record the demo", "- post it"]; for (i = 0; i < 4; i++) text(D, "sticky blue " + i, sb2[i], 412, 816 + i * 34, 22, BLACK, i ? FONT : FONTB); rect(D, "sticky yellow", 1640, 1000, 330, 170, [0.99, 0.96, 0.6]); var sy = ["TO DO", "- find clients", "- buy Claude"]; for (i = 0; i < 3; i++) text(D, "sticky yellow " + i, sy[i], 1492, 954 + i * 34, 22, BLACK, i ? FONT : FONTB);

// --- 1. FaceTime, as MISSING does it (6-17 s): it rings with your own camera under it, then the caller's phone fills the window
var CX = 1530, CW = 460, HD = [0.155, 0.15, 0.155];
var rg = [rect(D, "ring shadow", CX, 330, CW + 30, 560, [0.05, 0.02, 0.08], null, 26)]; T(rg[0], "Opacity").setValue(70); rg[0].property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(70);
rg.push(rect(D, "ring camera back", CX, 355, CW, 430, HD), video(mRing, "ring my camera", CX, 355, CW, 430, 0), rect(D, "ring header", CX, 94, CW, 96, HD)); span(rg, 0, CALL);
var r1 = [dot(D, "ring avatar", CX - 190, 94, 56, [0.95, 0.75, 0.86]), text(D, "ring avatar text", "M", CX - 190, 104, 28, BLACK, FONTB, "c"), text(D, "ring name", "Mandeep", CX - 148, 87, 23, WHITE, FONTB), text(D, "ring kind", "FaceTime", CX - 148, 115, 20, [0.85, 0.85, 0.87]), rect(D, "ring split", CX + 96, 94, 1.5, 96, [0.5, 0.5, 0.52]), rect(D, "ring split 2", CX + 163, 94, 134, 1.5, [0.5, 0.5, 0.52]), text(D, "accept", "Accept", CX + 150, 78, 21, [0.62, 0.93, 0.7], FONTB, "c"), text(D, "decline", "Decline", CX + 150, 126, 21, [0.95, 0.52, 0.56], FONTB, "c")]; span(r1, 0, ACCEPT);
for (i = 0; i < 2; i++) span([path(D, "chevron " + i, [[[-5, -3], [0, 3], [5, -3]]], CX + 212, 71 + i * 48, null, WHITE, 2), rect(D, "chevron line " + i, CX + 196, 70 + i * 48, 1.5, 28, [0.45, 0.45, 0.47])], 0, ACCEPT);
span([text(D, "connecting name", "Mandeep", CX, 90, 25, WHITE, FONTB, "c"), text(D, "connecting", "connecting...", CX, 120, 19, [0.9, 0.9, 0.92], FONT, "c")], ACCEPT, CALL);
var VX = 1090, VY = 575, VW = 560, VH = 780, fs = rect(D, "call shadow", VX, VY + 16, VW + 34, VH + 34, [0.05, 0.02, 0.08], null, 30); T(fs, "Opacity").setValue(75); fs.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(80);
var fw = [fs, video(pMan, "mandeep on his phone", VX, VY, VW, VH, 16), rect(D, "call edge", VX, VY, VW, VH, null, [0.35, 0.33, 0.34], 16, 1.5), dot(D, "shutter", VX + 236, VY - 346, 30, null, WHITE, 2.5), dot(D, "shutter in", VX + 236, VY - 346, 21, WHITE)];
var cb = [[-190, [0.3, 0.29, 0.3]], [-112, WHITE], [-34, WHITE], [44, [0.93, 0.36, 0.34]]]; for (i = 0; i < 4; i++) fw.push(dot(D, "call button " + i, VX + cb[i][0], VY + 330, 44, cb[i][1]));
fw.push(rect(D, "side panel", VX - 190, VY + 330, 18, 14, null, WHITE, 3, 2), rect(D, "call mic", VX - 112, VY + 326, 9, 16, HD, null, 4), path(D, "call mic stand", [[[-7, 0], [-5, 6], [0, 8], [5, 6], [7, 0]], [[0, 8], [0, 12]]], VX - 112, VY + 327, null, HD, 2), rect(D, "call cam", VX - 37, VY + 330, 17, 13, HD, null, 3), path(D, "call cam lens", [[[0, -2], [6, -6], [6, 6], [0, 2]]], VX - 27, VY + 330, HD, null, 0, true), path(D, "call end", [[[-7, -7], [7, 7]], [[7, -7], [-7, 7]]], VX + 44, VY + 330, null, WHITE, 3));
fw.push(video(mPip, "matt in the corner", VX + 184, VY + 270, 160, 196, 14), rect(D, "corner edge", VX + 184, VY + 270, 160, 196, null, [0.3, 0.3, 0.32], 14, 1)); span(fw, CALL, DISC);
// --- 2. the invite lands
var pn = [rect(D, "mail push", 1650, 96, 470, 104, GLASS, [0.36, 0.33, 0.42], 18, 1), logo(D, "mail", "mail push icon", 1466, 96, 60), text(D, "mail push 1", "Your Zoom interview is booked", 1512, 90, 22, WHITE, FONTB), text(D, "mail push 2", "Today at 3:00 PM", 1512, 117, 19, [0.78, 0.76, 0.84])]; span(pn, MAIL, MAC);
var mw = win("mail", 1010, 540, 1000, 700, LITE); mw.push(text(D, "mail subject", "Your Zoom interview is booked", 560, 290, 38, BLACK, FONTB), dot(D, "mail avatar", 586, 356, 52, [0.5, 0.6, 0.62]), text(D, "mail from", "Interviewer", 626, 350, 22, BLACK, FONTB), text(D, "mail to", "to me", 626, 376, 18, GREY), text(D, "mail body 1", "Hi Matthew,", 560, 446, 25, BLACK), text(D, "mail body 2", "Looking forward to hearing about the agency.", 560, 484, 25, BLACK));
mw.push(rect(D, "mail invite", 1010, 640, 900, 200, WHITE, [0.85, 0.85, 0.88], 14, 1), text(D, "mail when", "Today, 3:00 PM", 600, 600, 30, BLACK, FONTB), text(D, "mail where", "Zoom meeting", 600, 634, 22, GREY), logo(D, "zoom", "mail zoom logo", 1400, 612, 62)); var jb = rect(D, "join button", 750, 690, 300, 58, ZBLUE, null, 12), jt = text(D, "join text", "Join Zoom Meeting", 750, 698, 24, WHITE, FONTB, "c"); jt.parent = jb; mw.push(jb, jt); span(mw, MAC, DISC); press(jb, CLICK);
// --- 3. sends it to Mandeep on Discord
// the real Discord layout (scripts/discord.jsx), 1500 px wide on the desktop
var aMatt = avatar("Matt", "footage/matt_laptop.jpg", 0.519, 0.36, 2.0), aMan = avatar("Mandeep", "footage/mandeep_laptop.jpg", 0.487, 0.3, 2.3);
var dsh = rect(D, "discord shadow", 960, 555, 1530, 742, [0.05, 0.02, 0.08], null, 30); T(dsh, "Opacity").setValue(75); dsh.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(80);
K = 1500 * 2 / 1920; DX = 420; DY = 368 - 109 * K; var dw = discord(D, 911, false, aMatt, aMan); var dl3 = [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]]; for (i = 0; i < 3; i++) dw.push(dot(D, "discord light " + i, 24 + i * 25, 129, 15, dl3[i]));
span(dw.concat([dsh]), DISC, ZOOM);
var MSG = ["yo join this", "zoom.us/j/000-000-000"], hint = narrow(text(D, "discord hint", "Message @Mandeep", 559, 981, 20, DC.dim, DF)), m1 = narrow(text(D, "discord typing 1", MSG[0], 559, 981, 20, DC.body, DF)), m2 = narrow(text(D, "discord typing 2", MSG[1], 559, 981, 20, DC.body, DF)), e1 = typeOn(m1, DISC + 0.15, 20), e2 = typeOn(m2, e1 + 0.2, 26);
span(hint, DISC, DISC + 0.18); span(m1, DISC, e1 + 0.12); span(m2, e1 + 0.12, e2 + 0.12); span(narrow(text(D, "discord hint 2", "Message @Mandeep", 559, 981, 20, DC.dim, DF)), e2 + 0.12, ZOOM);
span([masked(D, aMatt, "said avatar", 514, 798, 50, 50, 25), narrow(text(D, "said name", "Matt", 559, 790, 19.5, DC.white, DB)), narrow(text(D, "said time", "2:59 PM", 609, 790, 14, DC.dim, DF)), narrow(text(D, "said 1", MSG[0], 559, 818, 19.5, DC.body, DF))], e1 + 0.12, ZOOM); span(narrow(text(D, "said 2", MSG[1], 559, 848, 19.5, [0.32, 0.59, 0.93], DF)), e2 + 0.12, ZOOM);
K = 2; DX = DY = 0;
// --- 4. Zoom: waiting, asleep, then the interviewer's box
var zw = win("zoom", 960, 545, 1500, 860, [0.1, 0.1, 0.11], 1); zw.push(text(D, "zoom title", "Zoom Meeting", 960, 142, 18, WHITE, FONTB, "c")); zw.push(rect(D, "zoom bar", 960, 940, 1500, 60, [0.14, 0.14, 0.15], null, 12), rect(D, "zoom leave", 1640, 940, 92, 38, REDB, null, 10), text(D, "zoom leave text", "Leave", 1640, 947, 18, WHITE, FONTB, "c")); span(zw, ZOOM);
var z2 = [video(fMattZ, "zoom matt waiting", 600, 530, 690, 460, 14), video(fManZ, "zoom mandeep waiting", 1320, 530, 690, 460, 14), text(D, "zoom waiting", "Waiting for the host", 960, 850, 26, [0.75, 0.75, 0.78], FONT, "c")]; span(z2, ZOOM, ASLEEP);
span([video(fMattS, "zoom matt sleeping", 600, 530, 690, 460, 14), video(fManS, "zoom mandeep sleeping", 1320, 530, 690, 460, 14), text(D, "zoom still waiting", "Waiting for the host", 960, 850, 26, [0.75, 0.75, 0.78], FONT, "c")], ASLEEP, JOIN);
var z3 = [video(fMatt, "zoom matt", 600, 345, 560, 330, 14), video(fMan, "zoom mandeep", 1320, 345, 560, 330, 14)]; span(z3, JOIN); var iv = video(fInt, "zoom interviewer", 960, 715, 620, 365, 14); span(iv, JOIN);
var jo = [rect(D, "joined", 400, 860, 330, 44, [0.05, 0.05, 0.06], null, 10), text(D, "joined text", "Interviewer joined", 400, 867, 20, WHITE, FONT, "c")]; span(jo, JOIN, JOIN + 1.8);
pointer(D, [[0, 1690, 330], [0.75, 1690, 330], [ACCEPT - 0.1, 1696, 74], [CALL - 0.034, 1696, 74], [CALL, 1500, 520], [MAIL + 0.4, 1500, 520], [MAIL + 0.95, 1640, 110], [MAC, 1640, 110], [MAC + 0.4, 1120, 560], [CLICK - 0.08, 768, 692], [DISC, 768, 692], [DISC + 0.1, 1120, 730], [ZOOM, 1120, 730], [ZOOM + 0.1, 1560, 800], [DUR, 1560, 800]], 1.25);

// the cuts: [start, end, from [x, y, width], to [x, y, width]] in desktop px, a slow drift inside each
var S = [[0, 0.85, [1560, 150, 600], [1560, 150, 580]], [0.85, CALL, [1430, 300, 1060], [1440, 296, 1020]], [F1, F2, [1010, 580, 1760], [1015, 580, 1640]], [F2, F3, [VX + 20, VY - 60, 1120], [VX + 20, VY - 64, 1080]],
  [F3, F4, [VX + 130, VY + 262, 520], [VX + 130, VY + 262, 490]], [F4, F5, [VX + 20, VY - 60, 1060], [VX + 20, VY - 64, 1000]], [F5, MAIL, [VX + 130, VY + 262, 500], [VX + 130, VY + 262, 450]],
  [MAIL, MAC, [1640, 150, 640], [1640, 145, 590]],
  [MAC, 6.35 + X, [1010, 480, 1180], [1000, 490, 1120]], [6.35 + X, DISC, [800, 660, 560], [775, 672, 480]], [DISC, SENT, [890, 790, 640], [900, 790, 600]], [SENT, ZOOM, [960, 560, 1500], [960, 560, 1560]],
  [ZOOM, CLOCK, [960, 540, 1760], [960, 540, 1700]], [CLOCK, ASLEEP, [1822, 18, 230], [1822, 18, 196], 1], [ASLEEP, ASLEEP + 1.4, [960, 540, 1760], [960, 540, 1700]], [ASLEEP + 1.4, ASLEEP + 2.7, [600, 530, 760], [600, 530, 720]], [ASLEEP + 2.7, JOIN, [1320, 530, 760], [1320, 530, 720]], [JOIN, JOIN + 1.4, [960, 540, 1720], [960, 540, 1660]], [JOIN + 1.4, DUR, [960, 710, 800], [960, 710, 740]]];
var M = comp("DESKTOP · master", 1920, 1080, DUR); M.bgColor = [0, 0, 0]; var dl = M.layers.add(D); dl.name = "desktop"; try { dl.collapseTransformation = true; } catch (e) {} T(dl, "Position").setValue([960, 540]);
var A = T(dl, "Anchor Point"), Z = T(dl, "Scale");
for (var f = 0; f < DUR * F; f++) { var t = f / F, sh = S[S.length - 1]; for (i = 0; i < S.length; i++) if (t >= S[i][0] - 0.001 && t < S[i][1] - 0.001) { sh = S[i]; break; } var u = (t - sh[0]) / (sh[1] - sh[0]), a = sh[2], b = sh[3], w = a[2] + (b[2] - a[2]) * u, hh = w * 9 / 16, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  if (!sh[4]) { x = Math.max(w / 2, Math.min(1920 - w / 2, x)); y = Math.max(hh / 2, Math.min(1080 - hh / 2, y)); } A.setValueAtTime(t, [x * 2, y * 2]); Z.setValueAtTime(t, [96000 / w, 96000 / w]); }
hold(A); hold(Z);
K = 1; DX = DY = 0; var vg = rect(M, "soft edges", 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); T(vg, "Opacity").setValue(62); try { vg.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(190); } catch (e) {}
exposure(M, "ramp cut", ramp([CLOCK, ASLEEP]));
tkVox(M, "desktop", [[F1, "ft1"], [F2, "ftLog"], [F3, "ft2"], [F4, "ftAI"], [F5, "ft3"], [JOIN + 0.5, "int1"]]);
app.endUndoGroup(); writeLn("desktop built: FaceTime " + F1.toFixed(1) + "-" + MAIL.toFixed(1) + " s, Zoom " + ZOOM.toFixed(1) + ", joins " + JOIN.toFixed(1) + ", " + DUR.toFixed(1) + " s");
