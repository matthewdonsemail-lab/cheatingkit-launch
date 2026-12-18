// Part 1, recorded 18 Dec 2026 on the Discord call: Matt on his laptop camera (footage/rec/matt), Mandeep on his
// (footage/rec/mandeep, MD_), both converted to 30 fps. One rough cut per section, in script order: each line from the
// speaker's own camera, cut on the word times from scripts/rec_transcribe.py (in -0.25 s, out +0.35 s). The name of
// each clip says who and what (a guide layer, not rendered). These are what the designed scenes take their footage from.
// Lines not recorded yet are listed at the end of the output.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
var MT = "footage/rec/matt/WIN_20261218_", MD = "footage/rec/mandeep/MD_WIN_202612";
function m(f) { return MT + f + "_Pro.mp4"; } function d(f) { return MD + f + "_Pro.mp4"; }
// [who, file, in, out, what]  (in/out are the word times; padding is added below)
var CUTS = {
  "1 · invite": [
    ["MATT", m("14_52_35"), 12.08, 14.88, "Thanks for applying to Y Combinator..."],
    ["MATT", m("14_52_35"), 18.78, 20.24, "...invite you to an interview."],
    ["MATT", m("14_52_35"), 21.54, 22.58, "No way."]],
  "2 · FaceTime": [
    ["MATT", m("14_23_08"), 120.62, 124.52, "Yo, did you see? We got a YC interview."],
    ["MANDEEP", d("17_23_22_41"), 155.11, 155.25, "For Log?"],
    ["MATT", m("14_23_08"), 129.91, 131.55, "What do you reckon they'll ask?"],
    ["MANDEEP", d("17_23_22_41"), 162.33, 163.51, "Probably how we use AI."],
    ["MATT", m("14_23_08"), 136.33, 141.49, "Easy. We use it really well."]],
  "3 · waiting": [
    ["MATT", m("14_29_14"), 25, 31, "waiting, awake"],
    ["MANDEEP", d("17_23_29_20"), 52, 58, "waiting, awake"],
    ["MATT", m("14_29_14"), 76, 84, "asleep"],
    ["MANDEEP", d("17_23_29_20"), 30, 37, "sleepy"],
    ["MATT", m("14_29_14"), 96, 102, "jolts awake"]],
  "4 · interview": [
    ["MATT as INTERVIEWER", m("14_35_06"), 36.16, 39.74, "Sorry, we're running out of time, so let's be quick."],
    ["MATT as INTERVIEWER", m("14_31_57"), 109.99, 113.49, "How do you use AI in what you're building?"],
    ["MANDEEP", d("17_23_31_56"), 118.27, 124.35, "We use it really well. We just got the $200 Claude Code subscription."],
    ["MATT as INTERVIEWER", m("14_31_57"), 122.95, 125.29, "How do you two work together as a team?"],
    ["MATT", m("14_31_57"), 138.21, 139.87, "Communication is everything for us."],
    ["MATT as INTERVIEWER", m("14_35_06"), 90.23, 91.15, "And who looks after what?"],
    ["MANDEEP", d("17_23_35_12"), 88.81, 91.91, "We both own our parts. Very accountable."],
    ["MATT as INTERVIEWER", m("14_35_06"), 97.10, 98.46, "So tell us about Log."],
    ["MATT", m("14_35_06"), 106.96, 110.96, "It reads every chat you've got..."],
    ["MANDEEP", d("17_23_35_12"), 110.36, 112.20, "We even use it on ourselves."],
    ["MATT as INTERVIEWER", m("14_35_06"), 118.67, 120.25, "So... is it worth the money?"],
    ["MANDEEP", d("17_23_35_12"), 118.00, 120.24, "Yeah, it's working really well."],
    ["MANDEEP", d("17_23_35_12"), 125.71, 126.77, "SHUT UP MATTHEW!"],
    ["MANDEEP", d("17_23_35_12"), 136.72, 140.70, "We're going through a transitionary period right now."],
    ["MATT as INTERVIEWER", m("14_35_06"), 149.06, 152.04, "Great. We'll be in touch."]],
  "5 · meltdown": [
    ["MANDEEP", d("17_23_38_43"), 117.64, 120.62, "Claude... reverse engineer this app."],
    ["MANDEEP", d("17_23_38_43"), 129.86, 132.06, "Claude, please do it."],
    ["MATT", m("14_38_44"), 131.30, 132.10, "JUST DO IT!"],
    ["MANDEEP", d("17_23_38_43"), 62.10, 63.84, "Don't shout at it!"],
    ["MATT", m("14_38_44"), 134.90, 136.26, "I PAID $200 FOR IT!"],
    ["MATT", m("14_38_44"), 142.08, 142.86, "CLAUDE!"],
    ["MANDEEP", d("17_23_38_43"), 140.99, 142.01, "CLAUDE!"],
    ["MATT", m("14_41_33"), 55.37, 55.81, "CLAUDE! (close)"],
    ["MANDEEP", d("17_23_42_06"), 22.82, 23.42, "CLAUDE! (close)"]],
  "7 · rejection": [
    ["MATT", m("14_46_00"), 30, 36, "reading the email, silent"],
    ["MANDEEP", d("17_23_46_05"), 40, 46, "reading the email, silent"],
    ["MATT", m("14_46_00"), 94.05, 94.57, "...I don't give a fuck, to be honest."]],
  "voice · Mandeep": [
    ["MANDEEP", d("17_23_48_10"), 6.29, 11.77, "Everyone says it's like... super worth the money."]]
};
var MISSING = ["MATT: It won't do anything. (interview)", "MANDEEP: Ummmmmm. (meltdown)", "MATT: Mandeep. MANDEEP. (invite)", "INTERVIEWER: filmed as its own person for the face swap (take 8)"];
var PRE = 0.25, POST = 0.35, SILENT = 0;   // silent shots are cut exactly
app.beginUndoGroup("Rushes");
var made = [];
for (var sec in CUTS) {
  var list = CUTS[sec], tot = 0, i;
  for (i = 0; i < list.length; i++) { var sil = /silent|awake|asleep|sleepy|jolts/.test(list[i][4]); list[i].push(sil ? 0 : PRE, sil ? 0 : POST); tot += list[i][3] - list[i][2] + list[i][5] + list[i][6]; }
  var c = comp("RUSHES · " + sec, 1920, 1080, tot + 0.1); c.bgColor = [0, 0, 0];
  for (var t = 0, k = 0; k < list.length; k++) {
    var e = list[k], a = e[2] - e[5], b = e[3] + e[6], src = foot(e[1]), L = c.layers.add(src), s = Math.max(1920 / src.width, 1080 / src.height) * 100;
    L.name = (k + 1) + " · " + e[0] + " · " + e[4]; T(L, "Position").setValue([960, 540]); T(L, "Scale").setValue([s, s]);
    L.startTime = t - a; L.inPoint = t; L.outPoint = t + (b - a); L.moveToEnd();
    var g = text(c, "guide " + (k + 1), e[0] + ": " + e[4], 60, 1030, 30, WHITE, FONTB); g.guideLayer = true; g.inPoint = t; g.outPoint = t + (b - a);
    t += b - a; }
  made.push("RUSHES · " + sec + " " + tot.toFixed(1) + " s, " + list.length + " cuts");
}
app.endUndoGroup(); writeLn(made.join("\n")); writeLn("not recorded yet: " + MISSING.join("; "));
