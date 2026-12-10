---
name: gta6-clipper
description: "GTA 6 clipper (projects/gta6-clipper): an open rebuild of Rollandex's \"clip GTA 6 with Claude\" method run on IShowSpeed's live; 4 clips + a 40 s Liam teach reel; betrayal clip waits for the VOD"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-20T16:27:59.823Z
---

**The brief (2026-11-20).** The user linked @imrollandex's X video (a 9-minute "How to Make Money Clipping GTA 6 With Claude") and IShowSpeed's live GTA 6 finale (youtu.be/OIeLbmyraRQ).
- **The method,** transcribed in `assets/inbox/rollandex_transcript.txt`: link → audio transcript → loud seconds (+dB) and chat speed → Claude scores 0-10 → facecam on top, gameplay below, captions and hook. Live streams use 1-minute chunks.
- **Our open build:** `scripts/clipper/analyze.py` (loudness vs a rolling 5-minute baseline + faster-whisper), `refine.py` (word timestamps), `cut_clips.py`. `src/compositions/Clip.tsx` is the layout. Speed's facecam box is at 0,306,258,162 of the 720p frame.
- **Delivered** (`out/clips`, all 7/7 QA): 4 clips (`gta6_c2..c5`) and `gta6_HOW_TO_CLIP_teach_reel.mp4` (Liam, 39.9 s). Captions are in `post/captions.txt`.
- **Post-ready (2026-11-22):** `out/post_ready/gta6_HOW_TO_CLIP_teach_reel_POST.mp4` (lossless remux with BT.709 tags, 7/7 QA), `cover_teach_reel.jpg` (game subtitle with profanity blurred), `post/dm_clip.txt` (2 DMs for the "CLIP" comment, 928 + 607 chars, under the 1,000 IG limit).

**Gotchas:**
- The YouTube live DVR keeps only about the last 70 minutes, and `--download-sections` does not work on a live stream. Record from the start early, or cut from the VOD later.
- During this job **C: hit 0 GB** and the session stopped. The user then freed space; several projects vanished, and the user later restored repo-studio. Always check free space before long recordings.
- `--live-from-start` downloads stall when resumed from a `.part` file; start a new file name instead.

**Status:**
- The betrayal clip (1:48:42–1:49:31, my top pick, 8.5/10) needs the VOD once the stream ends.
- A recording of the live (`speed2_*`) is capturing the ending.
- Rights: Speed's clips are meant only for clipping campaigns that cover him. This was flagged to the user.

Related: [[reel-pipeline]], [[source-embeds-not-mascot]]
