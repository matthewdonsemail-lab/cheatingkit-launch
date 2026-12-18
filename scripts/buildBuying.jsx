// Buying the $200 plan. Laid out from reference/checkout.mp4 (39.5-99 s), squeezed onto 0.5 s beats.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/desk.jsx"
var DUR = 5.5, PICK = 1.0, TICK = 2.0, SUB = 2.5, VERIFY = 3.0, DONE = 4.0;
var SW = 3840, SH = 2700; DX = 960; DY = 810;
var PAGE = [0.11, 0.11, 0.106], PANEL = [0.137, 0.137, 0.133], BOX = [0.045, 0.045, 0.045], SEL = [0.10, 0.16, 0.25], BLUE = [0.45, 0.68, 0.98], LINE = [0.25, 0.25, 0.24];
app.beginUndoGroup("Buying");
var ui = comp("buying · ui", SW, SH, DUR); ui.bgColor = PAGE; rect(ui, "page", 960, 540, SW, SH, PAGE);
text(ui, "title", "Upgrade your usage with Max or Ultra", 180, 190, 44, INK, FONTB);
text(ui, "plan details", "Plan details", 180, 270, 28, INK, FONTB);
// plan cards: Max is picked first, then Ultra
function plan(n, x, l1, l2, price) {
  rect(ui, n + " card", x, 430, 400, 260, PAGE, LINE, 14, 2);
  var on = rect(ui, n + " card on", x, 430, 400, 260, SEL, [0.22, 0.36, 0.56], 14, 2);
  dot(ui, n + " radio", x - 160, 345, 34, [0.2, 0.2, 0.2], SOFT, 2); var r = dot(ui, n + " radio on", x - 160, 345, 22, BLUE, WHITE, 5);
  text(ui, n + " name", n, x - 176, 410, 32, INK, FONTB); text(ui, n + " use 1", l1, x - 176, 448, 25, SOFT); if (l2) text(ui, n + " use 2", l2, x - 176, 478, 25, SOFT);
  text(ui, n + " price", price, x - 176, 526, 28, INK, FONTB); return [on, r]; }
span(plan("Max", 380, "5x Pro usage every 5 hours", "and every week", "$100 + tax"), 0, PICK); span(plan("Ultra", 810, "10x Pro usage every week", "", "$200 + tax"), PICK);
rect(ui, "best value", 940, 345, 118, 36, SEL, null, 8); text(ui, "best value text", "Best value", 940, 353, 21, BLUE, FONTB, "c");
text(ui, "payment", "Payment method", 180, 630, 28, INK, FONTB); rect(ui, "card field", 595, 700, 830, 84, PANEL, null, 12);
rect(ui, "card chip", 240, 700, 62, 40, BLUE, null, 7); text(ui, "card number", "•••• 4242", 290, 711, 30, INK);
// the order panel
rect(ui, "order panel", 1420, 560, 700, 920, PANEL, LINE, 30, 2);
span(text(ui, "order title max", "Max plan", 1120, 200, 54, INK, SERIF), 0, PICK); span(text(ui, "order title ultra", "Ultra plan", 1120, 200, 54, INK, SERIF), PICK);
rect(ui, "order box", 1420, 400, 600, 300, BOX, null, 12); text(ui, "order details", "Order details", 1150, 310, 30, INK, FONTB);
function row(n, y, a, b, f) { span(text(ui, n + " max", a, 1690, y, 29, INK, f, "r"), 0, PICK); span(text(ui, n + " ultra", b, 1690, y, 29, INK, f, "r"), PICK); }
span(text(ui, "row max", "Max plan", 1150, 372, 29, INK), 0, PICK); span(text(ui, "row ultra", "Ultra plan", 1150, 372, 29, INK), PICK); row("price", 372, "$100", "$200");
text(ui, "subtotal", "Subtotal", 1150, 436, 29, SOFT); row("subtotal", 436, "$100", "$200");
text(ui, "total", "Total due today", 1150, 512, 32, INK, FONTB); row("total", 512, "$100", "$200", FONTB);
text(ui, "renew", "Renews every month until you cancel.", 1150, 620, 26, SOFT);
rect(ui, "tick box", 1166, 706, 36, 36, PAGE, SOFT, 8, 2); var tb = rect(ui, "tick box on", 1166, 706, 36, 36, [0.06, 0.22, 0.62], null, 8), tk = path(ui, "tick", [[[-9, 0], [-2, 8], [10, -8]]], 1166, 706, null, WHITE, 4); span([tb, tk], TICK);
text(ui, "agree 1", "You agree that Anthropic will charge", 1202, 702, 26, INK); text(ui, "agree 2", "your card now and every month.", 1202, 736, 26, INK);
var b0 = rect(ui, "subscribe off", 1420, 850, 600, 88, [0.22, 0.22, 0.21], null, 14), b1 = rect(ui, "subscribe", 1420, 850, 600, 88, INK, null, 14), t0 = text(ui, "subscribe text off", "Subscribe", 1420, 862, 34, SOFT, FONTB, "c"), t1 = text(ui, "subscribe text", "Subscribe", 1420, 862, 34, BLACK, FONTB, "c");
span([b0, t0], 0, TICK); span([b1, t1], TICK); t1.parent = b1; press(b1, SUB);
pointer(ui, [[0, 420, 560], [0.35, 420, 560], [PICK - 0.06, 760, 410], [1.35, 760, 410], [TICK - 0.05, 1164, 706], [2.12, 1164, 706], [SUB - 0.05, 1470, 860], [DUR, 1470, 860]], 1.9);
// paying
var dim = rect(ui, "dim", 960, 540, SW, SH, [0.04, 0.04, 0.04]); T(dim, "Opacity").setValueAtTime(0, 0); T(dim, "Opacity").setValueAtTime(VERIFY - 0.1, 0); T(dim, "Opacity").setValueAtTime(VERIFY + 0.1, 96);
var sp = dot(ui, "spinner", 960, 400, 96, null, WHITE, 7); try { var tr = sp.property("Contents").addProperty("ADBE Vector Filter - Trim"); tr.property("End").setValue(72); } catch (e) {} T(sp, "Rotation").expression = "time*420";
var v1 = text(ui, "verifying", "Verifying payment method...", 960, 540, 58, INK, SERIF, "c"), v2 = text(ui, "activating", "Payment method verified, activating your subscription.", 960, 600, 30, INK, FONT, "c"); span([sp, v1], VERIFY); span(v2, VERIFY + 0.5);
var toast = rect(ui, "toast", 960, 740, 560, 92, [0.22, 0.22, 0.21], LINE, 16, 2), tt = text(ui, "toast text", "Upgraded to Ultra plan", 985, 752, 34, INK, FONTB, "c"), td = dot(ui, "toast icon", 745, 740, 34, [0.35, 0.72, 0.45]), tc = path(ui, "toast tick", [[[-8, 0], [-2, 7], [8, -7]]], 745, 740, null, WHITE, 4);
tt.parent = toast; td.parent = toast; tc.parent = toast; span([toast, tt, td, tc], DONE);
T(toast, "Scale").expression = "var u=Math.max(0,Math.min(1,(time-" + DONE + ")/0.3))-1;var s=100*(1+2.8*u*u*u+1.8*u*u);[s,s]";
var g = ui.layers.add(foot("assets/pixelgrid.png")); g.name = "subpixel grid"; g.blendingMode = BlendingMode.MULTIPLY; T(g, "Opacity").setValue(45); T(g, "Position").setValue([SW / 2, SH / 2]); T(g, "Scale").setValue([SW / 19.2, SH / 10.8]);
// filmed
var s3 = comp("buying · 3D", 1920, 1080, DUR), scr = s3.layers.add(ui); scr.name = "screen"; scr.threeDLayer = true; T(scr, "Anchor Point").setValue([960 + DX, 540 + DY, 0]); T(scr, "Position").setValue([960, 540, 0]);
cam3(s3, "cam 1 plans", 0, 1.5, 45, function (u) { return [560 + 130 * smooth(u * 1.4), 420, 1050 - 60 * u, 24 - 10 * u, 8]; });
cam3(s3, "cam 2 order", 1.5, SUB + 0.2, 45, function (u) { return [1410, 430 + 360 * smooth(u * 1.5), 1080 - 160 * u, -20 + 8 * u, 6]; });
cam3(s3, "cam 3 paid", SUB + 0.2, DUR, 12, function (u) { return [960, 540, 1250 + 500 * out4(u), 0, 0]; });
// first the desktop, with the checkout open in Chrome
var OPEN = 1.2; K = 2; DX = DY = 0; var BD = comp("mac · buying", 3840, 2160, OPEN + 0.1); deskBase(BD, "Thu 17 Dec  2:20 PM", ["Chrome", "File", "Edit", "View", "History", "Bookmarks", "Window", "Help"]); chrome(BD, "browser", 960, 505, 1560, 900, "Upgrade - Claude", "claude.ai/upgrade");
var bp = pane(BD, ui, "checkout", 960, 548, 1558, 812, 1920, 1350, 0.78, 12); bp.stretch = 400; bp.startTime = 0; bp.inPoint = 0; bp.outPoint = OPEN + 0.1; K = 1;
var M = comp("BUYING · master", 1920, 1080, DUR + OPEN); M.bgColor = [0, 0, 0]; var bo = M.layers.add(BD); bo.name = "open checkout"; bo.outPoint = OPEN; film(bo, [[0, OPEN, [960, 540, 1920], [880, 500, 1500]]]);
var b3 = M.layers.add(s3); b3.name = "buying 3D"; b3.startTime = OPEN; exposure(M, "ramp cut", ramp([OPEN, OPEN + 1.5, OPEN + SUB + 0.2]));
var s = adj(M, "spherize").property("Effects").addProperty("ec.distort.spherize"); var sr = s.property("Radius"); sr.setValueAtTime(0, 0); sr.setValueAtTime(OPEN - 0.034, 0); sr.setValueAtTime(OPEN, 1400); s.property("Center of Sphere").setValue([1100, 650]);
app.endUndoGroup(); writeLn("buying built");
