---
name: amazon-ergo
description: Amazon Ergo launch reel (39 s) + 4-page video carousel (projects/amazon-ergo); previews done, full 1080 renders await OK; DM ERGO; brand handle @techpetrek
metadata:
  type: project
---

**The brief (2026-12-02).** The user linked aboutamazon.com/amazon-ergo and asked for:
- a 30-40 s reel;
- a CTA on how to use the tech;
- a 3-4 page video carousel whose last page has all the brand follow items.

**Build:** a Three.js scene (web/, Vite :54310), `?mode=reel` or `?mode=car&page=1..4` at 1080×1350.
- The page's own demo files are base64 inside its carousel JSON (data-live). They are decoded and run unchanged, stepped by a virtual clock.
- Prompt tiles flip to the running files on Liam's words.
- The page panels get rings on DOM-measured boxes.
- The CTA is the 4 ways (Bedrock, Hugging Face, coding tools, SageMaker).

**Brand:** handle @techpetrek (from docs/TECHPETREK_MASTER_REEL_STUDIO.md).

**Liam fixes:**
- Ergo → "एर्गो" with a pause after it ("एर्गो को" is heard as "Erg").
- "DeepSWE" was heard as "DeepSeek-V3", so the line says "7 coding benchmarks".
- Kiro → कीरो.

**Status:** FULL RENDERS DONE (2026-12-02): reel 1080×1920 (_ig upload copy + master) and the 4 carousel pages at 1080×1350.

**Carousel voice:** the user asked for ENGLISH-only voiceovers on the carousel videos. Each page has one English Liam line (language en, speed 1.1, scripts/audio/vo_car_en.json). The page is re-timed to the line (fit_car.py → car_timeline.json), with English captions. In English, Kiro is spelled "Keero" and the brand is voiced "Tech pay Trek".

Related: [[source-embeds-not-mascot]], [[dm-folder]], [[benchmark-repo-studio]], [[ai30-model]]
