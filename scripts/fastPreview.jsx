// Fast preview switch. Turns the heavy looks off (or back on) in every comp: the CRT build (its adjustment layers),
// glows, blurs, lens and displacement effects, the spherize and wallpaper blur, motion blur. Nothing is deleted, only
// switched, so renders get it all back with HEAVY = true. Set HEAVY first: fastOn.jsx / fastOff.jsx do that.
var HEAVY_FX = /^(ADBE Glo2|ADBE Gaussian Blur 2|ADBE Box Blur2|ADBE Channel Blur|ADBE Unsharp Mask2|ADBE Displacement Map|ADBE Wave Warp|ADBE Spherize|ADBE Bulge|ADBE Motion Blur|VISINF Grain Implant|ec\.distort\.cclens|ec\.distort\.spherize)$/;
var HEAVY_ADJ = /^(Global Scale|Lens Distortions|CRT Glow|CRT Effects|Channel Blur|CC|CC 2|Posterize Time|Position Flicker|Glitches|Distortions|Glow|CRT ExposureFIX|spherize|wallpaper blur)$/;
var nFx = 0, nAdj = 0;
for (var i = 1; i <= app.project.numItems; i++) { var c = app.project.item(i); if (!(c instanceof CompItem)) continue;
  for (var j = 1; j <= c.numLayers; j++) { var L = c.layer(j);
    if (L.adjustmentLayer && HEAVY_ADJ.test(L.name)) { L.enabled = HEAVY; nAdj++; continue; }
    try { var fx = L.property("ADBE Effect Parade"); if (fx) for (var k = 1; k <= fx.numProperties; k++) { var e = fx.property(k); if (HEAVY_FX.test(e.matchName)) { e.enabled = HEAVY; nFx++; } } } catch (x) {} } }
writeLn((HEAVY ? "heavy looks ON: " : "fast preview: heavy looks OFF: ") + nAdj + " adjustment layers, " + nFx + " effects");
