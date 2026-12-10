# NOTE: To whom belongs the earth? Al-Muʾminūn 23:84–89, Journals of Sunnah, v2 (2026-12-06)

**Final (the user's OK: "render 1080 sharp"):** `out/jos-mominun_v2_reel_1080x1920_60fps_ig.mp4` is the upload copy.
- **Encode:** x264 CRF 16 capped at 28 Mb/s, High@4.2, yuv420p, BT.709, silent AAC, metadata stripped, faststart.
- **Size:** 74.4 MB, 23.4 Mb/s, 1524 frames, 25.400 s.
- **Master:** `out/jos-mominun_v2_reel_1080x1920_60fps.mp4` (CRF 14, 141.9 MB). Both are encoded from the same JPEG q97
  1080×1920 frames.
- **Review copy:** `…_REVIEW_refaudio.mp4` carries the reference recitation, for checking only. Never upload it.

**The idea:** the questions of 23:84–87 are asked over the things they ask about.
- The opener is built, not found: the Earth's night side from orbit, from real NASA maps. The sun rises over the limb as
  «سَيَقُولُونَ لِلَّهِ» is recited, and its flare swings the camera out to the whole Earth for "to whom belongs the earth".
- That Earth turns into Apollo 8's real Earthrise. Then come Saturn, the Pillars of Creation, M51 and Webb's First Deep Field.
- The deep field zooms through to the Earth, which arrives at the first frame again, so the reel loops.
- The recitation is the reference reel's own (instagram.com/reel/C6Je6YtvE2Z), added in Instagram. Our file is silent.

## Beats (what each buys)
| t (s) | scene | buys |
|---|---|---|
| 0.00–4.32 | 3D orbit: night limb, city lights, the Milky Way core; sunrise over the limb at 3.22 s; 23:89 | the answer, "to Allah", over the whole sleeping Earth before anything is asked; a real event in the first 4 s |
| 4.32–10.23 | the flare swings out to the whole Earth (half day, half night); it turns; its lights swell on «وَمَن فِيهَآ»; it pulls back to the Earthrise size; 23:84 | "the earth and whoever is in it": the whole planet, with its people shown as light |
| 10.23–12.17 | match dissolve into the real Earthrise (AS08-14-2383); 23:85 | our Earth becomes the real one, seen from the Moon: "they will say, to Allah" |
| 12.17–14.52 | Saturn (Cassini PIA17474) | "will you not remember?": a world beyond ours |
| 14.52–17.37 | the Pillars of Creation, tilt up (Webb); 23:86 | "Lord of the seven heavens": where stars are made |
| 17.37–19.57 | M51 (Hubble), push in | "and Lord of the Great Throne": over created heavens only, and the tafsir says the Throne is "the highest of all created things". The Throne is never drawn. |
| 19.57–23.02 | Webb's First Deep Field, push in, zoom-through; 23:87 | "they will say, to Allah": thousands of galaxies |
| 23.02–25.40 | out of the zoom, the Earth eclipsing the sun as a lit ring; the camera arrives at the opening orbit | "will you not fear Him?": back home, and the reel loops |

## Real vs ours
- **Real:**
  - the verses (Uthmani), Saheeh International and Tafsir Ibn Kathir, verbatim (data.py asserts each);
  - the Earth's surface, clouds, city lights and the sky (NASA maps);
  - the five photographs (NASA, ESA/Webb, ESA/Hubble), as published;
  - the recitation (the reference's own, in Instagram only).
- **Ours:**
  - the 3D render: camera, sunrise, flare, atmosphere, the grade;
  - the extra Earth spin (8° over the whole-Earth shot);
  - the layout and word timing.
- **Not generated:** no AI image, voice or music.
- **Not depicted:** the Throne, Allah, the Prophet ﷺ, angels or any person (docs/factcheck.md §5).

## Numbers (preview v2, 540×960, review copy with the reference audio)
- **`analysis/reel_qa.py` (v1, same audio and the same frames outside 4.2–10.4 s): 4/7.**
  - FAIL size: this is the preview.
  - FAIL silences: one 50 ms window at 0.00 s, the recitation's own lead-in.
  - FAIL loudness −12.8 LUFS: the creator's audio, not ours and not in the post file.
  - PASS: h264 yuv420p, 1524 frames at 60 fps (25.400 s), 0 flat frames.
- **`look.py --expect 25.40 --expect-audio`** (exact cut events from data.py, `<mp4>.events.json`):
  - G0 PASS (25.40 s, audio present);
  - G2 PASS;
  - G3 PASS: end hold 0.00 s (the loop ends mid-motion, by design); final shot 2.38 s = 9 %.
  - It detects 5 cuts, and all 6 planned ones are explained by events.
  - Cut sync: 1 of 6 cuts is within ±80 ms of an onset. The detector finds only 3 onsets (≥ 8 dB) in a soft recitation.
    The cuts are on Scribe's word starts.
- **Strobe:** `measure.py strobe`: 0 frames.
- **Assets:** `scripts/verify_assets.py`: 29/29 rows pass.
- **Motion:**
  - The mean luma change is 0.9/255, below the human band. This is a calm recitation reel in deep black.
  - look.py's longest static-ish stretch is 4.85–9.70 s, the same in v1 and v2, because its test is a whole-frame mean.
  - Measured inside the Earth disc with optical flow (Farneback), v2:
    - 0.1 px per frame and 4–5 px per second at 540 in mid-shot;
    - 14.6 px per second during the push and pull-back.
  - v1 turned at 0.9°/s only; v2 adds 8°, eased over 4.2–10.4 s.
  - On top of that come the lights swell (5.6–6.7 s), the push (7.7–9.7 s) and every word lighting as it is recited.
- **By eye:**
  - G1 / G4 on out/look/sheet.jpg: one hero per frame (the Earth, or one photo), with the text block under it.
  - Text never sits on the Moon's horizon, the nebula's brightest part or the galaxy core.
    - The scrim is weighted per scene: 0 on Saturn up to 1 on the Pillars and M51.
  - At 360 px (out/look_final/phone360.jpg) the Arabic and the English read. The tafsir (32 px at 1080) is the smallest text.
    It reads at 360 px but is small; the caption has the key line.
  - G5 (no page chrome): checked by eye only. lint.mjs is for HyperFrames pages, and this page has no corner labels,
    counters or timecodes. The JoS logo and handle are centred at the top.
- **The loop:** the last frame arrives at the frame-0 pose. Earth spin and cloud drift in the return scene run on t − 25.40.

## Numbers (final 1080×1920, review copy with the reference audio)
- **`analysis/reel_qa.py`: 5/7.**
  - PASS: 1080×1920, h264 yuv420p, AAC, 25.400 s / 1524 frames at 60 fps, 0 flat frames.
  - FAIL silences: one 50 ms window at 0.00 s, the recitation's own lead-in.
  - FAIL loudness −12.8 LUFS: the creator's audio, not in our post file (Instagram plays the original sound).
- **`look.py --expect 25.40 --expect-audio`:**
  - G0 PASS;
  - G2 PASS;
  - G3 PASS: end hold 0.00 s, final shot 2.38 s = 9 %;
  - 6 cuts from events, with all 5 detected cuts explained.
- **Strobe:** `measure.py strobe`: 0 frames on the review copy and 0 on the `_ig` copy.
- **`measure.py seam` (the loop):** |last − first| 4.81/255, "visible jump". Split by region on the 1080 frames:
  - the picture above the text: 4.52 (neighbouring frames 4.07–6.45, which is grain), with optical flow 0.12 px median.
    The Earth, the sky and the limb match;
  - the text block: 9.12, because the verse changes from 23:87 back to 23:89 where the recitation itself restarts.
    That change is intended.
  - Side by side: out/look_final/seam.jpg.
- **Sharpness by eye:** full-resolution crops of the `_ig` copy at 8.5 s (text) and 16.4 s (Pillars): crisp diacritics and
  italics, sharp Webb stars and spikes, no blocking (out/look_final/ig_crop_*.png).

## What I would still improve
- The eclipse ring in the return scene is a little bright against the deep field's zoom blur for its first 0.1 s.
- The Earthrise match is exact in size and place, but the lighting angle is matched only roughly (roll −48°).
- At 1080 the SwiftShader capture is ~1.3 s per frame. A GPU capture would be faster, but it was not used, so the look stays
  as it was developed.
