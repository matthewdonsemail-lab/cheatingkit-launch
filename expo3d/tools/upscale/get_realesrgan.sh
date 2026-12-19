#!/usr/bin/env bash
# Fetches realesrgan-ncnn-vulkan (xinntao/Real-ESRGAN, BSD-3) for Linux with its models into tools/upscale/bin, and checks
# that Vulkan sees the GPU. Run from the repo root.
set -euo pipefail
D=expo3d/tools/upscale/bin; mkdir -p "$D"; cd "$D"
if [ ! -x realesrgan-ncnn-vulkan ]; then
  curl -fL -o re.zip https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-ubuntu.zip
  unzip -oq re.zip && rm re.zip && chmod +x realesrgan-ncnn-vulkan
fi
command -v vulkaninfo >/dev/null || { apt-get update -qq && apt-get install -y -qq libvulkan1 vulkan-tools >/dev/null || true; }
vulkaninfo --summary 2>/dev/null | grep -iE "deviceName|GPU" | head -3 || echo "vulkaninfo found no GPU: Real-ESRGAN needs Vulkan (libvulkan1 + the NVIDIA ICD)"
./realesrgan-ncnn-vulkan -h 2>&1 | head -2 || true
