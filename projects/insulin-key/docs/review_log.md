# Review log: Insulin: Sugar Ki Chaabi

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: look-dev stills, 0-82 s (2026-12-01)
Three biggest problems (all fixed):
1. **Rails at azimuth 60°.** The right-to-left rails read uphill. -> Azimuth 78°, rails at 13°: both directions read downhill.
2. **First key, 13.9 s.** It docked in the muscle lock, but the lock box hid it. -> Docked keys moved to a layer in front of the locks. A key turns on its own axis (the bow foreshortens; type 2 stops at 32°).
3. **Healthy meal over-drained (90 → 13 mg/dL).** -> Cells stop taking marbles near fasting, and falling marbles count as taken: 90 → 153 → 90.

Also fixed:
- **Liver:** redrawn as a store switch (the factcheck: liver uptake doesn't need insulin).
- **Zone rings:** thickened and given their cut-off numbers.
- **Immune cells:** they now visibly attack the press.
- **Organ damage:** drawn on the organs' own silhouettes (it was boxes).
- **Evidence:** captured onto an in-world clipboard, with source lines.

## Round 2: 540x960 motion check with sound, v0 -> v1 (2026-12-01)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 7 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (asset_manifest 8/8) |
| Overall polish | 8 |

Three biggest problems in v0 (fixed in v1 unless noted):
1. **Camera cuts, 57.4 s and others.** The camera glided between shots, so a "cut" crossed the set and showed a half-empty frame. -> A cut key now holds the last pose and switches; 15 cuts detected (v0: 11).
2. **Capture speed.** Software SVG ran at ~1 fps. -> `--gpu` in 3 parallel ranges, ~7 fps each. A failed worker (single-thread server refused a load) was re-run.
3. **Motion level (not fixed).** Mean luma change is 1.0/255, under the human band (4.4-9.8): a calm paper drawing with small moving parts. -> Noted for the final; possible: larger marbles in close-ups, more camera travel.

Numbers (v1):
- **reel_qa:** 5/7. Size (preview) fails, and length 82.3 s is over the usual 60 s.
- **look.py:**
  - G0 PASS (82.32 s, audio).
  - G2 PASS.
  - G3 PASS (final shot 5.40 s = 7%; end hold 0.57 s).
  - 15 cuts, mean shot 5.1 s.
  - Cut sync 7/15 (47%).
- **G1/G4 by eye on look/sheet.jpg:**
  - captions, dial numbers and zone labels, evidence lines and nameplates read at 540 px;
  - one lit hero per frame (the press, a key in a lock, the dial, an instrument, a page line).
- **measure.py strobe:** 0.
- **Master:** −14.0 LUFS, −2.2 dBFS peak in the AAC.
- **STT** (faster-whisper medium, hi) on every clean take AND on the final mix: all 12 lines read back. Names: pancreas, beta cells, glycogen, HbA1c. Numbers: 126, 75 g, 140, 200, साढ़े 6%. Plus "comment karo SUGAR".

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] **Original concept performed physically:** keys are stamped, ride, dock and turn; gates open; the press cracks and steams.
- [x] **Real evidence in-world:** the ICMR-INDIAB, ADA, MedlinePlus and WHO captures stand on the clipboard, with the exact line lit.
- [x] **≥5 layers per beat:** model-driven marbles + keys + press + dial + camera move + captions + score events. No action repeats back to back.
- [x] **The voice is the timeline:** every beat is a spoken word (beats.json); cuts land on line starts.
- [x] **Sound from the picture's own events:** 633 model events (landings, stamps, docks, turns, gates, stores, pen) plus the director's props.
- [~] **Numbers:**
  - G0/G2/G3 pass, 0 strobe, −14.0 LUFS ✓.
  - Cut sync 47% ≥ 40% ✓.
  - The benchmark's 34 cuts in 52 s are not matched: 15 cuts here. It is an explainer that holds on readable instruments.
- [x] **New capability:**
  - the anatomy kit's isometric SVG renderer driven by a deterministic physiology model whose readout and parts move from one source;
  - scripted clinical zones;
  - real page captures mapped into the drawing's own face plane.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
