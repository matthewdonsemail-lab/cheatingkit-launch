#!/usr/bin/env bash
# Everything on a fresh Linux GPU box (Ubuntu, NVIDIA driver; e.g. RunPod RTX 3090 / 4090, container disk >= 100 GB):
#   git clone https://github.com/matthewdonsemail-lab/cheatingkit-launch && cd cheatingkit-launch && bash run_on_box.sh
# Steps (each can be skipped with SKIP="media upscale render"):
#   deps     ffmpeg, Node 22, Chrome, unzip, Vulkan
#   media    the footage and clips from the GitHub release (fetch_media.sh, 4.2 GB)
#   upscale  Real-ESRGAN on the camera footage the film shows -> footage/upscaled (expo3d/tools/upscale)
#   render   the whole film -> film.mp4 (expo3d/tools/render.mjs), from the upscaled footage when it is there
# The interviewer swap (Openjutsu) is separate: expo3d/tools/openjutsu (box_setup.sh, swap.py).
set -euo pipefail
cd "$(dirname "$0")"; ROOT=$PWD; SKIP=${SKIP:-}; WORKERS=${WORKERS:-4}
skip() { [[ " $SKIP " == *" $1 "* ]]; }
say() { printf '\n== %s\n' "$*"; }

if ! skip deps; then
  say "deps"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq && apt-get install -y -qq ffmpeg unzip curl wget ca-certificates libvulkan1 vulkan-tools fonts-liberation >/dev/null
  if ! node -v 2>/dev/null | grep -qE '^v(2[2-9]|[3-9][0-9])'; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null && apt-get install -y -qq nodejs >/dev/null; fi
  if ! command -v google-chrome >/dev/null; then wget -q https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb && apt-get install -y -qq ./google-chrome-stable_current_amd64.deb >/dev/null && rm google-chrome-stable_current_amd64.deb; fi
  nvidia-smi --query-gpu=name,memory.total --format=csv,noheader; free -h | head -2; df -h . | tail -1
fi

skip media || { say "media"; bash fetch_media.sh; }

say "the film's code"
cd "$ROOT/expo3d"; npm ci --silent || npm install --silent; npm i --no-save --silent puppeteer-core; cd "$ROOT"

if ! skip upscale; then
  say "upscale (Real-ESRGAN on the used ranges)"
  bash expo3d/tools/upscale/get_realesrgan.sh
  python3 expo3d/tools/upscale/upscale.py
fi

if ! skip render; then
  say "render"
  cd "$ROOT/expo3d"; nohup npm run dev > "$ROOT/vite.log" 2>&1 &
  until curl -s 127.0.0.1:5190 >/dev/null; do sleep 2; done
  URL='http://127.0.0.1:5190/part1.html?export=1'; [ -d "$ROOT/footage/upscaled" ] && [ "$(ls "$ROOT/footage/upscaled" | wc -l)" -ge 20 ] && URL="$URL&upscaled=1"
  echo "rendering $URL on $WORKERS workers"
  node tools/render.mjs --url "$URL" --workers "$WORKERS" --out "$ROOT/film.mp4" --tmp "$ROOT/render_tmp"
  cd "$ROOT"
fi
say "done: $ROOT/film.mp4"
