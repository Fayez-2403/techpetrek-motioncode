# Review log: Late: an orphan's form (Journals of Sunnah)

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: look-dev stills r1-r3 (2026-12-08)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 7 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6 |
| Composition, camera continuity, depth | 6 |
| Motion quality, easing | – (stills) |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | – (stills) |
| Actor/mascot/product consistency | 5 |
| Media rights and attribution | PASS |
| Overall polish | 5 |

Three biggest problems:
1. **Hands (all scenes):** they read as a mitten and sausage fingers, and Dadi's palm sat on the wrong side of her wrist.
   → Redrawn from traced outlines (HAND_OUT, 41 points; the writing hand WH). The palm is now `wx − sin(rot)·0.55·HS`.
2. **Dadi in the doorway (10.96-11.77 s):** she read as a blob or a bear.
   → A slimmer outline with no leg gap, a rim glow, the dupatta's edge lines and a lantern at (−0.42, −0.88)·h.
3. **Text over the picture:**
   - 4-6 s: the form's printed header sat under the brand and story line 1.
     → A tilt-shift pass on the paper close-ups, and story line 1 moved to after the pull-back (6.49-9.40 s).
   - 12-14 s: her sleeve crossed the story line.
     → The arm enters from the right edge at rot 1.05.

Also fixed:
- **The drop (5.37 s):** it was invisible. → A visible bead for 0.2 s, a spreading wet patch, and "Late" blurring under it. The hand lifts away first.
- **The gold:** it clipped to white. → Gold boost ×(1 + 0.08 m), hot core alpha 0.9 − 0.2 m.
- **The bowed head:** it was a flat black hole. → A blurred headBack with hair.

## Round 2: motion check v1, 540×960 (2026-12-08)
`out/jos-yateem_v1_preview_540x960_60fps.mp4` (+ `_REVIEW_refaudio`, local only)

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 10 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 7 |
| Motion quality, easing | 5 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS |
| Overall polish | 6 |

Three biggest problems:
1. **The end (18.27-20.32 s) read as held.** look.py: G3 FAIL, end hold 2.03 s, with a mean frame change of 0.6/255.
   → The walk camera pushes 1.0 → 1.12, and the pair shrinks (scale 1 → 0.8, feet y 1272 → 1150) over 2.05 s linear.
   Jasmine petals lift off his back, dust drifts in the light, and the stride is longer (lift 0.12 → 0.2).
2. **The night scene was static-ish for 3.33 s** (7.63-10.97 s, with a still run from 7.63-9.03 s).
   - His hands rise into the dua across the cut: lift 0 → 1 over 7.33-8.38 s, so it is mid-move at the cut.
   - Clouds cross the window at 22-34 px/s, the near one veiling the moon about 9-11 s, and the curtain hem sways ±17 px.
   - The cracks pulse like a heartbeat (80 bpm lub-dub, heat 0.35 → 1.0).
   - The push grows to 1.16, with a 100 px truck toward him.
   - The office (1.16 push), the macro (1.10 with a turn) and the gate (a slow drift on to the cut, plus dust) get the same kind of life.
3. **Picture under the text bands** ("dont overlap visuals and texts"):
   - **Office:** the notice board and steel cupboard sat under story line 1. → Low furniture only: a binder shelf and a filing cabinet with tops at y 480.
   - **Office:** the stool legs ran under the Arabic. → They now fade out by y 1215.
   - **Night:** the window and door tops sat under the story line. → They moved down 140 and 90 px.
   - **Night:** the mat ran under the Arabic. → It now ends at 1235, and the push anchors at y 1250, so the room lifts away from the Arabic.
   - **Macro:** the gold and jasmine ran under the Arabic. → A screen-space shadow, clear at 1110 and 0.97 from 1255, with a top shadow behind story line 2.
   - **Walk:** the school sign slid under the hadith card. → The camera rise is capped at 20 px, and the plate is widened to 420 px with type at 32 px.

## Round 3: motion check v2, 540×960 (2026-12-08)
`out/jos-yateem_v2_preview_540x960_60fps.mp4` (silent post file) + `_REVIEW_refaudio` (local only)

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 10 |
| Mobile readability (360 px phone test) | 8 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS |
| Overall polish | 8 |

Remaining notes (not fixed, with reasons):
1. **Cut sync is 0/5 within ±80 ms of an onset.** This is by design: every cut is the reference's own cut frame ×2. The
   reel is a remake on that reel's audio, so the near misses (+237, +173, −277 ms) are where the original cuts.
2. **The form's printed header shows blurred behind the brand handle at 4-5 s and 15-16 s.** It is the paper itself,
   out of focus in the tilt-shift, never sharp text under text.
3. **"Al-Baqarah 2:286" is 26 px at 1080 (8.7 px at 360).** It stays small and quiet, as the channel's reference label.
4. **Dadi in the doorway (10.96-11.77 s) is not on look.py's 16-frame sheet.** It was checked on the stills r7 (11.20 s, 11.67 s).

Numbers (v2):
- **look.py:**
  - **G0:** PASS, 20.32 s matches 20.32 s, audio present (on REVIEW).
  - **G2:** PASS.
  - **G3:** PASS, end hold 0.62 s; the final shot is 2.05 s = 10 %.
  - **Still / static-ish:** no frozen stretch ≥ 0.6 s. At the default 0.35/255 the longest static-ish run is 1.58 s (7.63-9.22 s).
    At the fps-fair 0.175/255 (look.py's threshold is per frame, so 60 fps halves it against the 30 fps reference) it is
    0.60 s (13.53-14.13 s). v1 had 3.33 s.
  - **Mean motion:** 0.7/255 per frame at 60 fps. The reference measures 1.2/255 at 30 fps (same calm register), and its
    longest static-ish run is 0.47 s.
- **reel_qa:**
  - The REVIEW copy passes 5/7. The fails are the 540 size (preview) and −17.3 LUFS: that is the reference's own audio, which
    Instagram plays from its sound page, not our master.
  - The post file passes 4/7: silent by design, so the silence and −70 LUFS checks fail as expected.
- **measure.py strobe:** 0 strobe frames.
- **verify_assets.py:** 12/12 rows pass.
- **STT:** not applicable (no voice of ours). The 19 recited words come from Scribe (ara, probability 1.0), and `data.py` asserts them against the Uthmani text.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] **The concept is original and the hero performs it physically.** The boy writes "Late" twice in his own hand, a drop
  falls, the cracks spread on «طَاقَةَ», his hands rise into the dua, and Dadi's hand turns the cracks to gold. It is all
  acted, not captioned.
- [x] **Every claim is real evidence.** The only claims are the ayah and the hadith, cut out of the saved sources by index and
  asserted verbatim. The story is fictional, and the caption says so. There are no stats.
- [x] **≥ 5 parallel layers per beat.** The night scene, for example, has:
  - the room, with the window sky, moon and clouds, and the curtain;
  - the boy, with his hands and the heartbeat cracks;
  - motes;
  - the door, lamplight and Dadi;
  - the push and truck;
  - the word-by-word Arabic, the English and the story line;
  - grain.
- [x] **The recitation is the timeline.** Every event is keyed to a Scribe word time, and the cuts are the reference's own frames.
- [ ] **Sound from the picture's events:** not applicable. The post file is silent and the user adds the recitation in
  Instagram. We never lay effects or music over Qur'an recitation.
- [~] **Numbers:**
  - Pass: G0, G2 and G3; 0 strobe.
  - Explained: loudness is the reference's own audio; cut sync on onsets is 0 % because the reference's cut grid is kept on purpose.
- [x] **Beyond ONE BOT, 16 REPOS:**
  - a seeded crack network whose colour changes from red to gold by distance from a moving palm, with flowers that grow on its nodes;
  - in-world handwriting ("Late" in Kalam along the pencil's tip);
  - an affine pull-back from a paper close-up into a room with parallax;
  - faceless acting carried entirely by hands and backs;
  - a screen-space shadow system that keeps the picture out of the text bands.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. They are also in motionmaxxing taste/verdicts.md (2026-12-08, jos-yateem) and in NOTE.md.
