// Opening Claude from the dock: the start of CLAUDE CODE · master. Run after buildClaudeCode and buildBuying.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
var OPEN = 3.0, TIGHT = 0.6, HIT = 1.15, WIDE = 1.75, WIN = 1.8, FOCUS = 2.5, IX = 1170, IY = 1026;
app.beginUndoGroup("Open Claude"); K = 2; DX = DY = 0;
// the dock icon, so it can grow and bounce
var ic = comp("dock icon · claude", 512, 512, OPEN + 0.5); K = 1; masked(ic, foot("assets/logos/claude.png"), "claude", 256, 256, 440, 440, 99); K = 2;
// the Claude window
var W = comp("window · claude", 2800, 1800, OPEN + 0.5); shadow(W, "claude", 700, 440, 1240, 760); rect(W, "claude", 700, 440, 1240, 760, [0.149, 0.149, 0.141], [0.36, 0.35, 0.33], 16, 1);
var cu = pane(W, find("claude code · ui"), "claude code", 700, 440, 1238, 758, 1920, 1300, 0.66, 16); cu.stretch = 1500; cu.startTime = 0; cu.inPoint = 0; cu.outPoint = OPEN + 0.5; for (var i = 0; i < 3; i++) dot(W, "claude light " + i, 106 + i * 21, 84, 13, TL[i]);
// the desktop: the checkout he just paid on is still open behind
var D = comp("mac · opening claude", 3840, 2160, OPEN + 0.1); deskBase(D, "Thu 17 Dec  2:21 PM", ["Chrome", "File", "Edit", "View", "History", "Bookmarks", "Window", "Help"], "claude");
chrome(D, "browser", 860, 500, 1460, 880, "Upgrade - Claude", "claude.ai/upgrade"); var by = pane(D, find("buying · ui"), "checkout", 860, 543, 1458, 792, 1920, 1350, 0.74, 12); by.stretch = 1000; by.startTime = -45; by.inPoint = 0; by.outPoint = OPEN + 0.1;
var il = D.layers.add(ic); il.name = "claude in the dock"; T(il, "Anchor Point").setValue([256, 476]); var gs = 62 * 2 / 440 * 100, gy = (IY + 31) * 2;
T(il, "Scale").expression = "var a=Math.max(0,Math.min(1,(time-0.75)/0.22)),b=Math.max(0,Math.min(1,(time-" + WIDE + ")/0.2));a=a*a*(3-2*a);var p=time>" + HIT + "&&time<" + HIT + "+0.12?0.9:1;var s=" + gs.toFixed(2) + "*(1+0.5*a*(1-b))*p;[s,s]";
T(il, "Position").expression = "var y=0,t=time-" + (HIT + 0.1) + ";if(t>0&&t<0.84){var k=t%0.42/0.42;y=-96*4*k*(1-k)*(t<0.42?1:0.7);}[" + IX * 2 + "," + gy + "+y]";
span(dot(D, "claude running", IX, 1063, 5, WHITE), HIT + 0.5);
span([rect(D, "dock label", IX, 928, 92, 34, [0.16, 0.14, 0.2], [0.36, 0.33, 0.42], 9, 1), path(D, "dock label tip", [[[-8, 0], [8, 0], [0, 8]]], IX, 945, [0.16, 0.14, 0.2], null, 0, true), text(D, "dock label text", "Claude", IX, 934, 18, WHITE, FONT, "c")], 0.9, HIT + 0.1);
// the window grows out of the dock icon
var wl = D.layers.add(W); wl.name = "claude window"; wl.inPoint = WIN; try { wl.collapseTransformation = true; } catch (e) {} T(wl, "Anchor Point").setValue([1400, 880]);
T(wl, "Position").expression = "var u=Math.max(0,Math.min(1,(time-" + WIN + ")/0.34));var e=1-Math.pow(1-u,4);[" + IX * 2 + "+(1920-" + IX * 2 + ")*e," + IY * 2 + "+(980-" + IY * 2 + ")*e]";
T(wl, "Scale").expression = "var q=Math.max(0,time-" + WIN + ");var s=100*(1-Math.exp(-13*q)*Math.cos(11*q))+4*Math.min(1,q);s=Math.max(5,s);[s,s]"; var wo = T(wl, "Opacity"); wo.setValueAtTime(WIN, 0); wo.setValueAtTime(WIN + 0.1, 100);
pointer(D, [[0, 900, 560], [0.15, 900, 560], [0.95, IX + 4, 1024], [WIDE, IX + 4, 1024], [FOCUS - 0.1, 830, 505], [OPEN, 830, 505]], 1.25);
var M = find("CLAUDE CODE · master"), L = M.layers.add(D); L.name = "open claude"; L.moveToEnd(); L.inPoint = 0; L.outPoint = OPEN;
film(L, [[0, TIGHT, [960, 540, 1920], [1000, 600, 1800]], [TIGHT, WIDE, [1110, 960, 720], [1130, 960, 600]], [WIDE, FOCUS, [960, 540, 1900], [960, 530, 1700]], [FOCUS, OPEN, [960, 530, 1700], [840, 520, 760]]]);
app.endUndoGroup(); writeLn("claude opens from the dock");
