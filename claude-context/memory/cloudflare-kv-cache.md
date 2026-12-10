---
name: cloudflare-kv-cache
description: Cloudflare GLM-5.3 KV-cache exposure reel (projects/cloudflare-kv-cache, Remotion, 55 s, light "KV-pool floor" canvas world); facts via blog.cloudflare.com
metadata:
  type: project
---

55.00 s (3300 frames) Hinglish explainer, built 2026-10-28 from the user's master prompt TPT-20261027-1700-R03, composition `Reel` (+ `Cover` still).
- Facts are re-verified from blog.cloudflare.com/kv-cache-exposure-remediation (26 Oct 2026) in FACTS.md.
  - The post says "other customers' requests", not "previous users".
  - Root cause: pool 681,280 < context 1,048,576, plus an SGLang rejection-path bug.
  - Fix: ~2.04M-token pool, patched SGLang; operators should use v0.5.22+.
  - The HN counts were not used.
- World: src/kv/World.tsx, a canvas pinhole-camera floor of KV pages. Tile colours are a function of t and word cues. The camera is set per scene in CAM.
- V2 (same day, user's ask): Sheetal/Munni hook, voScript.v2.json + SCENE_TIMINGS.v2.json + cues.v2.json, src/kv/HookV2.tsx, VERSION in src/data/version.ts, outputs *_v2_*, 60.00 s. Character cover: src/kv/CoverCharacters.tsx (code-drawn SVG people, no generated images) -> output/cover_v2_characters.png. Munni = the long request (blue), Sheetal = the leaked earlier prompt (violet), names labelled fictional.
- Voice: Liam at speed 1.2, seed 5. The hook comes from seed 6 (`--line-seed h01:6`), because seed 5 stuttered after "text".
- timing.py has `pre` (a designed silence before a line) and BPM 132.
- score.py: F major after the fix, an `lp` bed for the caveat, the bed at 0.45 with duck 0.72. At 1.0 the music masked "ya naya karo".
- STT uses ElevenLabs Scribe; local faster-whisper is blocked by app-control policy.
  - Scribe hears "SGLang" as "SD lang" and "cache" as "cash". Both are quirks of the transcription.

Related: [[reel-pipeline]], [[it-hiring-q2fy27]], [[github-repo-upkeep]]
