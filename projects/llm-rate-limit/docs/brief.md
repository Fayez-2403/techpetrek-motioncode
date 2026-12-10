# Brief: LLM Rate Limiting: one request, four numbers

Created 2026-12-07 from the motion-studio reel template. Contract: `docs/TECHPETREK_MASTER_REEL_STUDIO.md`.
User request (verbatim): "make a sexy reel on this one https://x.com/ConsciousRide/status/2129593479244460303 … reel no 2
… please dont ask anything … render in 100" (= 1080). Full 1080 render authorised by that message.

## NEW REEL BRIEF
```yaml
project_title: "LLM Rate Limiting: one request, four numbers"
subject_and_angle: "Akshay Shinde's 3-sheet reference architecture for LLM rate limiting, performed: one real request card (the diagram's own POST /v1/chat/completions) walks the diagram's R1-R9 path while the boxes rise out of the drawing"
primary_source_urls:
  - https://x.com/ConsciousRide/status/2129593479244460303   # Akshay Shinde, "LLM Rate Limiting - System Design Architecture", 6 Dec 2026, 3 images
secondary_reference_urls:
  - https://www.rfc-editor.org/rfc/rfc6585#section-4           # 429 Too Many Requests (only for the code's name)
mode: EXPLAINER
idea: "ONE THING, END TO END (one request down the line) + the source sheet becomes the world"
runtime_seconds: 68
runtime_max_seconds: 75
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"  # Devanagari TTS, Roman captions
voiceover: "Liam, eleven_turbo_v2_5, hi (channel default)"
soundtrack: "ORIGINAL"  # numpy synth, 4 stems, -14 LUFS
hook: "A request card slides into a 'context window' frame and fits with room to spare. Green tick. Then a red 429 stamp slams it. 'Kyun?'"
core_reveal: "Rate limiting is a pipeline, not a counter: estimate, reserve, admit, reconcile (the diagram's 'four moments per request')"
scene_count: 14
featured_source_videos: []
visual_style: "The diagram's own grammar: off-white paper, hand-drawn ink boxes, blue = sync path, green = admitted, red = rejected, orange = queue/async; boxes pop up into ink-outlined paper blocks; warm desk lamp"
logo_file: "web/public/brand/techpe-trek.jpg"
preferred_cta: "Comment LIMIT (DM = link to the 3 diagrams + our text cheat sheet; no free resources promised)"
post_caption: true
cover_image: true
budget: "FREE-FIRST (Liam characters only)"
licensing_requirements: "Akshay Shinde's 3 images quoted for commentary with on-screen + caption credit; everything else built in code"
critical_constraints:
  - "Every number is the diagram's own illustrative number (100 RPM, 100,000 TPM, 20 concurrent, 2,000 + 1,000 = 3,000, bucket 10,000 / 7,000 / refill 2,000 per s, 2,600 actual, 400 released, Retry-After 20); labelled illustrative"
  - "Never say a provider works this way: the sheets say 'generic reference architecture, not any specific provider's internals'"
```

## Logline
A request that fits its context window still gets a 429. We follow one request from the gateway to the GPU and back, and
learn that a rate limit is four moments, not one counter.

## Block brief (motion-studio)
- **FILM:** EXPLAINER, 68 s, one request down the line.
- **BRAND:**
  - HERO: the request card, typed exactly as the diagram's "illustrative request" (POST /v1/chat/completions, model-a, max_tokens 1000, stream true).
  - APP: the diagram itself (sheet 1/3 is the floor of the world).
  - RESULT: admitted, streamed, reconciled (2,600 used, 400 released).
  - SET: a drafting desk with the three sheets.
- **FACTS:** docs/factcheck.md (every line maps to a sheet and panel).
- **FORMAT + RENDERER:** Three.js page (web/, the ai-factory-line engine: ink pass + lens + seek(t)), captured by Puppeteer, 1080x1920 60 fps.
- **TIMELINE:** Liam's word times drive every beat (fit_timeline.py → web/public/timeline.json); the score reads the page's events.
- **BEATS:** hook 429 · ≠ · source pop-up · gateway + identity · estimate · three limits · token bucket · atomic race · decision fork · concurrency slot · stream + reconcile · retries · thesis god's-eye · CTA.
- **LOOP:** the CTA ends on the request card back at the client.
- **CAMERA:** one continuous travelling camera over the paper city, cut on motion at 4 seams (hook→source, race, reconcile, CTA).
- **LOOK:** paper + ink, the sheet's 4 colours, one warm key lamp; terracotta only for the Tech पे Trek CTA.
- **SOUND:** original synth (pencil/paper foley, stamp hits, coin pours, a pulse that tightens at the race), ducked under the voice.
- **CHECKS:** reel_qa.py, look.py G0/G2/G3, measure.py quarters/strobe, Scribe on every line.

## Assumptions made
- The user said "please dont ask anything", so the CTA keyword (LIMIT), the length and the look are my picks.
- The X post has no thread text beyond its title. The 3 images are the whole source, read at 4096x2560.
