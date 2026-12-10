---
name: kimi-k31-pro
description: "Kimi K3.1 Pro explainer film (Remotion, not pdoom) in projects/kimi-k31-pro — 16:9 master 138.6 s + 9:16 reel 69.3 s; scratch VO pending ElevenLabs credits"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-24T00:03:05.228Z
---

Independent TechpeTrek explainer "KIMI K3.1 PRO — FROM THINKING TO BUILDING" (started 2026-10-24). The user's brief asked
for **Remotion + Three.js** (not the repo's pdoom engine), so the project is self-contained in
projects/kimi-k31-pro/KIMI_K31_PRO_SOURCE (own git repo, PROGRESS.md, docs/SCENE_BUILD_RULES.md); outputs go to
projects/kimi-k31-pro/*.mp4. Facts only from kimi.ai/blog/kimi-k3-1-pro (snapshots + verifiedClaims.ts, `npm test -- --live`).

**Why:** the user wanted flagship-launch-film craft with strict labelling (B illustrative / C concept), and said "build all at
once, not phase-wise".

Versions (2026-10-24): v1 Hinglish scratch (`*_v1.mp4`), v2 English (edge-tts en-US-BrianNeural, `*_v2.mp4`; `--version v2`
on every audio script + `node scripts/render.mjs <cut> --version v2`), v3 = 90 s music-only "rotate your phone" showcase
(src/v3, 120 BPM timeline.json, `node scripts/render_v3.mjs reel`) — original recreations of the official film's scene types,
labelled "not Kimi output". Kokoro TTS is blocked by the PC's Application Control policy (spaCy DLL).

**How to apply:**
- Voice: ElevenLabs had 8 credits (needs ~520) → film cut to a SCRATCH Edge-TTS voice; swap via audio-src/vo.py (Liam) or
  audio-src/align.py (recorded WAV), then timing.py → score.py → docs.py → scripts/render.mjs.
- Weights "by Nov 4, 2026": a test fails after that date until WEIGHTS_STATUS is re-checked.
- Remotion licence flag (free only for ≤3-employee companies) was raised with the user.
Related: [[reel-pipeline]], [[reel-preferences]], [[gh-series-voice]].
