#!/usr/bin/env bash
# Sets up Openjutsu (github.com/D3voz/openjutsu, MIT) on a rented Linux GPU box, for the interviewer swap.
# Run it on the box, in the folder you uploaded swap_bundle.tar to:   bash box_setup.sh
# It checks the machine first and stops before downloading anything if it is too small (FORCE=1 to go on anyway).
# Then: ComfyUI + the custom nodes the simple swap needs, the six model files (~50 GB), comfy-api-proxy 0.1.6
# (patched as the README says), the Openjutsu app; and starts the three in the background (logs in $WORK/logs).
set -euo pipefail
WORK=${WORK:-$( [ -d /workspace ] && echo /workspace || echo "$HOME/oj" )}
mkdir -p "$WORK/logs"; cd "$WORK"
say() { printf '\n== %s\n' "$*"; }

say "the machine"
nvidia-smi --query-gpu=name,memory.total --format=csv,noheader || { echo "no NVIDIA GPU visible"; exit 1; }
RAM_GB=$(awk '/MemTotal/ {printf "%d", $2/1024/1024}' /proc/meminfo); DISK_GB=$(df -BG --output=avail "$WORK" | tail -1 | tr -dc 0-9)
echo "RAM ${RAM_GB} GB, free disk ${DISK_GB} GB in $WORK"
if [ "${FORCE:-0}" != 1 ]; then
  [ "$RAM_GB" -ge 60 ] || { echo "STOP: under 64 GB of RAM (the H3 int8 weights stream from RAM). FORCE=1 to try anyway."; exit 2; }
  [ "$DISK_GB" -ge 90 ] || { echo "STOP: under ~100 GB free disk for ~50 GB of models + ComfyUI. FORCE=1 to try anyway."; exit 2; }
fi

say "ComfyUI"
[ -d ComfyUI ] || git clone -q https://github.com/comfyanonymous/ComfyUI.git
python3 -m venv venv && . venv/bin/activate
pip install -q --upgrade pip
pip install -q -r ComfyUI/requirements.txt
pip install -q "huggingface_hub[cli,hf_transfer]" comfy-api-proxy==0.1.6

say "custom nodes (the ones the simple swap uses)"
cd ComfyUI/custom_nodes
for r in ethanfel/ComfyUI-MiniMaxH3-Context-Loop Adudeguyman/ComfyUI-Fantastic-MiniMaxH3-PromptBuilder kijai/ComfyUI-KJNodes \
         Kosinkadink/ComfyUI-VideoHelperSuite D3voz/comfyui-h3-oneclick-swap D3voz/comfyui-websocket-reconnect-fix; do
  d=${r#*/}; [ -d "$d" ] || git clone -q "https://github.com/$r.git"
  [ -f "$d/requirements.txt" ] && pip install -q -r "$d/requirements.txt" || true
done
cd "$WORK"

say "models (~50 GB)"
export HF_HUB_ENABLE_HF_TRANSFER=1
M=ComfyUI/models
get() { mkdir -p "$M/$3"; [ -s "$M/$3/$(basename "$2")" ] || hf download "$1" "$2" --local-dir "$WORK/.hf/$1" >/dev/null && ln -sf "$WORK/.hf/$1/$2" "$M/$3/$(basename "$2")"; echo "  ok $3/$(basename "$2")"; }
get Comfy-Org/MiniMax-H3 diffusion_models/minimax_h3_ref2va_pruned_int8_convrot.safetensors diffusion_models &
get Merserk/MiniMax-H3-INT4-ConvRot qwen3vl_32b_minimax_h3_int4_convrot.safetensors text_encoders &
get Comfy-Org/Qwen3-VL text_encoders/qwen3vl_8b_int8_convrot.safetensors text_encoders &
get Comfy-Org/MiniMax-H3 vae/minimax_h3_video_vae_int8_convrot.safetensors vae &
get Comfy-Org/MiniMax-H3 vae/minimax_h3_audio_vae_fp32.safetensors vae &
get Kijai/MiniMax-H3-experimental loras/minimax_h3_DMAD_4step_full_lora_avg_rank_39_bf16.safetensors loras &
get Comfy-Org/sam3.1 checkpoints/sam3.1_multiplex_fp16.safetensors checkpoints &
wait

say "Node.js 22 and the Openjutsu app"
if ! node -v 2>/dev/null | grep -qE '^v(2[2-9]|[3-9][0-9])'; then
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash >/dev/null; export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm install 22 >/dev/null
fi
[ -d openjutsu ] || git clone -q https://github.com/D3voz/openjutsu.git
python openjutsu/patch_proxy.py
cd openjutsu; [ -f .env.local ] || cp .env.example .env.local; npm ci --silent; npm run build --silent; cd "$WORK"

say "starting ComfyUI (8188), the proxy (8189) and the app (3000)"
nohup python ComfyUI/main.py --listen 127.0.0.1 --port 8188 > logs/comfyui.log 2>&1 &
until curl -s 127.0.0.1:8188/system_stats >/dev/null; do sleep 3; done; echo "  ComfyUI up"
nohup comfy-api-proxy run --max-upload-mb 500 > logs/proxy.log 2>&1 &
(cd openjutsu && nohup npm start > ../logs/app.log 2>&1 &)
until curl -s 127.0.0.1:3000 >/dev/null; do sleep 3; done; echo "  app up"
say "ready: python3 swap.py   (smoke test first: python3 swap.py intQ3)"
