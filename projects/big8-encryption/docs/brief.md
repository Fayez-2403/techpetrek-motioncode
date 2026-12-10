# Brief: 8 companies, 1 warning: upgrade your encryption

Created 2026-12-03 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

**How to fill it:**
- Fill every field.
- `AUTO`: the agent decides and writes down what it chose.
- `MISSING`: an honest placeholder. It blocks only the scene or export that needs it.

## NEW REEL BRIEF
```yaml
project_title: "8 companies, 1 warning: upgrade your encryption"
subject_and_angle: "8 big tech firms jointly urge stronger (post-quantum) encryption after an NSA warning about undisclosed AI discoveries"
primary_source_urls: ["https://www.bbc.com/news/articles/cm9w9xrkqk5no"]
secondary_reference_urls: []
mode: NEWS_LAUNCH            # NEWS_LAUNCH | SOURCE_COMPILATION | MASCOT_FILM | EDITOR_AURA | PRODUCT_DEMO | EXPLAINER
idea: "the list is the post: 8 logos dock into one vault; real page receipts"            # one of the 20 in .claude/skills/motion-studio/guide/ideas.md (or two combined)
runtime_seconds: 42
runtime_max_seconds: 100
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"  # Devanagari TTS, Roman captions
voiceover: "WRITE_AND_GENERATE_IF_AUTHORIZED"   # ElevenLabs Liam, eleven_turbo_v2_5 hi (channel default)
soundtrack: "ORIGINAL"                           # synthesized score; a user song only with its file + permitted use
hook: "So finally, 8 badi tech companies ek saath aa gayi (the user's hook, exact number 8)"
core_reveal: "OpenAI, Anthropic, Microsoft, Google, Cloudflare, Amazon, Oracle, Apple: upgrade encryption as soon as possible (NSA: not an immediate threat)"
scene_count: AUTO
featured_source_videos: []
visual_style: "Premium cinematic, high-retention, highly original, physically meaningful animation"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "start your post-quantum encryption plan now; follow Tech pe Trek"
post_caption: true
cover_image: true
budget: "FREE-FIRST"
licensing_requirements: "Only owned/authorized/appropriately licensed media; track permissions in docs/asset_manifest.csv"
critical_constraints: ["user: Hinglish, short reel, exact number", "what was discovered is undisclosed: never imply details", "cracks + lattice are illustrations (labelled)"]
```

## Logline
Eight rival companies lock their logos into one vault door, because AI found cracks nobody will describe yet; the page receipts show it, and the NSA's own line keeps it calm.

## Block brief (motion-studio)
Write each block here (see guide/brief.md):
- FILM: 42 s NEWS_LAUNCH, Hinglish, Liam (turbo v2.5, hi, 1.2, seed 5).
- BRAND: HERO = the number 8 on a steel vault door; APP = the BBC article (real crops); RESULT = "upgrade encryption"; SET = graphite vault, amber alert light.
- FACTS: docs/factcheck.md (BBC only; 2026-12-03).
- FORMAT + RENDERER: 1080x1920 60 fps; Three.js scene (web/, served by web/serve.py on :54340; Vite's native binary is blocked here), seek-captured with Puppeteer.
- TIMELINE: web/public/timeline.json from scripts/audio/fit_timeline.py (every beat = a spoken word).
- BEATS: hook 8 crash -> 8 logos dock on their names -> lock turn -> BBC page (eight / as soon as possible) -> NSA paragraph + cracks -> Anthropic cap + paragraph -> Cloudflare cap + Prince quote -> calm: NSA "not immediate", cracks cool -> post-quantum lattice -> brand.
- CAMERA: one door, 9 shots cut on words; caps arrive from 3.5x; 2-frame kick on each seat.
- LOOK: graphite steel, one accent (amber = alert: cracks, page markers), white lattice = protection.
- SOUND: original numpy score (scripts/audio/sound.py): a note per company climbing, clunks, lock, 100 BPM pulse under the threat that drops on "panic mat karo", lattice shimmer, ducked stop before the brand hit; -14 LUFS.
- CHECKS: Scribe per line, reel_qa.py, look.py G0/G2/G3, measure.py strobe/quarters.

## Assumptions made (when the user gave only a topic or URL)
- ...
