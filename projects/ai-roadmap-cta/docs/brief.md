# Brief: 2027 se pehle: AI Engineering Roadmap

Created 2026-12-04 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

**How to fill it:**
- Fill every field.
- `AUTO`: the agent decides and writes down what it chose.
- `MISSING`: an honest placeholder. It blocks only the scene or export that needs it.

## NEW REEL BRIEF
```yaml
project_title: "2027 se pehle: AI Engineering Roadmap"
subject_and_angle: "A CTA reel for Avi Chawla's AI Engineering Learning Roadmap: 2027 is coming and freshers are still guessing which role booms; learn these skills before hiring season (learnable free); walk the 10 stages; comment ROADMAP"
primary_source_urls: ["https://x.com/_avichawla/status/2066427746134483112"]
secondary_reference_urls: ["https://mixkit.co/license/#videoFree", "https://simpleicons.org"]
mode: EXPLAINER            # NEWS_LAUNCH | SOURCE_COMPILATION | MASCOT_FILM | EDITOR_AURA | PRODUCT_DEMO | EXPLAINER
idea: "06 roadmap poster + 10 list-as-post (the list is the post; the poster is the payoff)"            # one of the 20 in .claude/skills/motion-studio/guide/ideas.md (or two combined)
runtime_seconds: 72.03
runtime_max_seconds: 100
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"  # Devanagari TTS, Roman captions
voiceover: "WRITE_AND_GENERATE_IF_AUTHORIZED"   # ElevenLabs Liam, eleven_turbo_v2_5 hi (channel default)
soundtrack: "ORIGINAL"                           # synthesized score; a user song only with its file + permitted use
hook: "Split-flap board over a stuck student: 2026 flips to 2027 on the spoken year; the role row flaps through role names and lands on ?"
core_reveal: "One route from Beginner developer to Full-stack AI Engineer in 10 stages, the same graduate walking it"
scene_count: 17
featured_source_videos: []
visual_style: "Premium cinematic, high-retention, highly original, physically meaningful animation"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "Comment ROADMAP -> the roadmap image in DM (roadmap only, no free resources promised: user note), share with the friend still deciding, follow"
post_caption: true
cover_image: true
budget: "FREE-FIRST"
licensing_requirements: "Only owned/authorized/appropriately licensed media; track permissions in docs/asset_manifest.csv"
critical_constraints: ["no screen grabs of the post: our own replica", "do not explain the role", "CTA = roadmap only; never promise free resources", "free = the skills can be learned free (VO only)"]
```

## Logline
A fresher stuck on "which role will boom in 2027" is frozen into a badge, walks the 10-stage AI engineering route stage by stage, and arrives at Full-stack AI Engineer; then the roadmap goes to your DM.

## Block brief (motion-studio)
- **FILM:** a CTA reel, not a role explainer (user). Hook question → urgency for freshers → the route → CTA.
- **BRAND:** HERO = the graduate (Mixkit 4503) as a traveller badge; APP = the roadmap board (our redrawing); RESULT = every stage checked, end node lit; SET = graphite studio floor, lime = "done / you are here".
- **FACTS:** docs/factcheck.md. Stage titles and items exactly as Avi's list; credited on the board.
- **FORMAT + RENDERER:** 1080x1920, 60 fps, Remotion 4.0.538 (explainer).
- **TIMELINE:** SCENE_TIMINGS.json (word timings) + src/audio/cues.json (score cues keyed to the same words).
- **BEATS:** hook (flap) → fresh (Fresher/Graduate pins, freeze + iris into the badge) → intro (route draws beginner→engineer) → s1..s10 (camera hops station to station, items light on their words) → journey (pull back to the whole poster) → comment (ROADMAP typed, sent, DM reply) → share (paper plane to the friend still deciding) → follow.
- **LOOP:** the share beat returns to the hook's student.
- **CAMERA:** one continuous zoom-to-point camera over the board (no cuts inside the roadmap).
- **LOOK:** graphite + lime; Archivo display, Inter items; Simple Icons logos as bullets.
- **SOUND:** 116 BPM synth score; a twang per station that climbs the D major scale; a silence before "Freshers" and "skills".
- **CHECKS:** reel_qa.py, look.py G0/G2/G3, measure.py strobe/quarters, Benchmark gate.

## Assumptions made (when the user gave only a topic or URL)
- "i cant give resources free" = the CTA offers the roadmap (the image in DM) only; no PDF, no course links, no "free resources" promise. "free" in h02 is about the skills being learnable free.
- "all from link 2" = every stage and item comes from Avi Chawla's post; nothing from @undefinedKi's video.
- Durations are not given by Avi; the reel gives none (no "6 months").
