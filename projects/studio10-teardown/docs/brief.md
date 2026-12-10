# Brief: 10 Tools, 1 Studio (teardown)

Created 2026-11-30 from the motion-studio reel template. The contract: `docs/TECHPETREK_MASTER_REEL_STUDIO.md`.

## NEW REEL BRIEF
```yaml
project_title: "10 Tools, 1 Studio: Teardown"
subject_and_angle: "@anstapnever's '10 open-source tools turn Fable 5.2 into a whole creative studio', torn down: all 10 are Scenario's; code open, engine paid (credits); two numbers in the post don't match the sources"
primary_source_urls:
  - https://x.com/anstapnever/status/2127145582527644157   # via the fxtwitter API
  - the 10 linked pages (captured 2026-11-30, docs/pages/*.json)
  - api.github.com (3 repos) + huggingface.co/api (dataset)
mode: EXPLAINER              # a teardown: product claims checked against their own sources
idea: "Teardown bench: each tool is a device unscrewed into layers (shell, the chip that really runs it, the receipt, the real output, the claim cover); the verdict is stamped on the post's own words"
runtime_seconds: 65.5        # scratch voice; Liam at 1.2 will come in shorter
format: "9:16"
resolution: "1080x1920 (preview 540x960)"
fps: 60
language: "Hinglish (Devanagari TTS, Roman captions)"
voiceover: "SCRATCH edge-tts hi-IN-MadhurNeural; Liam after the ElevenLabs reset (13 Dec)"
soundtrack: "ORIGINAL: scripts/audio/score.py (100 BPM bed + SFX on every picture event)"
hook: "0.1 s: the post's claim on a sealed crate, a marker circles 'open-source' as it is spoken; 'Sach mein?' shakes it; 'teardown' bursts it; X-ray shows every link is one company; '10 / 10 · SCENARIO'"
core_reveal: "Code open hai, engine Scenario ka: generation pe credits lagte hain"
preferred_cta: "COMMENT 'STUDIO' (DM/STUDIO__studio10-teardown.txt) + Follow / Like / Share / Save pressed on their words"
budget: "FREE (no paid generation)"
licensing_requirements: "Scenario's own showcase media credited as commentary; README images (GPL/MIT repos); 3D models CC BY 4.0 credit 'Scenario'"
```

## Block brief
- **FILM:** one light teardown studio, 10 stations, one voice-led camera.
- **BRAND:**
  - HERO = the 10 devices.
  - APP = each tool's real output on its screen.
  - RESULT = the stamped claims + the verdict tags.
  - SET = a cutting-mat bench and a pegboard wall.
- **FACTS:** docs/factcheck.md (F01-F11, plus a media-rights section).
- **FORMAT + RENDERER:**
  - Three.js 0.180 (web/, Vite :54260), `seek(t)` pure.
  - Puppeteer frame capture on the GPU.
  - Bloom only on the orange engine chips.
- **TIMELINE:** web/public/timeline.json, fitted to the voice's words by scripts/audio/fit_timeline.py.
- **LOOK:**
  - pale studio, ink lines, one accent (signal orange = the paid engine);
  - captions on dark pills;
  - the brand appears in lime only on the CTA board.
- **SOUND:**
  - ratchet clicks on unscrew, a mechanical slide on explode, a stamp thud on each verdict word;
  - the crate burst, the X-ray sweep, CTA clicks;
  - the music ducks −10 dB under the voice.
