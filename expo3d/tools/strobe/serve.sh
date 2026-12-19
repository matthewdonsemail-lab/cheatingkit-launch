#!/usr/bin/env bash
# The dev server Strobe renders from: port 5193, serving each video's VP9 copy (transcode.sh) in place of the original.
cd "$(dirname "$0")/../.." && exec npx vite --mode strobe --port 5193 --strictPort --host 127.0.0.1
