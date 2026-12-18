// Cutaway 2: our real DMs, landing one at a time on the Discord window on Matt's desktop, a macro cut on each, like the
// YC email cuts. Three beats: "DMS 1 · master" (the Claude usage), "DMS 2 · master" (the broken things), "DMS 3 · master" (7. the rejection is in).
// Discord from discord.jsx (laid out on the pixels of a real recording), the desktop from desk.jsx.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/discord.jsx"
app.beginUndoGroup("DMs");
var aMatt = avatar("Matt", "footage/matt_laptop.jpg", 0.519, 0.36, 2.0), aMan = avatar("Mandeep", "footage/mandeep_laptop.jpg", 0.487, 0.3, 2.3);
var BEATS = [
  ["1", "Thu 17 Dec  2:31 PM", [["Mandeep", "why is my claude usage so high"], ["Mandeep", "have u been using a lot of it inside buzz"], ["Matt", "no one is using ur buzz"], ["Mandeep", "i gave u ai AND U ran out of it"]], ["2:31 PM", "2:31 PM", "2:32 PM", "2:33 PM"]],
  ["2", "Thu 17 Dec  4:08 PM", [["Mandeep", "They worked before I don't know how I broke them"], ["Matt", "no rush!"], ["Mandeep", "Yeah so convex is down because we got the rage limit"]], ["4:08 PM", "4:09 PM", "4:11 PM"]],
  // 7. the rejection: the email's in, a few days after the interview
  ["3", "Mon 21 Dec  9:58 AM", [["Matt", "Yo Mandy, we got a response after the interview."], ["Matt", "We definitely didn\u2019t get in."], ["Mandeep", "Yeah... probably not."], ["Matt", "Want to get on a call and open it together?"]], ["9:58 AM", "9:58 AM", "9:59 AM", "9:59 AM"]]];
var LEAD = 1.1, EACH = 1.05, HOLD = 1.4;   // wide on the window first, then one message per beat
// app px (the full-screen Discord comp, as FACES uses it: H 1080, DY -218) -> desktop px (the window on the desktop)
function dx(x) { return x * 0.8125 + 180; } function dy(y) { return (y - 109) * 0.8125 + 69.25; }
for (var b = 0; b < BEATS.length; b++) {
  var bt = BEATS[b], msgs = bt[2], n = msgs.length, DUR = LEAD + n * EACH + HOLD, times = [];
  for (var i = 0; i < n; i++) times.push(LEAD + i * EACH);
  K = 2; DX = 0; DY = -218; var C = comp("discord dms " + bt[0] + " · ui", 3840, 2160, DUR + 0.2); C.bgColor = DC.base; discord(C, 1080, false, aMatt, aMan);
  var tl = [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]]; for (i = 0; i < 3; i++) dot(C, "light " + i, 24 + i * 25, 129, 15, tl[i]);
  // an ongoing conversation: the start-of-history block is covered, the messages stack up from the message box
  rect(C, "dms cover", 1000, 745, 1020, 720, DC.chat);
  // lay out bottom-up: a new author starts a group (avatar, name, time, line); the same author again adds a line under it
  var rows = [], y = 1093;
  for (i = n - 1; i >= 0; i--) { var head = i === 0 || msgs[i - 1][0] !== msgs[i][0]; rows.unshift({ i: i, head: head, y: y }); y -= head ? 74 : 29; if (head) y -= 16; }
  for (var r = 0; r < rows.length; r++) { var R = rows[r], m = msgs[R.i], who = m[0], ls = [], by = R.head ? R.y : R.y;
    if (R.head) { ls.push(masked(C, who === "Matt" ? aMatt : aMan, "dm avatar " + R.i, 514, R.y - 34, 50, 50, 25)); ls.push(narrow(text(C, "dm name " + R.i, who, 559, R.y - 41, 19.5, DC.white, DB)));
      var nw = who === "Matt" ? 46 : 88; ls.push(narrow(text(C, "dm time " + R.i, bt[3][R.i], 559 + nw + 8, R.y - 41, 14, DC.dim, DF))); }
    ls.push(narrow(text(C, "dm line " + R.i, m[1], 559, R.y - 14 + (R.head ? 0 : 0), 19.5, DC.body, DF)));
    span(ls, times[R.i]); R.layers = ls }
  // the "typing" line under the box before each of Mandeep's messages
  K = 1; DX = DY = 0;
  var D = discordDesk("mac · discord dms " + bt[0], C, DUR + 0.2, bt[1]);
  // the cut: wide on the window, then a macro on each message as it lands, each a little tighter, drifting along the line
  var M = comp("DMS " + bt[0] + " · master", 1920, 1080, DUR); M.bgColor = [0, 0, 0];
  var L = M.layers.add(D); L.name = "desktop"; var SH = [[0, times[0], [960, 508, 1880], [960, 520, 1620]]];
  for (i = 0; i < n; i++) { var R2 = null; for (r = 0; r < rows.length; r++) if (rows[r].i === i) R2 = rows[r];
    var mx = dx(559 + Math.min(420, msgs[i][1].length * 4.6)), my = dy(R2.y - 22), w0 = 560 - i * 40, a = times[i], z = i + 1 < n ? times[i + 1] : DUR, dir = i % 2 ? -1 : 1;
    SH.push([a, z, [mx - dir * 30, my, w0], [mx + dir * 30, my, w0 - 70]]); }
  film(L, SH);
  var cuts = []; for (i = 0; i < n; i++) cuts.push(times[i]); exposure(M, "exposure ramp", ramp(cuts));
  var vg = rect(M, "soft edges", 960, 540, 2300, 1460, null, [0, 0, 0], 420, 330); T(vg, "Opacity").setValue(50); vg.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(190);
}
app.endUndoGroup(); writeLn("dms built: DMS 1, 2, 3 · master");
