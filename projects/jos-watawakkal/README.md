# Wa Tawakkal: put your trust (Journals of Sunnah)

A 10.03 s Journals of Sunnah reel (2026-12-06), remade from instagram.com/reel/DZcGIcVitG_.
- **Opener:** four stick figures of four generations, each with a different worry, in one continuous shot.
- **Answer:** 35 Pexels photos of success, peace, wisdom and happiness, cut on the reference's own 35 cut frames, under
  the one Quran verse, aṭ-Ṭalāq 65:3.
- **Sound:** the reference's own music is added in Instagram ("Use audio"). It is never in our file.

The rules come from `docs/TECHPETREK_MASTER_REEL_STUDIO.md`, the JoS rules, and the `reel-pipeline`, `motion-studio` and
`motionmaxxing` skills. Start with `NOTE.md`, `docs/factcheck.md` and `post/POSTING.md`.

## Folder
| Path | What |
|---|---|
| `scripts/data.py` | the one timeline: src/config/tawakkul.json + SCENE_TIMINGS.json (cut frames, beats, opener times, verse) |
| `scripts/prep_images.py` | the 35 Pexels picks (from projects/_dl_pexels_tawakkul) → assets/licensed + 9:16 crops in public/img (git-ignored) |
| `scripts/docs.py` | docs/shotlist.md, voiceover.md (words on screen) and asset_manifest.csv, generated from the timeline |
| `src/stick/` | rig.ts (stick-figure rig, ported from claude-animation-skills/stick-figure, MIT, and extended); opener.ts (world, props, camera, four figures) |
| `src/compositions/` | Reel.tsx (opener canvas, question, montage, theme word, verse card, brand, grain), Cover.tsx |
| `audio/ref/` | the reference audio, for the review copy only (git-ignored) |
| `out/` | previews, review copy, look/ QA sheet (git-ignored) |
| `post/` | caption.txt, POSTING.md, cover.png |

## Commands
```sh
python scripts/prep_images.py && python scripts/data.py && python scripts/docs.py
npx remotion bundle src/index.ts --out-dir out/bundle --log=error
node scripts/stills.mjs out/bundle out/wip/r5 6,198,250,300        # stills by frame
npx remotion still out/bundle Cover post/cover.png                 # cover
node scripts/render.mjs --scale 0.5                                # 540 preview (silent)
node scripts/render.mjs                                            # 1080 final: only after the user's OK
python scripts/verify_assets.py
```
