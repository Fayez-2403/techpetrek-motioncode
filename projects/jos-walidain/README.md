# Qadar: honour your mother and father (Journals of Sunnah)

An 11.47 s Journals of Sunnah reel (2026-12-06), remade from instagram.com/reel/DJiko5ESwHC.
- **Sound:** the same voice and song, added in Instagram ("Use audio"); never baked into our file.
- **Scenes:** five new stick-figure story scenes:
  - Abba carries a beam home to his little son;
  - the grown son honours old Abba;
  - Ammi rocks the baby at night;
  - the son holds an umbrella over old Ammi in the rain;
  - both parents together at sunrise.
- **Words:** the speaker's saying is subtitled in Urdu and English.
- **The hadith:** Ṣaḥīḥ al-Bukhārī 5971 (Muslim 2548), "Your mother ×3, then your father", has its own card with its answers lighting up on the beats, and is in the caption in full.

Start with `NOTE.md`, `docs/factcheck.md` and `post/POSTING.md`.

| Path | What |
|---|---|
| `scripts/data.py` | the one timeline: src/config/walidain.json + SCENE_TIMINGS.json (Scribe words, scenes by frame, hadith reveals, beats) |
| `scripts/docs.py` | docs/shotlist.md, voiceover.md and asset_manifest.csv from the timeline |
| `src/stick/rig.ts` | the stick-figure rig (ported from claude-animation-skills/stick-figure, MIT, extended in jos-watawakkal) |
| `src/stick/scenes.ts` | the five scenes (pure functions of t) |
| `src/compositions/` | Reel.tsx (canvas, Urdu + English subtitles, hadith card, brand, grain), Cover.tsx |
| `audio/ref/` | the reference audio, for the review copy only (git-ignored) |
| `post/` | caption.txt, POSTING.md, cover.png |

```sh
python scripts/data.py && python scripts/docs.py
npx remotion bundle src/index.ts --out-dir out/bundle --log=error && node scripts/stills.mjs out/bundle out/wip/r5 150,240,400,520,680
npx remotion still out/bundle Cover post/cover.png
node scripts/render.mjs --scale 0.5     # 540 preview (silent); 1080 final only after the user's OK
python scripts/verify_assets.py
```
