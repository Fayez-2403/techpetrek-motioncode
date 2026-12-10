# 10 Tools, 1 Studio: a teardown

A Tech पे Trek reel, started from the motion-studio reel template on 2026-11-30. @anstapnever's post (X 2127145582527644157) says "These 10 open-source tools turn Fable 5.2 into a whole creative studio". We tear that claim down.

**What we found:**
- All 10 tools are Scenario's.
- The code is open: skills (MIT), the Blender plugin (GPL-3.0), the Photoshop plugin (MIT), the 3D dataset (CC BY 4.0). The engine is not: generation costs Scenario credits.
- Two of the post's numbers don't match their sources:
  - "500 AI models" appears nowhere in the Blender README;
  - GameDev OS: the post's video says 64 skills, the repo has 86.

**The film:**
- The claim arrives as a sealed crate. On "teardown" it bursts; an X-ray on "company" shows every link is one maker.
- Each tool is then unscrewed on a light teardown bench into five layers: the shell, the chip that really runs it, the receipt (repo card or the real page), the real output, and the post's claim on the cover, where the verdict is stamped.
- The verdict is a parade of tags: ENGINE: SCENARIO · CU / FREE · CC BY 4.0 / FREE LOOPS · CANVAS / COURSES.
- The CTA board ends it: Comment "STUDIO", Follow / Like / Share / Save, each pressed on its spoken word.

**Status:**
- **Liam preview (current):** `out/studio10-teardown_liam_preview_540x960_60fps.mp4`, 59.7 s. reel_qa 6/7 (only the preview size fails); 0 strobe.
- **Scratch-voice preview (kept):** `out/studio10-teardown_preview_540x960_60fps.mp4`, 65.5 s.
- **Full 1080 render:** needs the user's OK.

DM: `DM/STUDIO__studio10-teardown.txt`. Caption: `post/caption.txt`. Facts: `docs/factcheck.md`. Rights: `docs/asset_manifest.csv`.

## How it is built
| Part | Where |
|---|---|
| Research | `scripts/capture/pages.mjs` (all 10 pages: text, screenshots), `clean_pages.mjs` (cookie banner rejected, the loops recorded live), the GitHub/HF APIs, the raw READMEs (`docs/pages/`, git-ignored) |
| Media | `scripts/capture/fetch_media.py` (each page's own media; 3 GLB + 1 chest from the CC BY dataset), `pack.py` → `web/public` |
| Voice | `scripts/audio/vo_lines.json` → `vo_scratch.py` (or Liam) → `vo_tighten.py` → `fit_timeline.py` (every beat = a word; writes timeline.json + captions.json) |
| Scene | `web/` (Three.js 0.180, Vite :54260): `src/main.js` (studio, crate, camera, verdict, CTA, captions, `seek(t)`), `src/units.js` (the 10 devices), `src/tex.js` |
| Sound | `scripts/audio/score.py` (100 BPM bed + SFX on events) → `mix_vo.py` (duck −10 dB) → `master_score.py` (−14 LUFS, −2.6 dBTP) |
| Frames | `scripts/capture/frames.mjs --gpu` → `scripts/encode.sh <frames> <out.mp4> audio/mix.wav` |
