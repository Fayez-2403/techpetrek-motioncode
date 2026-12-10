---
name: chalk15
description: "\"Mera AI, ek chalk: 15 repos\" reel (projects/chalk15): user's X chalk-film style, own Mumbai-rooftop story; Three.js seek(t) world; 540 preview v4 + cover done, 1080 awaits OK; DM CHALK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-08T13:19:17.743Z
---

User request (2026-12-08): "the very next reel" on an X post of 15 GitHub repos drawn as 3D chalk on the ground: "same styles same video style as in post... but different depictions and story lines".

Built as projects/chalk15:
- **Story:** a Mumbai rooftop from golden hour into night. One chalk stick (the AI) draws all 15 while the chai on the parapet goes cold. It starts and ends beside the chai, so the reel loops.
- **Format:** 59.58 s, Liam Hinglish VO.
- **Picture:** Three.js 0.180 page in web/ (Vite :54280, `window.seek(t)`), captured by scripts/capture/frames.mjs (`--gpu`, about 11 fps at 540).
- **Score:** NumPy, from audio/events.json.
- **Owner:** the post's owner is NOT named or credited (the rule from [[sarvam-47-roles]]).
- **State (2026-12-08):** 540 preview v4 done (`out/chalk15_v4_preview_540x960_60fps.mp4`; v1-v3 deleted in the 2026-12-08 archive, their look_v1-v3 sheets kept). Post kit, `post/cover.png`, NOTE.md gates, review_log rounds 1-6 + Benchmark gate, and the §18 report in the project README are all done. The full 1080 render awaits the user's OK (frames_1080 is about 2.3 GB; C: had 5.3 GB free). DM CHALK.
- **Cover stills:** `frames.mjs --query nocap=1` hides the captions. Then add the title with `analysis/cover_title.py --y 300` (inside the 3:4 crop).

Lessons that cost rounds:
- **Never edit web/ during a capture.** Vite HMR reloads the page and kills the run.
- **Fact-check each VO verb against the README.** "cutaway" for anatomy was unsupported; it was re-voiced as "parts".
- **String lights near camera height (4 m) put wires and bulbs in front of the lens,** and a 16-tile sheet missed it. Fix: run a per-frame clearance check (camera from window.CAMAT against every wire, bulb and pole within 1.5 m in the frustum). The strings now hang at 5 m.
- **Measure text heights in pixels.** I guessed 0.047 H for the names; they measure 0.023-0.031 H (under motionmaxxing's 0.04 H line, reported as a flag).
- **Moving a prop to fix one shot can break another.** The pole move broke the hook and the final frame. Re-check the whole film numerically, not by spot stills.

Related: [[reel-pipeline]], [[repo17-flex]], [[gamedev10-flex]].
