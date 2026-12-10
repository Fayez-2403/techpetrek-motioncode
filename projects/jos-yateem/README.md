# Late: an orphan's form (Journals of Sunnah)

A 20.32 s **Journals of Sunnah** (@journals_of_sunnah) story reel, made from the motion-studio reel template on 2026-12-08. The
rules come from `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root) and the `reel-pipeline`, `motion-studio` and
`motionmaxxing` skills.

- **The story:** a yateem boy writes "Late" before his father's and his mother's names on a school form. The weight shows as
  cracks on his back, and his Dadi's hand turns them to gold. It ends on Ṣaḥīḥ al-Bukhārī 5304.
- **The sound:** the recitation of the reference reel DgGMB-_NZRO (the end of 2:286). It is added in Instagram with "Use audio"
  from 0:00 and never baked in (see `post/POSTING.md`).
- **Everyone is faceless.** The picture is all code-drawn (`src/story/scenes.ts`).
- **Facts:** see `docs/factcheck.md`. **Review rounds:** see `docs/review_log.md` and `NOTE.md`.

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
npm run studio                                   # preview (Remotion Studio)
python -I scripts/data.py                        # sources -> src/config/yateem.json + SCENE_TIMINGS(.v2).json (asserts verbatim text)
python -I scripts/docs.py                        # shotlist, voiceover, asset manifest, post/caption.txt
python -I scripts/verify_assets.py               # rights + files
node scripts/stills.mjs <bundle> out/wip/rN 0,400,800   # check stills (bundle: npx remotion bundle src/index.ts --out-dir out/bundle-stills)
node scripts/render.mjs --scale 0.5              # 540x960 motion check (silent post file)
node scripts/render.mjs                          # 1080x1920 final: ASK FIRST
```
The `_REVIEW_refaudio` copy (the preview muxed with `projects/_dl_DgGMB-_NZRO/ref.wav`) is for checking sync locally only. Never upload it.

