# Brief: 17 Repos Flex

Created 2026-11-29 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

## NEW REEL BRIEF
```yaml
project_title: "17 Repos Flex"
subject_and_angle: "Flex the 17 repos from @flxrnc's list as ONE motion studio: one camera flight over a blueprint table, a station per repo, each drawn → clay → colour → alive, showing that repo's real output"
primary_source_urls:
  - https://x.com/flxrnc/status/2126420834629845490
  - https://api.github.com/repos/{owner}/{repo}   # stars, 2026-11-29 (docs/repos.json)
secondary_reference_urls: [each repo's README, see docs/factcheck.md]
mode: PRODUCT_DEMO    # a capability reel: the product shown is the stack itself
idea: "repo round-up as one studio (ideas.md: 'the list is the post' + 'the poster is the payoff')"
runtime_seconds: 48.6
runtime_max_seconds: 60
format: "9:16"
resolution: "1080x1920 (preview 540x960)"
fps: 60
language: "Hinglish captions (Roman), music-only picture"
voiceover: "NONE for now: ElevenLabs has 6 credits left. A Liam hook + CTA can be added as a mix-only change after a top-up"
soundtrack: "ORIGINAL: scripts/audio/score.py, NumPy/SciPy synth at 120 BPM, built from web/public/timeline.json + audio/events.json"
hook: "0.0 s: TECH PE TREK neon + '17 GITHUB REPOS = ek poora motion studio', a star counter climbs to 852,909; the 17 pads light one per 16th note"
core_reveal: "17 repos really are a whole studio: every station shows the repo's own output"
scene_count: "1 continuous flight: hook, 17 stations, overview, CTA"
featured_source_videos: []
visual_style: "cozy blueprint studio, warm key light, holograms that bloom, gold path finale"
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "COMMENT 'REPOS' (DM/REPOS__repo17-flex.txt) + Follow / Like / Share / Save pressed on screen"
post_caption: true
cover_image: true
budget: "FREE (no paid generation)"
licensing_requirements: "only our runs or the repos' own example outputs, credited (docs/factcheck.md); no repo logos drawn"
critical_constraints:
  - all 17 repos on screen, each with real stars
  - Tech pe Trek branding clearly flexed (neon, premiere marquee, CTA board with the real logo)
  - a strong CTA: follow, like, share, save, comment REPOS
  - ask before the full 1080 render
```

## Logline
A pen sketches a glowing hologram, a scan ring prints it in clay, a lime ring paints it, and it switches on, 17 times in a row. Then the path that joined them all lights gold into the Tech pe Trek board, where a cursor presses Follow, Like, Share and Save.

## Block brief (motion-studio)
- **FILM:** one continuous camera flight, 48.6 s, music only.
- **BRAND:**
  - HERO = the 17 stations.
  - APP = each repo's own output on its screen.
  - RESULT = the gold path + the CTA board.
  - SET = a blueprint table in a wood studio, night-city windows and corkboards.
- **FACTS:** docs/factcheck.md (F1-F18; real output vs illustration per station).
- **FORMAT + RENDERER:**
  - Three.js 0.180 in web/ (Vite :54250), with a seek(t)-pure scene.
  - Puppeteer seeks each frame; GPU ANGLE D3D11.
  - Post-processing: bloom, a speed-driven radial blur + chromatic aberration, grain and vignette.
- **TIMELINE:** web/public/timeline.json (picture and sound) + audio/events.json (gold passes, exported by the page).
- **BEATS:**
  - hook 0-5;
  - station i is in focus at 5 + 2i: sketch -1.2..-0.55, scan -0.55..-0.15, style -0.15..+0.2, alive +0.2;
  - rise 37.4-40, gold 38.6-41.4, board on 41.4, dive 41.6-44.2, CTA 44.2-48.6.
- **LOOP:** none (it ends on a button).
- **CAMERA:** a warped flight. p = u - (0.78/2π)·sin 2πu, so it lingers at each station and whooshes between, with a hop over each station.
- **LOOK:** wire holograms bloom; screens and plaques are unlit (no bloom on text).
- **SOUND:**
  - kick and claps at 120 BPM;
  - per station: scribble → scan sweep → colour stab that climbs a step per repo → power-on blip → whoosh;
  - 17 gold notes;
  - a ducked stop before the 44.2 drop.
- **CHECKS:** reel_qa.py, look.py G0/G2/G3, measure.py quarters/strobe, stills per station.

## Assumptions made
- The handle is not in any project file, so the CTA says "Tech pe Trek" with the logo instead of guessing an @handle.
- The film grammar is PRODUCT_DEMO: the product is the stack itself.
