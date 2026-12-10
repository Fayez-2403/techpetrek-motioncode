# LLM Rate Limiting: one request, four numbers

A Tech पे Trek reel, made from the motion-studio reel template on 2026-12-07. The rules come from
`docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root) and the `reel-pipeline`, `motion-studio` and `motionmaxxing` skills.

## How this reel is built (read this first)
The film is NOT the Remotion template below. It is a Three.js page in `web/` (Vite, port 54361), and every frame is a pure function of `window.seek(t)`.
1. `python -I scripts/build_data.py`: stages Akshay Shinde's 3 sheets and their box crops from `projects/_dl_llm-rate-limit` (git-ignored, third-party).
2. `python -X utf8 scripts/audio/fit_timeline.py`: Liam's word times → `web/public/timeline.json` + `captions.json`.
3. `cd web && npx vite --port 54361`, then `node scripts/capture/frames.mjs --events audio/events.json --gpu`.
4. Score and mix, without -I on the master step:
   `python -I scripts/audio/score_limit.py && python -I scripts/audio/mix_vo.py && python scripts/audio/master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2`
5. `node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 74.862 --w 1080 --h 1920 --gpu` (resumable), then ffmpeg (CRF 14 master + `_ig` copy).
Results, numbers and what is real: `NOTE.md`. Post kit: `post/`. DM: `DM/LIMIT__llm-rate-limit.txt`.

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
