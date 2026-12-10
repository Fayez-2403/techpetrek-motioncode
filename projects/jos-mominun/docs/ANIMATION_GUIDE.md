# Animation guide: To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah)

- **Determinism:** `window.seek(t)` in web/src/main.js is a pure function of t.
  - Scenes are picked by the integer frame `Math.round(t·60)`.
  - Grain is seeded by the frame.
  - No clock, no unseeded random.
  - Earth spin and cloud drift in the return scene use t − 25.40, so the last frame equals frame 0.
- **One timeline:** scripts/data.py → web/public/timeline.json (word times, verse blocks, scenes, cuts). The page and the
  look.py events (out/cut_events.json) both read it.
- **Coordinates:**
  - `dirLL(lon, lat)` matches SphereGeometry's uv.
  - The sky is placed with RA = (0.5 − u)·360 (checked with the LMC/SMC), and world lon = RA − 295. The December sun
    (RA 18h) then sits at SUN = dirLL(−25, −23.44).
- **Render order:**
  1. RenderPass (3D);
  2. UnrealBloom;
  3. OutputPass (ACES);
  4. RenderPass for the photo plates (orthographic, raw sRGB, after tone mapping);
  5. the grade pass (zoom blur, flare, flash, vignette, grain).
- **Photo plates:** an anchor pixel (ax, ay) of the image is placed at screen (cx, cy) with a scale and rotation, eased over the scene.
- **Text:** DOM in #ov (1080×1920 units, scaled to the capture). The capture is a page screenshot, so the type is in every frame.
- **Capture:** `node scripts/capture/frames.mjs` (Puppeteer + Chrome SwiftShader). It is resumable: frames already on disk are skipped.
