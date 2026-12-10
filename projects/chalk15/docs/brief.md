# Brief: Mera AI, ek chalk: 15 repos

Created 2026-12-08 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

## NEW REEL BRIEF
```yaml
project_title: "Mera AI, ek chalk: 15 repos"
subject_and_angle: "15 GitHub repos for AI-driven 3D, machines, logos, type, physics and video, from a list post on X (2026-12-07).
  We keep that film's style (chalk drawings on the ground that rise into 3D) but tell our own story: a piece of chalk that draws
  everything by itself on an Indian rooftop, from golden hour into night: draw → build → animate → cut → post."
primary_source_urls:
  - "https://x.com/i/status/2130074973821669682  (the list + the style reference; owner not named)"
  - "github.com/<owner>/<repo> for all 15 (REST API JSON + README, saved 2026-12-08 in projects/_dl_x_woodxbt_2130074973821669682/)"
secondary_reference_urls: []
mode: SOURCE_COMPILATION   # a list of real repos, each performed by one depiction in one world
idea: "ONE world, 15 stations (the list-reel pattern of repo17-flex and gamedev10-flex), in the reference's chalk grammar"
runtime_seconds: 55
runtime_max_seconds: 60
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"  # Devanagari TTS, Roman captions
voiceover: "ElevenLabs Liam, eleven_turbo_v2_5 hi, speed 1.2 (channel default)"
soundtrack: "ORIGINAL (NumPy synth, 112 BPM, light chalk-pluck groove) + SFX from the picture's events (real matter-js collisions for the carrom)"
hook: "Frame 0: a rooftop at golden hour, a cup of chai steaming on the parapet, nobody there. A piece of chalk stands up
  on its own and writes '15' across the floor. VO: 'Mera AI ab mere bina kaam karta hai…'"
core_reveal: "15 real repos make the whole chain without you: draw → build → animate → cut → post."
scene_count: 18   # hook + 15 stations + pull-back + end list
featured_source_videos: []
visual_style: "The reference's chalk-on-ground 3D world, on our own set: cement rooftop, pastel chalk, chalk-textured 3D objects,
  golden hour → sunset → night with string lights"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "COMMENT CHALK (DM with all 15 links) + follow Tech pe Trek"
post_caption: true
cover_image: true
budget: "FREE-FIRST"
licensing_requirements: "Picture all code-built (Three.js). Real GitHub page captures as in-world polaroids (commentary on public
  pages). Fonts OFL. Repo licences are quoted, not changed (tldraw and Remotion have their own licences)."
critical_constraints:
  - "Facts from the repos' own README/API text only, never from the post's descriptors (they overclaim in places)"
  - "Star counts are dated (GitHub API, 8 Dec 2026)"
  - "Do not name or credit the post's owner"
  - "No logos redrawn from memory: the repos are named in type, never by a fake logo"
  - "Ask before the full 1080 render"
```

## Logline
Nobody is on the roof. A piece of chalk plans a reel, draws it, builds it, animates it, cuts it and posts it, while the chai on
the parapet goes cold. Fifteen repos do it.

## Block brief (motion-studio)
- **FILM:** a 55 s Tech pe Trek list reel. One continuous chalk world, 15 stations, Liam's voice.
- **BRAND:**
  - **HERO:** the chalk stick (the AI). It moves by itself, never with a hand.
  - **APP:** the 15 repos, each a chalk drawing that becomes real.
  - **RESULT:** the night overview: the whole roof drawn, every station lit.
  - **SET:** a Mumbai-style rooftop terrace (cement floor, parapet, black water tank, clothesline, string lights, skyline).
- **FACTS:** `docs/factcheck.md` (15 repos: owner/repo, stars on 8 Dec 2026, licence, the README sentence each line is based on).
- **FORMAT + RENDERER:** 1080×1920 at 60 fps. Three.js (web/, Vite :54280) with a pure `window.seek(t)`, captured frame by frame
  with headless Chrome (`scripts/capture/frames.mjs`). Captions are DOM, in the same page.
- **TIMELINE:** Liam's word timestamps → `scripts/audio/fit_timeline.py` → `web/public/timeline.json`, which drives every beat.
- **BEATS:** the chain follows the post's own closing line, Draw → Build → Animate → Cut → Post.

| # | Repo | Depiction (ours) | Buys: the viewer… |
|---|---|---|---|
| 0 | hook | the chalk stands up by itself and writes "15"; the chai steams on the parapet, nobody there | …wonders who is drawing |
| 1 | tldraw | the plan on an infinite chalk canvas: five rough boxes (draw/build/animate/cut/post) snap clean, arrows snap between them | …sees the plan, and the snapping |
| 2 | hairline | a row of isometric line figures (a gully-cricket field) turn to follow the chalk tip | …sees figures "answer the pointer" |
| 3 | p5.js | a rangoli drawn by real p5.js code, ring by ring | …sees code make art |
| 4 | Manim | a chalk circle rolls one turn and unrolls its circumference: π | …sees math animate smoothly |
| 5 | sculta | "box \| bevel \| shell \| cut" chalked; a 3D box bevels, hollows, gets a coin slot: a gullak, and a coin drops in | …sees headless 3D modelling as a pipe |
| 6 | cadcraft | a 1BHK floor plan with dimensions and hatching; the walls extrude into 3D | …sees CAD: dimensions, hatches, layers |
| 7 | anatomy | a pressure cooker rises, its whistle blows, then it comes apart into its parts (lid, gasket, vessel, whistle), each labelled | …sees a real machine cut open |
| 8 | logo-design-skill | a word map around "chai" → three chalk marks → one clean badge with its colours | …sees brief → mark → SVG |
| 9 | awesome-design-md | a DESIGN.md sheet lands; three mismatched shop signs restyle to one look | …sees one file style everything |
| 10 | oil-ui | three phone screens, three directions of one screen, side by side; one gets the tick | …sees directions compared |
| 11 | bang-motion | "DHAMAKA" letters punch into the world one by one | …feels kinetic type |
| 12 | matter-js | a chalk carrom board: the striker breaks, the coins scatter (real matter-js) | …sees 2D physics |
| 13 | filmcraft | a chalk timeline: clips from the earlier stations slide in, snap, and a razor cut splits one | …sees an editor |
| 14 | HyperFrames | an `<html>` card on the floor turns into frames, then a playing video tile | …sees HTML → MP4 |
| 15 | Remotion | a flipbook of React frames flips into a moving ball | …sees video from code |
| 16 | pull-back | night: the camera rises over the whole drawn roof, string lights on, the chai cold | …sees the whole chain done |
| 17 | end | a dark chalkboard list: "15 repos", 01-15, "comment CHALK" | …saves it |

- **LOOP:** the end card's chalk lies where the hook's chalk stood up (the roof is the same).
- **CAMERA:** low and gliding, 35-50° down. It never hard-cuts between stations; each station enters as the camera travels.
  One pull-back at the end, then a cut to the list.
- **LOOK:**
  - **Floor:** cement #8d877c (sun) → #2c2f3a (night).
  - **Chalk:** pink #f28cb8, yellow #f4d35e, sky #86c5f4, mint #8ee3c8, lilac #b9a3f2, white #f3f1ea.
  - **3D objects:** chalk-pastel, rough, matte.
  - **Light:** golden hour → sunset → night.
  - **Finish:** grain 0.05.
- **SOUND:**
  - Liam's voice.
  - An original 112 BPM pluck/marimba groove, one note up per station.
  - SFX:
    - chalk scratch while drawing, and a dust puff when an object rises;
    - a coin drop (sculta) and the cooker whistle (anatomy);
    - a thump per letter (bang-motion) and the carrom clacks (from matter-js contacts);
    - a razor snip (filmcraft) and a shutter (HyperFrames).
- **CHECKS:**
  - reel_qa;
  - look.py G0/G2/G3 with the events file;
  - measure.py quarters/strobe;
  - STT on every line (Scribe + faster-whisper);
  - verify_assets;
  - a 360 px phone check of every label.

## Assumptions made
- "Same styles same video style as in post": the chalk-to-3D world, the in-world labels, the gliding camera and the list end card.
  "Different depictions and story lines": everything drawn and the story are ours.
- **Voice:** the channel default (Liam Hinglish), although the reference is music-only. The user asked for voiceovers on the
  earlier list reels (repo17 v2).
- **The repos' order** follows our story (draw → build → animate → cut → post), not the post's order.
- **DM keyword:** CHALK (new; not used by any other reel in DM/).
