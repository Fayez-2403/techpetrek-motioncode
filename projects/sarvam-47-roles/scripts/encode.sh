#!/usr/bin/env sh
# Encode captured frames + the mastered score into an MP4 (H.264 High, yuv420p, BT.709, AAC).
#   sh scripts/encode.sh <frames dir> <out.mp4> [audio, default audio/mix.wav]
set -e
cd "$(dirname "$0")/.."
FR="${1:-out/frames_preview}"; OUT="${2:-out/sarvam-47-roles_preview_540x960_60fps.mp4}"
ffmpeg -hide_banner -loglevel error -y -framerate 60 -i "$FR/%05d.jpg" -i "${3:-audio/mix.wav}" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 17 -preset medium \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 44100 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact "$OUT"
