# Brief: ONE MODEL, 30 LECTURES

Created 2026-12-01 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

## NEW REEL BRIEF
```yaml
project_title: "ONE MODEL, 30 LECTURES"
subject_and_angle: "The user's 'comment AI' DM doc: 30 free AI lectures and courses (Stanford, MIT, Karpathy, 3Blue1Brown, Umar Jamil, Ilya Sutskever). Flex the list and sell the DM: together the 30 build one whole AI model, floor by floor."
primary_source_urls:
  - "https://docs.google.com/document/d/13QTeDO7q1IIv6BfLqmLxhTQtkyOO4pVQ4jVZx3KFOCo (the user's DM doc, exported 2026-12-01 → docs/source_doc.txt)"
  - "the 30 YouTube links in it (docs/lectures.json; metadata via yt-dlp 2026.08.19, fetched 2026-12-01)"
secondary_reference_urls: []
mode: SOURCE_COMPILATION     # the lectures' own footage is the evidence, inside one built hero (the tower)
idea: "ONE X, N UPGRADES (the 18-repos / game-studio format) + 'the list is the post'"
runtime_seconds: 66
runtime_max_seconds: 70      # user: "can put even for 1 min 10 sec also"
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"         # Devanagari TTS, Roman captions
voiceover: "ElevenLabs Liam, eleven_turbo_v2_5, hi, speed 1.2, seed 5"
soundtrack: "ORIGINAL (numpy synth, scripts/audio/score.py)"
hook: "0.0 s: three real lecture clips (Karpathy coding GPT, 3Blue1Brown's attention, Ilya) cut on Liam's words while '151.7 h' rolls up; title lands by 0.8 s"
core_reveal: "30 free lectures = one complete AI model, from neurons to agents; 126 videos, 151.7 hours, ₹0"
scene_count: "hook + 8 floors + flex + CTA"
featured_source_videos: "29 clips, each cut at the video's YouTube 'Most replayed' peak (4 s, 1.0x, credited)"
visual_style: "A 3D transformer tower at night, built floor by floor in Three.js; elevator camera; every lecture is a playing screen that docks into the floor it teaches"
logo_file: "web/public/brand/techpe-trek.jpg"
preferred_cta: "COMMENT \"AI\" (the doc's own keyword: 'Tumne AI comment kiya tha')"
post_caption: true
cover_image: true
budget: "FREE-FIRST (no generation; ElevenLabs ~1k characters)"
licensing_requirements: "Lecture clips: short credited excerpts (4 s max each, 1.0x) for a curation/commentary reel; channel named on every screen; listed in docs/asset_manifest.csv"
critical_constraints:
  - "Every number from YouTube's metadata (docs/lectures.json); views 'as of 1 Dec 2026'"
  - "The floor map is ours (editorial), not a claim by the lecturers"
  - "Doc link #04 is broken (trailing '_' lost): tell the user; the reel uses the working link"
```

## Logline
A viewer sees 30 scattered free lectures snap together, floor by floor, into one working AI model, and learns the whole path from a neuron to an agent costs ₹0.

## Block brief (motion-studio)
- **FILM:** 9:16, 1080x1920, 60 fps, ~66 s, Hinglish Liam VO, original score.
- **BRAND:** HERO = the transformer tower (one built object that grows). APP = YouTube's own lecture footage + its "Most replayed" heatmap. RESULT = all 30 screens lit on one tower, a token runs through it and the model "writes" the CTA. SET = a night "model foundry": dark glass floor, fog, a grid of faint weights below, rim light.
- **FACTS:** docs/lectures.json (YouTube API via yt-dlp): titles, channels, durations, views, playlist sizes, heatmaps, unique totals (126 videos, 151.7 h). docs/factcheck.md has every spoken line.
- **FORMAT + RENDERER:** Three.js scene in web/ (Vite :54290), seek(t) pure, Puppeteer seek-capture (3 GPU workers), ffmpeg encode. Renderer chosen for a real 3D hero with a vertical camera.
- **TIMELINE:** Liam's words → scripts/audio/fit_timeline.py → web/public/timeline.json + captions.json. One file feeds picture, SFX and mix.
- **BEATS:** hook (0-4 s) → build line → 8 floors (neurons 4, tokens 1, attention 5, GPT block 7, training 3, using LLMs 4, agents 4, big picture 2 = 30) → flex (whole tower, 126 videos) → CTA (the model types "comment AI").
- **LOOP:** the final frame (tower top, lit) echoes the hook's lit screens.
- **CAMERA:** an elevator ride up the tower: each floor is a stop; screens fly in toward the lens, then dock on the facade; pull-back reveal at the flex.
- **LOOK:** ink-blue night, warm amber screens, one accent (lime = "docked / done"). Captions in Archivo 800 on solid backing.
- **SOUND:** 120 BPM synth; a note per docked lecture climbing the scale per floor; a floor "slam" per chapter; a ducked stop before the flex hit; music −10 dB under the voice.
- **CHECKS:** reel_qa.py, look.py G0/G2/G3, measure.py strobe/quarters, Scribe + faster-whisper on the voice, benchmark gate in review_log.md.

## Assumptions made
- The keyword is "AI" (the doc opens "Tumne AI comment kiya tha").
- Playlists show one representative lecture (lecture 1, or a video not already on the list); #01 "General Audience" contains only videos already on the list, so it docks as its playlist card (3 thumbnails + its description line).
- Blender and Remotion are not installed; neither is needed (Three.js renderer).
