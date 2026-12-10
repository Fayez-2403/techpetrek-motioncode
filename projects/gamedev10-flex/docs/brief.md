# Brief: 10 Repos, 1 AAA Game Studio

Created 2026-11-30 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

**How to fill it:**
- Fill every field.
- `AUTO`: the agent decides and writes down what it chose.
- `MISSING`: an honest placeholder. It blocks only the scene or export that needs it.

## NEW REEL BRIEF
```yaml
project_title: "10 Repos, 1 AAA Game Studio"
subject_and_angle: "@heyrimsha's list of 10 GitHub repos that turn ChatGPT/Codex into a game studio; flexed as one game level that builds itself, one repo per layer"
primary_source_urls: ["https://x.com/heyrimsha/status/2127329199367364962", "the 10 GitHub repos (docs/repos.json)"]
secondary_reference_urls: ["https://guillaumeblanc.github.io/ozz-animation/samples/", "https://huggingface.co/datasets/scenario-labs/3d-collection"]
mode: SOURCE_COMPILATION   # with a PRODUCT_DEMO streak: Jolt, Recast and gltfpack actually run in the scene
idea: "repo flex as one world (cf. repo17-flex) + 'the level that builds itself'"
runtime_seconds: 54.1
runtime_max_seconds: 60
format: "9:16"
resolution: "1080x1920 (preview 540x960)"
fps: 60
language: "Hinglish"  # Devanagari TTS, Roman captions
voiceover: "ElevenLabs Liam, eleven_turbo_v2_5 hi, speed 1.2, seed 5, stability 0.32 / similarity 0.78 (energetic, user's ask)"
soundtrack: "ORIGINAL"  # 128 BPM E-minor synth bed, scripts/audio/score.py; Jolt impacts from the real sim
hook: "real 3AGameFactory gameplay full-bleed, four engines in four cuts, then the pull-back reveals the studio wall"
core_reveal: "10 repos = every layer of one game: engines, bridges, assets, terrain, physics, animation, navigation, optimisation"
scene_count: 11 lines / 11 beats
featured_source_videos: ["GameFactory-3A README videos 04/05/07/09/16", "Unity-MCP README 14.mp4", "godot-ai 03.gif", "ozz live samples (recorded)"]
visual_style: "a floating game island at dusk inside an engine-editor void; a 2x2 studio wall of engine screens; one repo per layer"
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "Comment GAME (DM/GAME__gamedev10-flex.txt) + follow"
post_caption: true
cover_image: true
budget: "FREE-FIRST (no paid generation; ElevenLabs only)"
licensing_requirements: "README media credited as news-commentary; Scenario models CC BY 4.0; docs/asset_manifest.csv 22/22 pass"
critical_constraints: ["exact README facts only", "label what runs live vs our illustration", "the post's own caveat in the caption", "no logos outside real captures"]
```

## Logline
A viewer sees real AI-made gameplay, asks "AAA from ChatGPT?", and watches ten repos build one level layer by layer, with three of them running for real.

## Block brief (motion-studio)
Write each block here (see guide/brief.md):
FILM / BRAND (HERO, APP, RESULT, SET) / FACTS / FORMAT + RENDERER / TIMELINE / BEATS / LOOP / CAMERA / LOOK / SOUND / CHECKS

## Assumptions made (when the user gave only a topic or URL)
- Reel order groups the bridges (Unity MCP, Godot AI, Unreal MCP) before Scenario; cards are numbered 01-10 in reel order, not the post's order.
- The post's 3 images were screenshots of the ozz, Jolt and GameFactory GitHub pages; we pulled the real media from each README instead.
- Native gltfpack (texture compression) needs a downloaded exe; that run was blocked, so only the npm build's geometry compression (-cc) is claimed.
