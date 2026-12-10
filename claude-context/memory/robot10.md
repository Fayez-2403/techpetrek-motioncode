---
name: robot10
description: "\"Robot kholo: 10 repos\" teardown reel (projects/robot10) from an X list of 10 robotics repos; chalk15 energy; 4 outdated claims fixed on camera; MediaPipe really run on our frame; DM ROBOT"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-09T14:28:58.273Z
---

User request (2026-12-09): the next reel on an X post listing 10 "Google robotics" repos. They asked for "same start, same energy, same productivity as the chalk reel... full teardown" ([[chalk15]]).

Built as projects/robot10:
- **Story:** a rover carrying a cutting chai is torn down on a birch bench. Each part opens on its repo, with the real GitHub page (captured at phone width) sliding in above it. It reassembles into a grid of the 10 cards (the 6 Google/DeepMind ones edged orange), then loops.
- **Tech:** Liam Hinglish, about 74 s. Three.js `seek(t)` in web/ (Vite :54300). Kit copied from [[cad-exe]].
- **Teardown of the post (facts as of 9 Dec 2026):**
  - Gemini CLI is now Enterprise-only; free access moved to Antigravity CLI on 18 Jun 2026.
  - Pigweed moved to pigweed-project.
  - The Cookbook ER notebook moved to robotics-samples, and it is now ER 2.
  - Cartographer is "no longer actively maintained".
  - The $ claims were dropped, and "Google's entire tree" is wrong: ROS 2, Espressif and Cartographer are not Google orgs.
- **Real run:** MediaPipe 1.1.1 ObjectDetector (EfficientDet-Lite0) on the robot's eye frame found cup 0.676 and laptop 0.417 (docs/receipts.md).
- **Not run:** MuJoCo isn't installed and the pip install was denied, so the ghost twin is an illustration. Don't claim a sim run.
- **Owner:** the post's owner is never named.

Lessons:
- **ElevenLabs stumbles on a long hyphenated Devanagari spelling followed by a Hindi particle.** "आर्डुइनो-ई-एस-पी-थर्टी-टू से इसे" stretched to 10 s with garbage. Fix: write the name in English and restructure the line. Also "मेनाजरी" broke; write "Menagerie" in English.
- **The fitter needs the same number of tokens on both sides.** Spell multi-word names as single hyphenated tokens (or split them on both sides).

State: see the project README / NOTE.md. The full 1080 render needs the user's OK. DM file: DM/ROBOT__robot10.txt.
