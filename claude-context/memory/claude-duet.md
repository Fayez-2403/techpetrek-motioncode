---
name: claude-duet
description: "Claude Duet news reel (2026-10-22, variant duet, projects/claude-duet): 50 s Hinglish VO, dark navy/teal, original orb mascot, claude.com receipts; ElevenLabs old key out of credits"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-22T18:23:35.509Z
---

Built 2026-10-22 from the user's master brief TPT-20261022-0900-R01. Variant `duet` (+ `duet_cover`, `duet_cover_clean`), scene `app/src/scenes/duet.ts`, pipeline `analysis/{script_duet,duet_vo,duet_cues,duet_music,duet_mix}.py`, deliverables in `projects/claude-duet/output/`.
- 50.0 s exactly (3000 frames at 60 fps), Liam Turbo hi seed 12 speed 1.08, original 124 BPM synth-pop, chapters cut on beats, events snapped to eighths.
- Facts only from claude.com article + product page (Reddit blocked, HTTP 403, unused). Receipts captured with `app/scripts/shoot_text.ts` (phrase -> element screenshot, cookie banner and sticky header hidden).
- Seek test tool: `app/scripts/determinism.ts --warm` (a fresh Chrome's first 2 canvas frames can differ by 1/255).
- Mix lesson: SFX and risers sitting on key words masked them; `duet_mix.py` reports per-word speech-band SNR.

**ElevenLabs:** the old key ran out on 2026-10-22 (9 credits left). On 2026-10-23 the user saved the new key themselves with `setx ELEVENLABS_API_KEY` (HKCU\Environment; the VS Code process env keeps the old one until restart, so scripts read the registry value first: carbonx_vo.py `_key`). Never write keys to files or memory. The Duet final-mix ElevenLabs STT pass can now be run.

**Why:** the next Claude news reel can reuse this pipeline as is. See [[reel-pipeline]], [[gh-series-voice]].

**2026-11-30:** the old key (fingerprint 16ea…) ran out (29,994/30,000). The user saved a NEW key with setx (2b27…, Starter, 40,000/month). Read HKCU first: a running session's env still holds the old key.
