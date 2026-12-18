#!/bin/bash
# Updates the scenes inside the open Effectcraft window, without a new file or window.
# Open it once with: effectcraft.exe --control 9877 claudeCode.ecproj
cd "$(dirname "$0")"; CLI="/c/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe"
for s in ${@:-buildClaudeCode buildBuying buildOpen buildDesktop buildFaces buildYC buildInterview buildDMs buildLogSearch buildReject buildReveal buildPart1 buildExpo applyCRT expo2_01_problem expo2_02_pipeline expo2_03_matching expo2_04_gate expo2_05_models expo2_08_founders expo2_10_findings expo2_01b_frontier expo2_06_modelchart expo2_07_compare expo2_09_report expo2_folder}; do "$CLI" --bridge 9877 script "$PWD/scripts/$s.jsx" || exit 1; done
