#!/usr/bin/env bash
# Strobe's Chromium cannot decode H.264. This makes a VP9 copy, <name>.vp9.webm, beside each video the film uses, and the
# Strobe dev server (serve.sh, STROBE_VP9=1) serves that copy in its place. The normal player still uses the originals.
#   tools/strobe/transcode.sh videos.txt     (one absolute path per line; tools/strobe/videos.txt is the film's list)
# Keyframes every 10 frames, as in the proxies, so seeking costs the same. CRF 15 keeps the picture. No audio: the film's
# sound comes from render.mjs's audio pass.
set -euo pipefail
LIST=${1:-$(dirname "$0")/videos.txt}
JOBS=${JOBS:-3}
one() {
  in=$1; out="${in%.*}.vp9.webm"
  [ -f "$out" ] && { echo "have  $out"; return; }
  ffmpeg -nostdin -v error -y -i "$in" -map 0:v:0 -an -c:v libvpx-vp9 -crf 15 -b:v 0 -g 10 -keyint_min 10 \
    -row-mt 1 -tile-columns 2 -deadline good -cpu-used 3 -pix_fmt yuv420p "$out.part.webm" && mv "$out.part.webm" "$out"
  echo "made  $out ($(du -h "$out" | cut -f1))"
}
export -f one
grep -vE '^\s*(#|$)' "$LIST" | tr -d '\r' | xargs -d '\n' -P "$JOBS" -I{} bash -c 'one "$@"' _ {}
