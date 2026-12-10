---
name: dsa-binary-search
description: "DSA story reel (projects/dsa-binary-search): Binary Search zero to hero as a Bro & Bhai Hinglish story, the school scale that SNAPS as the one carrier; script v1 awaits user approval"
metadata:
  type: project
---

**The brief (2026-11-22).** The user wants fully animated DSA explainers told as short, relatable Indian stories (students, devs, employees preparing to switch), zero to hero, no filler.
- **References:** @techtapri.ai reel Df6NVkRgC4X (2-character Hinglish cartoon, ~2.8 words/s, pattern elimination) and @jesserurka De5dsuzDx6X. Jesse's MIT skill is cloned read-only at `projects/_refs/explainer-skill` (github.com/jdrurka/explainer-skill). Its Notion page needs a real browser (Playwright, `domcontentloaded` + 12 s wait).

**Script v1** (`docs/script.md`, 280 words, about 90 s):
- **Hook:** 140 crore names → 31 looks.
- **Body:** the 1–100 game (71 in 5 guesses), low/high/mid, the overflow bug (Bloch 2006), git bisect (1000 → 10), binary search on the answer as an exam puzzle (LeetCode 875's numbers → 23).
- **CTA:** "BINARY".
- **Facts:** F1–F11 in `docs/factcheck.md`. The "9 years in Java" claim is deliberately NOT used.

**Status (2026-11-22, paused by the user mid-build):**
- **Script:** approved ("its ok").
- **Voices:** Bro = Liam 1.2, Bhai = Amogh M (FuNEroZdMQWScvkSu4Xt) at 1.2.
  - `scripts/audio/vo_duo.py` makes one take per speaker and tightens the pauses between phrases.
  - All 31 lines pass Scribe. The "LeetCode" line was changed to "Iska asli naam" because the voice said "lead code"; "Build" is spelled बिल्ड.
- **Timeline:** `scripts/audio/timing_duo.py` writes `SCENE_TIMINGS.json` (94.9 s, the named `ev` beats), `public/audio/vo.wav` and `src/config/mouth.json`.
- **Picture:** built in Remotion + SVG.
  - Hosts: `src/chars`. Captions: `components/Bubble.tsx`.
  - The scale: `scenes/ScaleBar.tsx`.
  - Scenes: Hook, Problem, Game, Code (Java, Bloch's overflow bug), Office (git bisect), Hero, Exam (+ border), Payoff (+ Cta).
- **Checks:** look-dev stills v1 are in `out/wip/sheet_v1_*.jpg`. The fixes from them are applied and type-check clean.
- **Preview v1 done (2026-11-22):** `out/dsa-binary-search_v1_preview_540x960_60fps.mp4`, 94.9 s.
  - QA 5/7 (size + over 60 s, both expected), −14.7 LUFS, look.py G0/G2/G3 PASS, 0 strobe frames, STT on the mix clean.
  - The mix is `scripts/audio/mix_duo.py` (original lo-fi at 92 BPM + synth SFX).
  - The post kit is `post/caption.txt` and `post/dm_binary.txt` (10 problems + template).
  - `render.mjs` was patched for the dialogue timeline (it chunks by frames).
- **Next:** the full 1080x1920 render ONLY after the user says OK (`node scripts/render.mjs`).
- **Gotcha:** `node_modules` is a junction to `gta6-clipper/node_modules`.

Related: [[bro-bhai-series]], [[reel-pipeline]], [[source-embeds-not-mascot]]

**v2 "Pehchaan" cut (2026-11-22, the user's brief):** v1 stays a preview only.
- **Shape:** "Arre yaar kal interview hai" → simple binary search on one scale (20 s) → Bhai in a tie plays the interviewer with 5 question types (sorted, rotated, sqrt, min speed, O(log n)), each card highlighting its giveaway words + a stamp + its clue → 3 clues → BINARY CTA.
- **Preview:** `out/dsa-binary-search_v2_preview_540x960_60fps.mp4`, 65.9 s, QA ok, Scribe clean.
- **Render:** `node scripts/render.mjs --scale 0.5 --ver v2` (composition ReelV2, its own mix `public/audio/mix_v2.wav`).
- **Facts:** "most asked" is worded as "interview favourite"; there is no public frequency data (factcheck V7).
