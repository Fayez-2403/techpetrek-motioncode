# Sirf resume? 7 sites, zero AI slop

A Tech पे Trek reel, made from the motion-studio reel template on 2026-12-07. The rules come from
`docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root) and the `reel-pipeline`, `motion-studio` and `motionmaxxing` skills.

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

## This reel: how it is made
1. **Sites:**
   - `sites/` is the seven demo pages: folio, relay, ink, haveli, barish, ride, chai, plus `slop` (the AI-slop twins).
   - Run `cd sites && npm install && npx vite --port 54370`, then open `/?site=<id>`.
   - Each site's `ASSETS.md` lists its components, skills, fonts and pictures, with licences. The Fontshare fonts and
     the CC0/PD originals are git-ignored; re-fetch them from the URLs there.
2. **Capture:**
   - `node scripts/capture/capture_site.mjs --site <id> --gpu --dpr 2` writes out/sites/<id>.mp4 (2880x1800, 9 s, virtual
     time) and its tour_log.json. The slop twins are captured at DPR 1.5, 4 s.
   - `node scripts/sync_clips.mjs` then hardlinks the clips into public/clips, writes src/reel/tours.json and extracts the
     deck stills.
3. **Voice:**
   - `python -P scripts/audio/vo.py reel --seed 5 [--stt]` uses Liam, turbo v2.5, hi, speed 1.2. Word times come from the
     take's character times.
   - Then `python -P scripts/audio/timing.py` and `python -P scripts/audio/score.py reel`.
4. **Picture:** `src/reel/sites.ts` holds each beat (rip word, tag, camera keys) and `src/components/World.tsx` the one
   world.
5. **Render:** `node scripts/render.mjs --scale 0.5` for the motion check. The full `node scripts/render.mjs` runs only
   after the user's OK.
6. **Cover:** the `Cover` still → post/cover.png.
