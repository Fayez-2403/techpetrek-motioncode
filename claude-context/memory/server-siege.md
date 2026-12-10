---
name: server-siege
description: "SERVER SIEGE: playable 3D system-design simulator (projects/server-siege/web, :54240) + 68 s Hinglish reel with Bro as explainer host"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-01T18:00:29.512Z
---

Built 2026-11-01 from the user's long SERVER SIEGE prompt. The user asked to "master prompt it" first; the result is
docs/MASTER_PROMPT.md, and Bro (from [[bro-bhai-series]]) explains "in perfect sync and beats".

- **App:**
  - **Location and stack:** `projects/server-siege/web` (Vite + R3F; node_modules is a junction to aftercode/web), dev on :54240.
  - **Sim:** in src/simulation, deterministic and cohort-based; `bun test` runs 12 checks.
  - **Reel capture:** `?reel=1`, driven by window.seek(t).
- **Reel:**
  - **Picture:** the real capture (web/scripts/capture.ts) with a Remotion overlay (src/compositions/Siege.tsx).
  - **Voice:** Liam VO via scripts/audio/vo_siege.py.
  - **Score and SFX:** scripts/audio/mix_siege.py, at 120 BPM with bar 1 at 3.0 s. The SFX come from audio/out/reel_run.json (web/scripts/export_run.ts).
- **The reel run honestly ends FAIL** (88.2 % success, score 716), and the CTA uses that ("can you beat it?").
  **Why:** the user's honesty rule: SYSTEM RECOVERED and success are shown only when the sim actually meets them.
  **How to apply:** never script the outcome. Change REEL_ACTIONS and re-export, and the overlays follow.
- **Status:** the v3 preview (540x960) has been shown. The full 1080 render needs the user's "render": capture at --scale 1 --every 1 (~15–20 min), then the Remotion render with REMOTION_SIEGE_CLIP=clips/siege_capture.mp4.
- **Not hosted anywhere yet.** The caption promises "details + cheat sheet" in DM, not a link. Deploying would be outward-facing, so ask the user first.
