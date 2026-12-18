#!/bin/bash
# Rebuilds every scene from scratch (close Effectcraft first). Webcam clips dropped into FACE comps have to be put back after.
cd "$(dirname "$0")"; CLI="/c/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe"
"$CLI" --empty script scripts/buildClaudeCode.jsx --save-as claudeCode.ecproj || exit 1
for s in buildBuying buildOpen buildDesktop buildFaces buildYC buildInterview buildDMs buildLogSearch buildReject buildReveal buildPart1 buildExpo applyCRT expo2_01_problem expo2_02_pipeline expo2_03_matching expo2_04_gate expo2_05_models expo2_08_founders expo2_10_findings expo2_01b_frontier expo2_06_modelchart expo2_07_compare expo2_09_report expo2_folder; do "$CLI" --project claudeCode.ecproj script scripts/$s.jsx --save || exit 1; done
