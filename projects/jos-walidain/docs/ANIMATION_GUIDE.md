# Animation guide: Qadar (Journals of Sunnah)

- **Determinism:** src/stick/scenes.ts draws every scene from t only. There is no clock or random; the rig's rng/shake are seeded.
- **One timeline:** scripts/data.py writes src/config/walidain.json and SCENE_TIMINGS.json (words, scenes by integer
  frame, hadith reveals, story beats). Change the timing there.
- **Scenes are picked by frame:** `Math.round(t * 60)` against f0/f1, so a cut never slips a frame.
- **Stills:** `npx remotion bundle src/index.ts --out-dir out/bundle --log=error`, then `node scripts/stills.mjs out/bundle out/wip/rN 150,240,400,520,680`.
- **Preview:** `node scripts/render.mjs --scale 0.5`. After it, write `<mp4>.events.json` (the cut frames) so look.py uses the exact cuts.
