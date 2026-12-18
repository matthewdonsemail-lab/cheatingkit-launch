// EXPO3 · the glyph-shot versions of the Part 2 beats (no text). One shot per beat, built by glyphshot.jsx.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/glyphshot.jsx"
var SHOTS = [
  ["01 · the context problem", "terminal", "stack"], ["01b · turned down, then helped", "orbit", "links"], ["02 · context pipeline", "stack", "links"],
  ["03 · context matching", "links", "stack"], ["04 · the gate", "gate", "orbit"], ["05 · local models", "cubes", "stack"],
  ["06 · how context changes the answer", "bars", "gate"], ["07 · a report your team can use", "split", "links"], ["08 · founders", "network", "orbit"],
  ["09 · what we publish", "lock", "gate"], ["10 · findings, disclosed", "lens", "orbit"]];
var F3 = find("EXPO3 · glyph shots (no text)") || app.project.items.addFolder("EXPO3 · glyph shots (no text)");
var t0 = find("EXPO3 · 02 · stack (test)"); if (t0) t0.remove();
for (var q = 0; q < SHOTS.length; q++) if (typeof V3_ONLY === "undefined" || SHOTS[q][0].indexOf(V3_ONLY) === 0) {
  var s = SHOTS[q], c = glyphShot("EXPO3 · " + s[0], s[1], { tile: s[2] }); c.parentFolder = F3; writeLn("built " + c.name); }
