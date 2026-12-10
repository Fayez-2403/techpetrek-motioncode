# NOTE: Amazon Ergo: one prompt, no human input (amazon-ergo)

**Source:** Amazon's launch article (aboutamazon.com/amazon-ergo, Amazon Frontier Model Research, 1 Dec 2026). The user
asked for a 30-40 s reel plus a 3-4 page video carousel, a CTA on how to use the tech, and a last page of brand follow
things.

**The one idea:** the launch page's own claim is "one prompt, no human input". So each demo tile carries the article's
exact prompt on its front, typed word by word with its real word count (31 / 24 / 42), and the REAL file Ergo wrote on its
back, running, and it flips on Liam's word (prompt ∴ product; ergo = therefore). The world is the launch hero's grammar:
black ground, white bold grotesk, one orange accent, stepped tiles (orange, olive, blue) as standing slabs on a reflective
studio floor. The CTA is the page's own four ways to use Ergo, each card with its receipt captured from the page.

## What is real and what is ours
- **Real demos:** the seven "Run the file Ergo wrote" files are stored base64 in the page's carousel data; we decoded them
  (assets/originals/demos) and ran them unchanged. Chess: three real opening moves clicked by square name (the replies are
  the file's own engine). Black hole: the file's own "Observer distance" slider flown 14 → 6.5 r_s (its readout goes
  20.6° → 43.1°). Fourier: our one-stroke star, redrawn by its circles. Black hole + Fourier are stepped by a virtual
  clock (performance.now / Date.now / rAF replaced) so every frame is exact at 30 fps.
- **Real page:** section captures at phone width (DPR 3) with the site's sticky chrome hidden; every highlight ring sits on
  a box measured from the live DOM (docs/highlight_boxes.json), never placed by eye.
- **Facts:** every spoken line is a row in docs/factcheck.md. Two corrections found while checking: the rendered
  architecture panel says context 1M / max output 128K (the page's plain text pairs the labels the other way), and Ergo
  is #2 overall on DeepSWE (Kimi K3.1 Pro 77.9), so the claim is exactly the page's: #1 among U.S. open-weights models.
- **Ours:** the studio, the tiles, the flips, the rings, the CTA cards, the score. Benchmarks are labelled "Amazon's own runs".

## Deliverables (previews)
- Reel: `out/preview/amazon-ergo_preview_v3_540x960.mp4` (38.98 s). Earlier cuts kept: v1 (no cuts), v2 (one strobe).
- Carousel: `out/preview/amazon-ergo_carousel_p{1..4}_preview_v1_540x676.mp4` (6.0 s each; the preview is padded 1 px to
  even height; the final is 1080×1350): 1 the prompt + the game, 2 the numbers (one panel at a time), 3 four ways, 4 brand.
- Post kit: post/caption.txt, post/carousel_caption.txt, DM ERGO in DM/ERGO__amazon-ergo.txt (524 + 616 characters).

## Carousel v2: English-only voiceover (user, 2026-12-02)
Each page now carries Liam reading ONE English line (eleven_turbo_v2_5, language en, speed 1.1; scripts/audio/vo_car_en.json),
and the page is re-timed to it (scripts/audio/fit_car.py → web/public/car_timeline.json): every flip, panel, ring and
button lands on its word; English word captions sit low on the page. Page lengths: 8.6 / 11.9 / 9.9 / 5.9 s. Scribe (en)
hears all four lines as written (retake: "Kiro" was heard "Cairo" → "Keero"; the brand is voiced "Tech pay Trek", shown
"Tech pe Trek"). Mix: music ducked ~10 dB under the voice, −14.0 LUFS, true peak ≤ −2.1 dBTP (scripts/audio/car_score.py).
Bug found: page 4's buttons never showed (a loop variable `b` shadowed the page beats `b`).

## Final renders (2026-12-02)
- **Reel 1080×1920, 60 fps:** `out/amazon-ergo_1080x1920_60fps_ig.mp4` (upload copy, CRF 16 capped 28 Mb/s: 126 MB,
  25.9 Mb/s, SSIM 0.981 vs master) + the master `out/amazon-ergo_1080x1920_60fps.mp4` (CRF 15, 194 MB, 39.8 Mb/s).
  reel_qa **7/7**; G0/G2/G3 PASS (end hold 0.77 s, final shot 8 %); 18 cuts (33 % on onsets on this measure; 44 % on the
  preview of the same mix: the detector's ±80 ms edge); strobe 0; −14.0 LUFS, TP −2.7 dBTP.
- **Carousel 1080×1350, 60 fps, English voice:** `out/amazon-ergo_carousel_p{1..4}_1080x1350_60fps.mp4`
  (8.6 / 11.9 / 9.9 / 5.9 s, 24-31 Mb/s). Each: G0/G2/G3 PASS (end hold 0.62 s), strobe 0, −14.0 LUFS (fixed: the first
  master measured mono, so the stereo file was −11 LUFS; now mastered on the stereo signal and the audio re-muxed).
- **Sharp:** the demos at their native 1080², the page captures at their native 1170 px (DPR 3), frames JPEG q97.

## QA numbers (reel preview v3)
- **look.py:** G0 PASS (38.98 s, audio); G2 PASS; G3 PASS (end hold 0.77 s, final shot 3.26 s = 8 %). 18 cuts, mean
  shot 2.05 s, 8 of 18 on a sound onset (44 %). Motion 2.1/255 (below the human band 4.4-9.8: a calm brand world; the
  energy comes from the word cuts).
- **measure.py:** strobe 0 (v2 had 1 at 33.23 s, fixed); −14.0 LUFS, true peak −2.2 dBTP.
- **reel_qa.py 6/7:** the fail is the 540 preview size.
- **Voice:** Scribe hears all 5 lines as written after retakes ("Ergo" → एर्गो with a pause after it; "DeepSWE" was heard
  "DeepSeek-V3", so the line says "7 coding benchmarks" instead; "Kiro" → कीरो; "fine-tune" stuttered → "fine-tuning").
- **Carousel:** strobe 0 on all four pages; beds −16 LUFS.
- **G1 / G4 by eye:** close shots make every highlighted number readable; one hero tile per frame (the history row is
  ≤ 1/10 of its area).

## Follow-ups that became rules
1. **A launch page's interactive demos are often in its own data** (here base64 in a carousel JSON): decode and run the
   real files instead of screen-recording the page.
2. **Replace a demo's clock** (performance.now, Date.now, requestAnimationFrame) to step it frame-exact.
3. **Shots must be contiguous:** a 40 ms gap between two shot keys becomes a camera sweep = a strobe frame.
4. **A music "stop" before a keyword ducks the music only**: the voice ended 70 ms before the hit.
5. **Overlays (pills, headlines, buttons) go on a layer the floor reflection does not render**, or they mirror-write.
