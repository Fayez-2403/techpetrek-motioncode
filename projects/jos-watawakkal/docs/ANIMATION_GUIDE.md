# Animation guide: Wa Tawakkal (Journals of Sunnah)

- **Determinism:** every frame is a pure function of t. The opener canvas is redrawn in useLayoutEffect from t only; the rig's
  `rng`/`shake` are seeded. No Date.now, Math.random or timers.
- **One timeline:** scripts/data.py writes src/config/tawakkul.json and SCENE_TIMINGS.json from the reference's measured cuts
  and beats. Change the timing there, never in the components.
- **Cuts by frame:** slots and theme groups carry `f0`/`f1` (60 fps frames) and are picked with `Math.round(t * FPS)`, so a
  cut never slips a frame.
- **Eases:** easeOut / backOut / kf (keyframes) from src/stick/rig.ts in the opener; out3 in the answer. Land decelerates
  (photo settle 70 % in 0.12 s), and the bubbles reach full opacity within two frames (a half-transparent cloud shows its inner arcs).
- **Check with stills:** `npx remotion bundle src/index.ts --out-dir out/bundle --log=error`, then
  `node scripts/stills.mjs out/bundle out/wip/rN 6,198,250,300`.
- **Preview:** `node scripts/render.mjs --scale 0.5` (silent); the review copy is muxed with audio/ref/ref.wav.
