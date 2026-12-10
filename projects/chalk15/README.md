# Mera AI, ek chalk: 15 repos

A Tech पे Trek reel, made from the motion-studio reel template on 2026-12-08. The rules come from
`docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root) and the `reel-pipeline`, `motion-studio` and `motionmaxxing` skills.

## How this reel is built (read this first)
The film is NOT the Remotion template below. It is a Three.js 0.180 page in `web/` (Vite, port 54280), and every frame is
a pure function of `window.seek(t)` (`window.CAMAT(t)` returns the camera, for the clearance check).
1. `node scripts/capture/grab_repos.mjs`: one logged-out capture of each repo's GitHub page → `assets/screenshots/` and a
   640 px copy in `web/public/shots/` (both git-ignored, third-party; dates in `docs/asset_manifest.csv`).
2. Voice: `python -P scripts/audio/vo_liam.py` (Liam, one take per line in `scripts/audio/vo_lines.json`, cached in
   `audio/takes/`), then `python -P scripts/audio/scribe_check.py` (Scribe read-back) and `stt_check.py` (faster-whisper).
3. `python -P scripts/audio/fit_timeline.py`: Liam's word times → `web/public/timeline.json` + `captions.json`.
4. `cd web && npx vite`, then `node scripts/capture/frames.mjs --events audio/events.json --gpu` writes the 253 picture
   events the score is built from.
5. Score and mix (set `PYTHONIOENCODING=utf-8`):
   `python -P scripts/audio/score.py && python -P scripts/audio/mix_vo.py && python -P scripts/audio/master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2.6`
6. Motion check: `node scripts/capture/frames.mjs --gpu --w 540 --h 960 --fps 60 --from 0 --to 59.58 --out out/frames_preview`
   (resumable: delete the folder for a fresh capture), then `sh scripts/encode.sh out/frames_preview <out.mp4> audio/mix.wav`.
7. Final (ASK FIRST): the same capture with `--w 1080 --h 1920 --out out/frames_1080`, then `encode.sh`.

Never edit `web/` while a capture runs: Vite's hot reload restarts the page and kills the run.

Results, numbers and what is real: `NOTE.md`. Post kit: `post/`. DM: `DM/CHALK__chalk15.txt`.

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

## Delivery report (master studio §18), 2026-12-08
**Status:** the 540×960 motion check v4 is done. The full 1080×1920 render has NOT been made; it waits for the user's OK.

| Item | Path | Verified |
|---|---|---|
| Motion check (current) | `out/chalk15_v4_preview_540x960_60fps.mp4` | ffprobe: 59.58 s, 540×960, 60 fps, 3574 frames, H.264 High yuv420p BT.709, AAC 44.1 kHz stereo |
| Earlier checks | the v1-v3 mp4s were deleted in the 2026-12-08 archive (`docs/PROJECT_ARCHIVE.md`) | their `_qa.json` and `look_v1…v3/` sheets are kept |
| QA | `out/look_v4/` (sheet, strips, gates.json), `out/qa/` (contact sheets, 360 px phone strips, cover 3:4 crop) | numbers in `NOTE.md` |
| Final (after OK) | `out/chalk15_v4_reel_1080x1920_60fps.mp4` | not made |
| Voice | Liam (`TX3LPaxmHKxFdv7VOQHJ`), eleven_turbo_v2_5, hi, speed 1.2, seed 5; lines in `scripts/audio/vo_lines.json`, takes in `audio/takes/` | Scribe reads every line; notes in `docs/voiceover.md` |
| Subtitles | `post/captions.srt` (64 cues, Roman Hinglish, from the word times) | |
| Mix | `audio/mix.wav` (v1 kept as `audio/mix_v1.wav`) | −14.0 LUFS, LRA 1.9, true peak −3.5 dBFS, 0 silent windows |
| Cover | `post/cover.png` (1080×1920, t 53.2 s, no captions, title pills) | inside the 3:4 crop |
| Caption + DM | `post/caption.txt`, `post/POSTING.md`, `DM/CHALK__chalk15.txt` (748 + 546 characters) | |
| Assets and licences | `docs/asset_manifest.csv` | `scripts/verify_assets.py`: 40/40 |

The repo page captures are screenshots of public GitHub pages (news commentary, dated in the manifest). Fonts are OFL,
Droid is Apache-2.0, and the score, mix, picture and cover are our own code. No generated images or video.

**Scenes** (full table in `docs/shotlist.md`):
- the hook: chai, chair, and the chalk writing "15";
- 15 boards: tldraw, hairline, p5.js, Manim, sculta, CADCraft, anatomy, logo-design-skill, awesome-design-md, oil-ui,
  bang-motion, matter-js (the DHAMAKA hit at 40 s), FilmCraft, HyperFrames, Remotion;
- the night wrap over all 15, with the chalk home by the cold chai;
- the chalkboard end card (55.20-59.58 s).

**Still a placeholder or open:** nothing in the picture is a placeholder. Open notes are in `NOTE.md`:
- the floor names measure under 0.04 H;
- the floor is nearly bare at 31.7 s;
- STT hears the brand as "Trek/Track".
