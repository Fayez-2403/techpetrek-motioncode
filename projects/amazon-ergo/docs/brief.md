# Brief: Amazon Ergo: one prompt, no human input

## NEW REEL BRIEF
```yaml
project_title: "Amazon Ergo: one prompt, no human input"
subject_and_angle: "Amazon's open-weights model Ergo (launched 2026-12-01). Show what it does with the page's own proof (one prompt -> a working file, no human input), the numbers that matter, then the CTA the user asked for: how YOU can use it (4 ways)."
primary_source_urls: ["https://www.aboutamazon.com/amazon-ergo"]
mode: NEWS_LAUNCH            # source embeds: the page's own demo files, running; the page's own panels
idea: "ONE PROMPT -> THE FILE RUNS: the prompt on one face of a tile, the product on the other (ergo = therefore)"
runtime_seconds: 36          # user: 30-40 s
format: "9:16"; resolution: "1080x1920"; fps: 60
language: "Hinglish"; voiceover: "ElevenLabs Liam, eleven_turbo_v2_5, hi, speed 1.2, seed 5"
soundtrack: "ORIGINAL (numpy synth from the scene's events)"
hook: "frame 0: the real 31-word chess prompt typing on the big orange tile, the word counter climbing; on 'chess' the tile flips to the running game"
core_reveal: "an open model you can run anywhere builds whole apps from one prompt; here is how to use it"
preferred_cta: "COMMENT \"ERGO\" (DM: the 4 ways with official links + prices)"
carousel: "4 video pages, 1080x1350: hook / the numbers / 4 ways to use it / brand follow page (logo, @techpetrek, follow-like-share-save, comment ERGO)"
brand: "Tech pe Trek, handle @techpetrek (docs/TECHPETREK_MASTER_REEL_STUDIO.md)"
```

## Block brief
- **BRAND (theirs, as a grammar, not as our logo):** black ground, bold white grotesk, one orange accent, stepped square tiles (orange → olive → blue) from the launch hero. We never alter the Ergo mark; the hero image is shown as the source, credited.
- **HERO:** the prompt tile that flips into the product. **APP:** the real files Ergo wrote. **RESULT:** chess, black hole, Fourier running. **SET:** a black studio floor, glossy, with the stepped tiles as standing slabs lit warm from the front, cool from behind.
- **FACTS:** docs/factcheck.md. **TIMELINE:** Liam's words → web/public/timeline.json. **RENDERER:** Three.js (Vite), seek-captured; the carousel in the same engine at 1080x1350.
- **CHECKS:** reel_qa.py, look.py G0/G2/G3, measure.py strobe/quarters, Scribe on every line, the benchmark gate.
