#!/usr/bin/env bash
# Encode captured frames to the post file (silent AAC track) and a local review copy with the reference audio.
#   bash scripts/encode.sh out/frames_540 out/jos-mominun_v2_preview_540x960_60fps.mp4
#   CRF=14 bash scripts/encode.sh out/frames_1080 out/jos-mominun_v2_reel_1080x1920_60fps.mp4   (final: sharper)
# The _REVIEW_refaudio copy carries the creator's recitation for checking sync only. Never post it.
set -euo pipefail
cd "$(dirname "$0")/.."
FR="$1"; OUT="$2"; REV="${OUT%.mp4}_REVIEW_refaudio.mp4"
[ -f "$FR/DONE.txt" ] || { echo "no $FR/DONE.txt: the capture is not finished"; exit 1; }
ffmpeg -y -v error -framerate 60 -i "$FR/%05d.jpg" -f lavfi -i anullsrc=r=48000:cl=stereo \
  -map 0:v -map 1:a -c:v libx264 -preset slow -crf "${CRF:-16}" -profile:v high -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT"
ffmpeg -y -v error -i "$OUT" -i audio/ref/ref.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$REV"
cp out/cut_events.json "$OUT.events.json"; cp out/cut_events.json "$REV.events.json"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -show_entries format=duration -of compact "$OUT"
echo "wrote $OUT and $REV"
