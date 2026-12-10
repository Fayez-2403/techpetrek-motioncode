#!/usr/bin/env bash
# Encode captured frames + audio/mix.wav into an mp4.
#   bash scripts/encode.sh out/frames_preview 30 out/preview/big8-encryption_preview_v1_540x960.mp4
#   bash scripts/encode.sh out/frames_1080 60 out/big8-encryption_1080x1920_60fps.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
FR="$1"; FPS="$2"; OUT="$3"; mkdir -p "$(dirname "$OUT")"
ffmpeg -hide_banner -loglevel error -y -framerate "$FPS" -i "$FR/%05d.jpg" -i audio/mix.wav \
  -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact "$OUT"
