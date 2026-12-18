// PART 1 · master: the whole skit, every scene's master in story order (the storyboard doc's Part 1). The interview is
// split at the interviewer's questions (read from VOX · interview) so each cutaway lands after its answer.
// Run last: it only places the other masters, so rebuilding a scene updates this too.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
app.beginUndoGroup("Part 1");
function len(n) { var c = find(n); if (!c) throw new Error("missing " + n); return c.duration; }
// where each interviewer line starts in the interview (its padded start, from the sound comp)
var V = find("VOX · interview"), Q = {}; for (var i = 1; i <= V.numLayers; i++) Q[V.layer(i).name] = V.layer(i).inPoint;
var IV = "INTERVIEW · master", FC = "FACES · master", IE = len(IV);
var PLAN = [   // [comp, from, to, label]
  // (no hook: cut 18 Dec, the skit opens on the invite)
  ["YC · master", 0, len("YC · master"), "1. the invite"],
  ["DESKTOP · master", 0, len("DESKTOP · master"), "2-3. FaceTime, waiting"],
  [IV, 0, Q.intQ2, "4. interview: how do you use AI"],
  ["BUYING · master", 0, len("BUYING · master"), "cutaway 1: buying it"],
  ["CLAUDE CODE · master", 0, len("CLAUDE CODE · master"), "cutaway 1: Claude says no"],
  [FC, 0, len(FC), "cutaway 1: the meltdown"],
  [IV, Q.intQ2, Q.intQ3, "interview: as a team"],
  ["DMS 1 · master", 0, len("DMS 1 · master"), "cutaway 2: our DMs"],
  [IV, Q.intQ3, Q.intQ4, "interview: who looks after what"],
  ["DMS 2 · master", 0, len("DMS 2 · master"), "cutaway 2: more DMs"],
  [IV, Q.intQ4, Q.intQ5, "interview: tell us about Log"],
  ["LOG SEARCH · master", 0, len("LOG SEARCH · master"), "cutaway 3: Log on ourselves"],
  [IV, Q.intQ5, IE, "the last question"],
  ["DMS 3 · master", 0, len("DMS 3 · master"), "7. the rejection: the email's in"],
  ["REJECT · master", 0, len("REJECT · master"), "7. the rejection"],
  ["REVEAL · master", 0, len("REVEAL · master"), "8. the reveal"]];
var tot = 0; for (i = 0; i < PLAN.length; i++) tot += PLAN[i][2] - PLAN[i][1];
var M = comp("PART 1 · master", 1920, 1080, tot); M.bgColor = [0, 0, 0];
for (var t = 0, k = 0; k < PLAN.length; k++) { var p = PLAN[k], L = M.layers.add(find(p[0])); L.name = (k + 1) + " · " + p[3];
  L.startTime = t - p[1]; L.inPoint = t; L.outPoint = t + (p[2] - p[1]); L.moveToEnd(); M.markerProperty && M.markerProperty.setValueAtTime(t, new MarkerValue(p[3])); t += p[2] - p[1]; }
app.endUndoGroup(); writeLn("PART 1 · master: " + PLAN.length + " pieces, " + tot.toFixed(1) + " s");
