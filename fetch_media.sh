#!/usr/bin/env bash
# Downloads every media file the film uses that is too big for git (the camera footage the film plays and the raw takes it
# cuts from, Part 2's site and news clips) from this repo's GitHub release "media", into the paths media_manifest.txt lists.
# Run from the repo root:  bash fetch_media.sh        (needs curl; gh is used if it is there)
set -euo pipefail
REPO=${REPO:-matthewdonsemail-lab/cheatingkit-launch}; TAG=${TAG:-media}
while read -r p; do
  [ -z "$p" ] && continue; [ -s "$p" ] && { echo "have $p"; continue; }
  mkdir -p "$(dirname "$p")"; n=$(basename "$p")
  curl -fL --retry 5 -o "$p.part" "https://github.com/$REPO/releases/download/$TAG/$n" && mv "$p.part" "$p" && echo "got  $p"
done < media_manifest.txt
