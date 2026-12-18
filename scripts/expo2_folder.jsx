// Puts the Part 2 exposition comps and their site footage in their own folders.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/ck.jsx"
function folder(n) { var o = find(n); return o || app.project.items.addFolder(n); }
var fc = folder("EXPO2 · Part 2 exposition"), ff = folder("EXPO2 · site footage"), n = 0;
for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i);
  if (/^EXPO2 · \d/.test(it.name)) { it.parentFolder = fc; n++; }
  else if (/^SITE · /.test(it.name)) it.parentFolder = ff; }
writeLn("foldered " + n);
