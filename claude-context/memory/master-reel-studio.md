---
name: master-reel-studio
description: "User's standing rule (2026-10-29): every reel follows docs/TECHPETREK_MASTER_REEL_STUDIO.md and starts as the full folder via motion-studio new_reel.py"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-28T19:27:45.754Z
---

Every reel from now on follows `docs/TECHPETREK_MASTER_REEL_STUDIO.md`. The user wrote it and committed it to the repo.

**What it covers:**
- the NEW REEL BRIEF yaml;
- source audit with factcheck.md;
- 6 film grammars (NEWS_LAUNCH, SOURCE_COMPILATION, MASCOT_FILM, EDITOR_AURA, PRODUCT_DEMO, EXPLAINER);
- a 12-gate pipeline;
- 1-10 review scoring with the three worst problems fixed;
- a §18 delivery report;
- modules A-E and the reference library.

The user said the next reel comes as "the full folder with all components".

**How a reel starts:** `python .claude/skills/motion-studio/scripts/new_reel.py <slug> --title "..."` builds `projects/<slug>/` from `.claude/skills/motion-studio/templates/reel/` (the §15 tree):
- assets/ (git-ignored except .gitkeep);
- 11 docs templates;
- a Remotion src/ (compositions/Reel+Cover, scenes registry with labelled PLACEHOLDERs, components/Captions+Transition, animation, themes/tokens, config/voScript+version+audioManifest+scene_labels);
- scripts/audio (the Genie vo/timing/score/align, re-pathed);
- analyze_audio.py (librosa → beats.json);
- verify_assets.py, generate_contact_sheet.sh, render.sh, render.mjs (writes to the project's out/), export_kit.py.

It was tested: tsc clean, stills render, and beats.json found 136 BPM on Genie's mix (the true tempo).

**Why:** the user's standing contract for reel quality and honesty (rights, real clips, no fake demos).

**How to apply:**
- Scaffold first.
- Fill brief + factcheck before any VO.
- Pick one grammar and run the gates.
- Score review_log.md.

The channel rules win where they differ (say so in the brief):
- Liam on eleven_turbo_v2_5, not v3;
- -14 LUFS, measured;
- ask before the full render;
- never bake commercial songs ([[music-trending-songs]]).

Optional installs it names (remotion-dev/skills, buildwithhanif/claude-animation-skill) need the user's OK.

**Repo note (2026-10-29):** the user committed Genie 4 + Cloudflare as "multiple src" (7b5991e) on `cloudfare_caching`/`repo-readiness`, then switched to `main`, where those projects show only their ignored leftovers. Don't panic about them looking missing.

Related: [[motion-studio-20-repos]], [[reel-pipeline]], [[github-repo-upkeep]].
