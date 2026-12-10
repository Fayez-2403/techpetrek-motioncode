# Sarvam AI: 47 roles, sirf coders nahi

A Tech पे Trek reel, made from the motion-studio reel template on 2026-12-07. The rules come from
`docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root) and the `reel-pipeline`, `motion-studio` and `motionmaxxing` skills.

## How this reel is built (read this first)
The film is NOT the Remotion template below. It is a Three.js page in `web/` (Vite, port 54362), and every frame is a pure function of `window.seek(t)`.
1. `node scripts/capture/grab_careers.mjs`: phone-width captures of sarvam.ai/careers and the Motion Designer posting
   → `web/public/img/` + `shots.json` (git-ignored, third-party). Then run
   `python scripts/capture/line_boxes.py posting:motion:req easing` (per-line boxes for the highlighter).
2. `python -X utf8 scripts/audio/fit_timeline.py`: Liam's word times → `web/public/timeline.json` + `captions.json`.
3. `cd web && npx vite --port 54362 --strictPort --host 127.0.0.1`, then `node scripts/capture/frames.mjs --events audio/events.json --gpu`.
4. Score and mix, without -I on the master step:
   `python -I scripts/audio/score_sarvam.py && python -I scripts/audio/mix_vo.py && python scripts/audio/master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2.5`
5. `node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 62.632 --w 1080 --h 1920 --gpu` (resumable; ask first),
   then `sh scripts/encode.sh out/frames_1080 out/sarvam-47-roles_1080x1920_60fps.mp4`.

Results, numbers and what is real: `NOTE.md`. Post kit: `post/`. DM: `DM/SARVAM__sarvam-47-roles.txt`.

## Folder (master studio §15)
| Path | What |
|---|---|
| `assets/inbox, originals, licensed, generated, screenshots` | source media (git-ignored; tracked in docs/asset_manifest.csv) |
| `docs/` | brief, factcheck, asset manifest, style guide, character bible, shot list, animation guide, review log, voiceover, edit decisions, credits |
| `src/` | Remotion: compositions (Reel, Cover), scenes, components (Captions, Transition), animation, ui, audio (cues, word cues), themes, config (voScript, version, audioManifest, scene_labels) |
| `audio/` | beats.json (scripts/analyze_audio.py), takes/ (cached ElevenLabs takes), out/ (lines), clips/, sfx/ |
| `scripts/` | audio/ (vo, timing, score, align), analyze_audio, verify_assets, generate_contact_sheet.sh, render.sh, render.mjs, stills.mjs, export_kit |
| `public/` | fonts, brand logo, audio/ (vo + mix), clips/ (re-encoded -g 24 -bf 0) |
| `out/` | previews, final, cover, QA sheets (git-ignored) |
| `post/` | caption, pinned comment, srt, scene map (scripts/export_kit.py) |

## Commands
```sh
npm run studio                      # preview (Remotion Studio)
python scripts/audio/vo.py reel --stt && python scripts/audio/timing.py     # voice -> SCENE_TIMINGS.json
python scripts/audio/score.py       # score + SFX + -14 LUFS mix
python scripts/analyze_audio.py audio/music.wav --click    # a song: measured beat grid -> audio/beats.json
python scripts/verify_assets.py     # rights + files
node scripts/render.mjs --scale 0.5 # 540x960 motion check  (bash scripts/render.sh --preview runs it + all QA)
node scripts/render.mjs             # 1080x1920 final: ASK FIRST
```
