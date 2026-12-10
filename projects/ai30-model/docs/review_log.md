# Review log: ONE MODEL, 30 LECTURES

## Round 1: stills (2026-12-01): r1 (21 stills), r2, r3
| Category | Score |
|---|---|
| Opening hook clarity and strength | 6 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6 |
| Composition, camera continuity, depth | 7 |
| Motion quality, easing | 7 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | n/a (no mix yet) |
| Media rights and attribution | PASS (channel on every card, 4 s excerpts, asset_manifest.csv) |
| Overall polish | 6 |

Three biggest problems:
1. `21.5 s, 46 s, 56.5 s`: white slides / notebooks bloom into glare (video planes at 1.0, bloom threshold 0.86) → video ×0.84, threshold 0.9, strength 0.42.
2. `66.4 s`: the CTA panel is cropped (camera 4.9 m from a 3.0 m panel) and the beacon shines through it → camera 7.5 m, beam fades out from `cta − 0.2 s`.
3. `0.0 s`: the first frame read "0.0 hours" (a rolling counter) → the real 151.7 from frame 0, arriving from 1.22× oversize, a 7 % bump on "ghante".
Also: floor signs 1.5 → 1.05 m (cropped at the frame edge); GPT-block emissive 0.9 → 0.16; #23 named on the last word of its line had a 0.35 s hold → docks on "transformer" (0.95 s); the elevator rise starts 0.5 s (was 0.62) before each slam.

## Round 2: motion check, preview v1 (540×960 with sound, 2026-12-01)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6 |
| Composition, camera continuity, depth | 7 |
| Motion quality, easing | 7 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Media rights and attribution | PASS |
| Overall polish | 5 |

Three biggest problems:
1. `53-68 s`: cards (#30, #17), the flex type and the CTA chips render BLANK in the long capture: Chrome discards 2D canvas contents under memory pressure before first upload → `renderer.initTexture` on every static texture at load; Seq cache 50 → 30.
2. `10.6-11.4 s`: after the rewind the camera looks at empty city (an empty frame) → it holds on the plinth: "0.0 h of lectures".
3. `61-63 s`: the pull-back's radial blur smears "126 videos" → blur × (1 − 0.85 × flex type visible).

## Round 3: preview v2 → v3 (2026-12-02)
v2: `measure.py strobe` = 1 frame at 35.80 s: #24 faded in through a half-transparent first frame over #28 (luma 80 → 56 → 78) while #28's card was still up (its fade followed the eased dock curve, ~0 for the first frames).
Fix: screens cut in at full opacity on their word (still landing from oversize); the outgoing card clears in 0.1 s of real time. Re-captured all 4,093 frames → **v3**.

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Media rights and attribution | PASS |
| Overall polish | 8 |

Numbers (v3, `out/preview/ai30-model_preview_v3_540x960.mp4`):
- reel_qa.py 4/7: the fails are the 540 preview size, 68.2 s > 60 s (user allowed up to 70 s) and the planned 150 ms stop before the flex hit at 60.75 s. H.264 yuv420p, AAC, −14.0 LUFS, 0 flat frames pass.
- look.py: G0 PASS (68.22 s vs 68.2 planned, audio), G2 PASS, G3 PASS (end hold 0.67 s, final shot 12.15 s = 18 %). 29 cuts, mean shot 2.27 s; 13 of 29 cuts on a sound onset (45 %). Motion 4.0/255 (human band 4.4-9.8: just under).
- measure.py strobe: 0 frames. True peak −2.6 dBTP, LRA 1.5 LU.
- STT: Scribe hears all 12 lines as written (after 2 retakes: LLaMA → लामा, "saare 30" heard "30.5" → "sabhi 30"); faster-whisper small is rough on the English words (as on every reel), Scribe is the main check.
- G1 by eye: clips and cards readable; card titles ≈ 0.025 H (below motionmaxxing's 0.04 H rule; the clip itself is 0.27 H). G4 by eye: one hero per frame (an outgoing screen is ≥ 2× smaller). G5: no HTML chrome (a Three.js canvas; captions only).

Remaining (not fixed): the GPT-block stack still shows a soft bloom flare; card titles could be larger.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] **Original concept, performed physically:** the model itself is the hero: a tower that builds itself floor by floor; every lecture physically docks into the part it teaches; the finished model types the CTA.
- [x] **Every claim is real evidence in-world:** 29 real clips at each video's own most-replayed peak, YouTube's numbers on every card, the heatmap curve drawn from the API, GPT-2's real token split, the odometer summing real unique hours to 151.7.
- [x] **≥ 5 parallel layers per beat:** elevator camera + floor slam (shock ring, flash, shake) + the screen flying in with its real footage + the card (numbers + curve) + the floor's own mechanism + 30 docked tiles still playing + the odometer + word captions + dust. No action twice in a row (8 different mechanisms, the camera alternates sides).
- [x] **Voice is the timeline:** every floor slams on its line, every lecture docks on the word that names it (fit_timeline.py).
- [x] **Sound from the picture's events:** score.py reads audio/events.json exported by the page (30 docks, 8 slams, the split, backprop, the forward pass).
- [x] **Numbers match or beat it:** G0/G2/G3 pass, 0 strobe, −14.0 LUFS, cuts on onsets 45 % (≥ 40 %).
- [x] **New capability vs ONE BOT, 16 REPOS:** a new evidence type: YouTube's own "Most replayed" heatmap chooses every clip and is drawn on screen; 30 real videos play at once on one built object; a real tokenizer's output as a set piece.
