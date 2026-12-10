---
name: gpt61-terra
description: GPT-6.1 Terra launch reel (projects/gpt61-terra, Remotion, 44.5 s) — cut from OpenAI's own launch film via yt-dlp; drum-roll + 808 score
metadata:
  type: project
---

44.5 s 9:16 Hinglish launch reel, rendered 2026-10-27. The user asked to cut clips from OpenAI's official video (youtu.be/tTuk4pGnT0A) and to use facts from it and openai.com only.
- openai.com returns 403 to WebFetch, so the facts come from the video description and its on-screen text. Benchmarks seen only in search snippets are left out.
- yt-dlp works (AV1 source → transcode to H.264 for OffthreadVideo). The fps=2 contact-sheet labels ran about 1 s early, so check source times with ffmpeg -ss stills.
- The CAD clip says "Shown at actual speed. Some sections omitted." Keep it at 1.0x and carry the label on screen.
- score.py gained "snareRoll" (drum roll, len) and "boom808" sfx kinds. Remotion's stitch temp-dir error on chunk c000: just re-run render.mjs.

Related: [[litellm-startup-hook]], [[reel-pipeline]]
