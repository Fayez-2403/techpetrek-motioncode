# Brief: What does an AI Engineer do?

Created 2026-12-04 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

The user wrote the script and the visual notes (2026-12-04) and said: "dont ask fro questions ...just finish the reel and
choose whats recommended". Everything marked AUTO below is the agent's choice, written down.

## NEW REEL BRIEF
```yaml
project_title: "What does an AI Engineer do?"
subject_and_angle: "AI Engineer: what the role is, the three layers the work lives in (knowledge, action, reliability), and where a fresher starts"
primary_source_urls:
  - https://x.com/undefinedKi/status/2128505981051048441        # @undefinedKi (Yarchi): AI Engineering in 9 concepts (the inference)
  - https://x.com/_avichawla/status/2066427746134483112         # @_avichawla: full-stack AI Engineering roadmap (the follow-up)
  - https://www.linkedin.com/pulse/linkedin-jobs-rise-2026-25-fastest-growing-india-jrtnc   # LinkedIn Jobs on the Rise 2026, India
secondary_reference_urls:   # one documentation page per concept (docs/factcheck.md)
  - https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  - https://platform.openai.com/docs/guides/embeddings
  - https://arxiv.org/abs/2005.11401
  - https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
  - https://modelcontextprotocol.io/docs/getting-started/intro
  - https://www.anthropic.com/engineering/building-effective-agents
  - https://openai.github.io/openai-agents-python/guardrails/
  - https://github.com/openai/evals/blob/main/README.md
  - https://opentelemetry.io/docs/concepts/observability-primer/
mode: EXPLAINER                 # AUTO: one concept taught on one case, sources on screen
idea: "Career explainer + receipts montage (guide/ideas.md: the list is the post, every claim shown on its own page)"
runtime_seconds: 81.6           # the user's 72 s script at Liam 1.2x, pauses tightened (tighten.py); every word kept
runtime_max_seconds: 100
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"            # Devanagari TTS, Roman captions
voiceover: "ElevenLabs Liam (TX3LPaxmHKxFdv7VOQHJ), eleven_turbo_v2_5, hi, speed 1.2, seed 7"
soundtrack: "ORIGINAL"          # synthesized in scripts/audio/score.py, 116 BPM, D minor -> F major at 'fresher'
hook: "LinkedIn's real 2026 India list counts down 25 -> 2 and locks on AI Engineer on the spoken 'AI'"
core_reveal: "AI engineering is not prompting ChatGPT: it is building knowledge + action + reliability around a model"
scene_count: 21
featured_source_videos: ["@undefinedKi 9-concepts grid video (credited)", "@_avichawla roadmap graphic (credited)"]
visual_style: "Graphite night studio, lit page captures, one lime accent; layer colours are @undefinedKi's own row colours"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "Comment ENGINEER (roadmap reel + PDF), share with a developer friend, follow Tech पे Trek"
post_caption: true
cover_image: true
budget: "FREE-FIRST"            # no generated media; Mixkit Free stock, real captures, Simple Icons logos
licensing_requirements: "Mixkit Free licence only (Restricted clips rejected); page captures used as commentary; creators' works credited on screen"
critical_constraints:
  - "Audience: engineers, freshers, fresh college graduates"
  - "Every element real: screengrabs, stock, logos; no generated pictures"
  - "Keep it in sync: every picture event on a spoken word (src/audio/cue.ts)"
  - "No salary number: 'high-paying' is the user's framing; LinkedIn ranks AI Engineer #2 fastest-growing, #1 is Prompt Engineer and stays visible"
  - "The six-month plan is OUR grouping of Avi Chawla's stages and is labelled as ours"
```

## Logline
A fresher thinks AI engineering means typing prompts into ChatGPT, sees the system a real company needs (documents,
customer questions, actions), learns the three layers that hold it up, and gets a six-month path to start.

## Block brief (motion-studio)
- **FILM:** 81.6 s, 21 scenes, five acts: hook (0-10 s) / what the job is (10-22) / three layers (22-46) / fresher (46-60) / roadmap + CTA (60-81.6).
- **BRAND:** HERO = the AI engineer (the viewer); APP = the systems: LinkedIn, ChatGPT, @undefinedKi's grid, the nine concept docs;
  RESULT = a six-month plan; SET = the graphite studio with lit captures.
- **FACTS:** docs/factcheck.md (16 claims, each with its source and status).
- **FORMAT + RENDERER:** Remotion 4 (React), 1080x1920, 60 fps; Puppeteer page captures (scripts/grab_pages.mjs); numpy score.
- **TIMELINE:** SCENE_TIMINGS.json (from the real take) + src/audio/cue.ts (picture) + src/audio/cues.json (sound). One clock.
- **BEATS:** see docs/shotlist.md (each beat buys one belief).
- **LOOP:** none; ends on the Tech पे Trek mark with the tagline on its words.
- **CAMERA:** a slow push on every scene + page-capture pushes onto the measured sentence; the grid strip pans cell to cell.
- **LOOK:** docs/style_guide.md. Archivo / Inter / JetBrains Mono (OFL). Lime #C5F03A = the point; violet / orange / green = the layers.
- **SOUND:** original score, ducked ~11 dB under the voice; stops before both AI ENGINEER hits; a climbing note per stack tile.
- **CHECKS:** stills per scene, 540 preview, look.py G0/G2/G3, measure.py strobe/quarters, reel_qa.py, STT (Scribe + faster-whisper).
