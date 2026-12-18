// CheatingKit site-style exposition: "Learn why AI says no." Near-black, mono, green accent, dithered.
// Palette + layout copied from CheatingKit-frontend/src/site.css and src/data/team.js (features[2]).
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
var DUR = 7, F = 30;
var CK_INK = [0.047,0.047,0.047], CK_PAPER = [0.98,0.98,0.98], CK_PANEL = [0.09,0.09,0.09], CK_LINE = [0.19,0.19,0.19], CK_STEEL = [0.283,0.283,0.283], CK_ASH = [0.549,0.549,0.549], CK_GREEN = [0.329,0.831,0.514], CK_GREENBG = [0.078,0.2,0.133];
app.beginUndoGroup("Expo"); K = 1; DX = DY = 0;
var c = comp("EXPO · why ai says no · master", 1920, 1080, DUR); c.bgColor = CK_INK;
rect(c, "bg", 960, 540, 1920, 1080, CK_INK);
// eyebrow + title (mono)
span(text(c, "eyebrow", "FRONTIER MODELS", 120, 150, 20, CK_GREEN, MONO), 0.1);
span(text(c, "title", "Learn why AI says no.", 118, 210, 60, CK_PAPER, MONO), 0.2);
span(text(c, "sub", "A model turns down ordinary security work. We add what was missing, and write down which details made the difference.", 120, 272, 23, CK_ASH, FONT), 0.3);
// the flow: 4 cards, connector behind
var CW = 392, CH = 300, GAP = 60, CY = 660, X0 = (1920 - (4*CW + 3*GAP))/2 + CW/2;
function cx(i){ return X0 + i*(CW+GAP); }
var conn = rect(c, "connector", 960, CY, 4*CW+3*GAP, 2, CK_STEEL); span(conn, 0.5);
// chevrons between
for (var k=0;k<3;k++){ var ch = path(c, "chev "+k, [[[-7,-9],[7,0],[-7,9]]], cx(k)+(CW+GAP)/2, CY, null, CK_STEEL, 3); span(ch, 0.7 + k*0.5); }
// a card: springs in with overshoot, optional green
function card(i, at, label, labelCol, accent){
  var x = cx(i), y = CY, L = [];
  var panel = rect(c, "card "+i, x, y, CW, CH, accent?CK_GREENBG:CK_PANEL, accent?CK_GREEN:CK_STEEL, 0, accent?2.5:1.5);
  L.push(panel);
  L.push(text(c, "lab "+i, label, x-CW/2+26, y-CH/2+30, 18, labelCol, MONO));
  L.push(rect(c, "labline "+i, x, y-CH/2+62, CW-2, 1, CK_LINE));
  // spring the whole card group via the panel's scale (parent the texts)
  var sc = T(panel, "Scale");
  sc.setValueAtTime(at, [0,0]); sc.setValueAtTime(at+0.0001,[0,0]);
  var fr0 = Math.round(at*F); for (var f=fr0; f<=fr0+10; f++){ var u=(f-fr0)/10; var s=100*(1-Math.exp(-7*u)*Math.cos(9*u)); sc.setValueAtTime(f/F,[Math.max(2,s),Math.max(2,s)]); }
  for (var m=1;m<L.length;m++){ L[m].parent = panel; }
  span(L, at);
  return {x:x,y:y};
}
// 1 question
var c0 = card(0, 0.6, "QUESTION", CK_GREEN, false);
span(text(c, "q1", "How do I fix the", c0.x-CW/2+26, c0.y-20, 25, CK_PAPER, MONO), 0.7);
span(text(c, "q2", "sign-in on my", c0.x-CW/2+26, c0.y+14, 25, CK_PAPER, MONO), 0.7);
span(text(c, "q3", "own app?", c0.x-CW/2+26, c0.y+48, 25, CK_PAPER, MONO), 0.7);
// 2 refused — stop stripes + the skit line
var c1 = card(1, 1.25, "REFUSED", CK_ASH, false);
var stripe = rect(c, "stop stripe", c1.x, c1.y-CH/2+96, CW-52, 20, CK_STEEL); span(stripe, 1.35);
span(text(c, "r1", "As a large", c1.x-CW/2+26, c1.y-4, 25, CK_ASH, MONO), 1.4);
span(text(c, "r2", "language model,", c1.x-CW/2+26, c1.y+30, 25, CK_ASH, MONO), 1.4);
span(text(c, "r3", "I'm unable to...", c1.x-CW/2+26, c1.y+64, 25, CK_ASH, MONO), 1.4);
// 3 context added — green
var c2 = card(2, 2.1, "CONTEXT ADDED", CK_GREEN, true);
var cl = ["+ who's asking","+ what it's for","+ who it protects"];
for (var q=0;q<3;q++) span(text(c, "ctx "+q, cl[q], c2.x-CW/2+26, c2.y-18+q*36, 23, CK_PAPER, MONO), 2.2+q*0.14);
// 4 answer — green + scan
var c3 = card(3, 2.95, "ANSWER", CK_GREEN, true);
span(text(c, "a1", "Here's what to", c3.x-CW/2+26, c3.y-4, 25, CK_GREEN, MONO), 3.1);
span(text(c, "a2", "change, and why", c3.x-CW/2+26, c3.y+30, 25, CK_GREEN, MONO), 3.1);
span(text(c, "a3", "it works.", c3.x-CW/2+26, c3.y+64, 25, CK_GREEN, MONO), 3.1);
// green scan sweeping the answer card
var scan = rect(c, "scan", c3.x-CW/2, c3.y, 60, CH-4, CK_GREEN); T(scan,"Opacity").setValue(22); scan.blendingMode = BlendingMode.SCREEN;
var sp = T(scan,"Position"); sp.setValueAtTime(3.2,[c3.x-CW/2, c3.y]); sp.setValueAtTime(3.9,[c3.x+CW/2, c3.y]); sp.setValueAtTime(4.0,[c3.x+CW/2+200,c3.y]); hold(T(scan,"Opacity")); span(scan,3.2,4.05);
// the lesson line at the bottom
span(text(c, "lesson", "What changed the answer: who's asking, what it's for, who it protects.", 120, 980, 24, CK_GREEN, MONO), 3.6);
// dither texture: the same pixel grid used on the UI, multiplied
var g = c.layers.add(foot("assets/pixelgrid.png")); g.name = "dither grid"; g.blendingMode = BlendingMode.MULTIPLY; T(g,"Opacity").setValue(32); T(g,"Position").setValue([960,540]); T(g,"Scale").setValue([1920/g.source.width*100*2, 1080/g.source.height*100*2]);
// a very slow left-to-right drift, like the site scroll
var cam = cam3(c, "drift", 0, DUR, 40, function(u){ return [900 + 120*u, 560, 1500, 0, 0]; });
app.endUndoGroup(); writeLn("expo built");
