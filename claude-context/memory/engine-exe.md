---
name: engine-exe
description: "ENGINE.EXE (projects/engine-exe): teardown-skill 4-stroke single-cylinder simulator; user said it HAS TO GO INTO A REEL (2026-11-15)"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-17T17:37:46.546Z
---

**The build (2026-11-15).** ENGINE.EXE is an interactive 3D simulator of a four-stroke engine, built from the user's long spec with the `teardown` skill (elvarofficial/teardown, installed at ~/.claude/skills/teardown).
- **The engine:** a generic, illustrative single-cylinder, air-cooled, SOHC two-valve design.
- **One mechanical model:** `engineStateAt()` in `sim/engine-shared/kin.js`.
- **Pages:** `engine-live` is the interactive page; `engine-film` is the deterministic tour that `SIM.render(t)` drives.

**Requirement (user, mid-build):** "this has to go in that reel". The simulator must end up inside a reel.

**Why:** the user follows the app-plus-reel pattern used for [[astra-exe]] and [[server-siege]], with the reel captured from the app.

**How to apply:**
- Keep `engine-film` frame-exact, since it is the reel's source.
- Run the reel itself through [[reel-pipeline]]: 9:16, Liam voiceover, the reel_qa gates.
- Ask before running the full render.

**Reel + carousel (2026-11-15/17).**
- **Reel:** `projects/engine-exe-reel`. v1 is 52 s. v2 is 59.2 s, with the made-by-Claude hook and the any-machine CTA the user asked for ("lure audience: made by Claude, make such for any machine"). The voice is still a scratch edge-tts take, because the ElevenLabs key in HKCU returns 401.
- **Carousel:** 4 slides, 1080x1350, no voice (`carousel/render.mjs` → `carousel/out`). The user said the first and last slides matter most.
- **Carousel v2 (2026-11-17):** after the static version the user said "would have been perfect if it was a video carousel… keep all things in English only". It is now 4 seamless 6 s loops at 60 fps, with English slides and caption; the static PNGs are in `out/static`.
- **Gotcha:** an odd frame height (675 at dpr 1) kills libx264, and the renderer then hung forever on the ffmpeg pipe. The script now rounds to even sizes and aborts if ffmpeg exits.
