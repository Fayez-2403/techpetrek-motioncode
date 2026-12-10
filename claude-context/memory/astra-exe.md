---
name: astra-exe
description: "ASTRA.EXE (2026-10-23): interactive R3F + Rapier celestial-bow physics lab (projects/astra-exe/web, port 54200) + 65 s Hinglish reel captured from its own ?reel=1 mode"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-23T13:57:25.933Z
---

ASTRA.EXE, "The Celestial Weapon Physics Laboratory" (TechpeTrek brief, 2026-10-23). A standalone Vite + React + R3F + drei + Three r186 + Rapier 0.21 app in `projects/astra-exe/web` (`bun run dev`, port 54200). It is not part of the pdoom engine; the reel is captured from the app itself (`/?reel=1`, `scripts/capture.ts`). The README there is the map.

- **Core** (`src/core`): pure TS (fracture = SDF + Voronoi + surface nets, cells grown 0.42·h past their bisectors so the seams vanish; Destructible; BowRig; Projectile; modes; challenges; SimCore). Tests: `bun scripts/test_core.ts` (12 checks) and `scripts/test_browser.ts`.
- **Reel**: `src/reel/shots.ts` (8 sequences, each in a fresh sim; impact times measured by dry-run), `director.ts` (seek(t) pure; `capture.ts det` verifies). Gotchas found: three's setViewOffset changes camera.aspect (restore it on clear); pow() of a negative base and reversed smoothstep give NaN that bloom spreads; reset particle ring heads on clear; prime Rapier's broad phase (one step) before ray casts.
- **Audio**: Liam seed 11 speed 1.1 (`analysis/astra_vo.py`, word groups on anchors); `astra_music.py` (96 BPM, first downbeat 0.5 s, impacts nudged onto the grid); `astra_mix.py` (foley from cues.json; also a no-music mix for Instagram's licensed library).
- Honesty notes the user's brief demanded: the reel's input is scripted through the real controls and its frames are captured offline (disclosed in FACTS.md/README).

Related: [[reel-pipeline]], [[carbon-x]], [[gh-series-voice]].

- **Open-source copy (2026-10-27, for followers):** `share/astra-exe` + `share/astra-exe.zip`. It is the app only: no reel code or folders (the reel flag is renamed `scripted`), no capture/poster scripts, no credentials. It has a README, MIT LICENSE (holder TechpeTrek) and fonts/OFL.txt; npm install + build and 12/12 core tests pass. Regenerate it from projects/astra-exe/web if the app changes.
