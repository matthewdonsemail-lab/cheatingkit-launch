// The CRT-Emulator build (style 10) over each master comp, as finalCRT.jsx / applyIntroCRT.jsx do it.
// The two colour-grade layers stay off so Claude's orange and the red errors survive.
#include "C:/Users/0/Videos/launch/relate/claudeCode/assets/CRTemulator/jsx/crtEmulator.jsx"
var MASTERS = ["CLAUDE CODE · master", "BUYING · master", "FACES · master"], LINES = 34;

function byName(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === n) return it; } return null; }
function layerNamed(c, n) { for (var k = 1; k <= c.numLayers; k++) if (c.layer(k).name === n) return c.layer(k); return null; }
var AE = {
  "ADBE Glo2": ["Glow Based On", "Glow Threshold", "Glow Radius", "Glow Intensity", "Composite Original", "Glow Operation", "Glow Colors", "Color Looping", "Color Loops", "Color Phase", "A & B Midpoint", "Color A", "Color B", "Glow Dimensions"],
  "ADBE Displacement Map": ["Displacement Map Layer", "Use For Horizontal Displacement", "Max Horizontal Displacement", "Use For Vertical Displacement", "Max Vertical Displacement", "Displacement Map Behavior", "Wrap Pixels Around", "Expand Output"],
  "ADBE Wave Warp": ["Wave Type", "Wave Height", "Wave Width", "Direction", "Wave Speed", "Pinning", "Phase", null],
  "ADBE Easy Levels2": ["Channel", null, "Input Black", "Input White", "Gamma", "Output Black", "Output White"],
  "ADBE HUE SATURATION": ["Channel Control", null, "Master Hue", "Master Saturation", "Master Lightness", "Colorize", "Colorize Hue", "Colorize Saturation", "Colorize Lightness"]
};
var AE_IDS = { "VISINF Grain Implant-0008": ["Tweaking", "Intensity"] };
var AE_EFFECTS = { "CC Lens": "ec.distort.cclens", "CC Power Pin": "ADBE Corner Pin" };
var noop = { setValue: function () {}, setValueAtTime: function () {}, expression: "", name: "(none in EffectCraft)" };

function crt(comp) {
  var proto = Object.getPrototypeOf(comp.layer(1).property("ADBE Effect Parade"));
  var ecProperty = proto.property, ecAddProperty = proto.addProperty;
  proto.property = function (x) {
    var table = AE[this.matchName];
    if (table && typeof x === "number" && x >= 1 && x <= table.length) { if (table[x - 1] === null) return noop; x = table[x - 1]; }
    if (typeof x === "string" && AE_IDS[x]) { var p = this; for (var i = 0; i < AE_IDS[x].length; i++) { p = ecProperty.call(p, AE_IDS[x][i]); if (!p) return noop; } return p; }
    var r = ecProperty.call(this, x);
    return (r === null || r === undefined) && typeof x === "string" && /^VISINF Grain Implant-\d+$/.test(x) ? noop : r;
  };
  proto.addProperty = function (x) { return ecAddProperty.call(this, AE_EFFECTS[x] || x); };
  var had = comp.numLayers;
  comp.openInViewer();
  for (var k = 1; k <= comp.numLayers; k++) comp.layer(k).selected = false;
  comp.layer(1).selected = true;
  var res;
  try { res = applyClick("/C:/Users/0/Videos/launch/relate/claudeCode/assets/CRTemulator", "10"); }
  finally { proto.property = ecProperty; proto.addProperty = ecAddProperty; }
  for (k = 1; k <= comp.numLayers - had; k++) comp.layer(k).outPoint = comp.duration;   // it stops a few frames early otherwise
  for (k = 1; k <= comp.numLayers; k++) {
    var l = comp.layer(k);
    if (/^(CC|CC 2|Posterize Time)$/.test(l.name)) l.enabled = false;
    if (/^CRT_LINE/.test(l.name)) l.property("Transform").property("Opacity").setValue(LINES);
  }
  // on the call it is a clean screen; the CRT arrives with the first face
  // so are the desktop shots that open the buying and Claude scenes
  var from = { "FACES · master": 1.7, "BUYING · master": 1.2, "CLAUDE CODE · master": 3.0 }[comp.name]; for (k = 1; k <= comp.numLayers - had; k++) comp.layer(k).inPoint = from;
  writeLn(comp.name + ": CRT " + res + ", " + comp.numLayers + " layers");
}
for (var m = 0; m < MASTERS.length; m++) { var c = byName(MASTERS[m]); if (c && !layerNamed(c, "CRT Effects")) crt(c); }
