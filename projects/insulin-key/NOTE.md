# NOTE: Insulin: Sugar Ki Chaabi (insulin-key)

**The one idea:** the anatomy skill's rule is "the object is the explanation", so the body is one crafted isometric machine whose working is the biology.
- Glucose marbles circulate on a marble-run: the blood (hopper, 5 rails, a glass reservoir, a bucket elevator back up).
- The pancreas is a key-stamping press. A lever senses passing marbles (beta cells sense glucose) and the press stamps amber insulin keys.
- The keys ride the rails and dock in the muscle and fat locks. A key turns on its own axis and the cell's gate opens, so glucose goes in.
- The liver's gate is a store switch: insulin makes it store glucose as glycogen. The liver takes up glucose without insulin (OpenStax), so it gets no "sugar door".
- The dial reads the circulating marbles, i.e. blood sugar (labelled: illustration, 1 marble = 9 mg/dL).

The same machine then fails in the two ways the guidelines describe:
- **Type 1:** immune cells crack the press, so there are no keys. An insulin pen puts keys in from outside.
- **Type 2:** rusted locks turn a third of the way (insulin resistance), and the press steams, then tires.

The tests are instruments on the bench (an 8 h clock, a 75 g beaker and two-hour sand glass, a red blood cell with an HbA1c dial). The dial carries ADA's clinical zones.

## What is real and what is ours
**Real, captured pages** on the in-world clipboard, each with a source line:
- the ICMR-INDIAB burden table (NMJI editorial by the study's lead authors: 11.4% = 101 million, 136 million prediabetes; this confirms the counts the research agent could not see raw);
- ADA Standards of Care 2026 Table 2.1 (the A1C ≥6.5%, FPG ≥126 and 2-h PG ≥200 rows, and the "two abnormal results" footnote);
- the MedlinePlus HbA1c sentence ("over the past two to three months");
- the WHO fact-sheet sentence ("damage blood vessels in the heart, eyes, kidneys and nerves").

**Every spoken claim** is a row in docs/factcheck.md, with quotes in docs/research_facts.md (compiled 2026-12-01, pages fetched that day).

**Ours:** the machine (anatomy kit, MIT, plus our geometry in anatomy/build.mjs) and its model (web/model.js).
- The model is deterministic: blood sugar = 9 mg/dL per circulating marble.
- The press stamps at a rate set by blood sugar.
- A key holds a gate open for 2.6 s (1.4 s, at 30%, in type 2).
- Cells stop taking marbles once sugar is back near fasting.
- Results: a healthy meal goes 90 → 153 → 90; type 1 goes 117 → 180; type 2 stays at 135.
- The test numbers on the dials are scripted to land in each zone on Liam's words: 94 → 131, 124 → 214, 5.3 → 6.8%.

## Beats (each buys one belief)
| t (s) | Beat | Buys: the viewer… |
|---|---|---|
| 0.1-3.8 | the real ICMR-INDIAB table, 101 million lit | …this is huge and real (hook) |
| 3.8-7.3 | the press stamps a key; pull back to the machine | …it starts with one key |
| 7.5-13.0 | meal → hopper → lever senses → press stamps on "insulin chhodte hain" | …beta cells sense glucose and release insulin |
| 13.3-18.9 | the first key docks in the muscle lock on "chaabi", turns, gate opens | …insulin unlocks muscle/fat cells |
| 19.1-24.9 | liver drawers fill; dial back to 90 on "normal" | …the liver stores it; sugar normalises |
| 25.2-31.6 | immune cells crack the press; no keys; pen on "bahar se" | …type 1 = no insulin; it must come from outside |
| 32.0-41.8 | rusted locks, keys a third turned, press steams then tires | …type 2 = resistance + an overworked pancreas |
| 42.2-49.7 | ADA's table, then the 8 h clock, the dial into red at 126 | …fasting test cut-offs |
| 49.9-57.2 | the 75 g drink, the two-hour sand, the dial into red at 200 | …OGTT cut-offs |
| 57.5-66.5 | MedlinePlus "2-3 months", glucose sticking to the red cell, the % dial past 6.5 | …what HbA1c measures |
| 66.8-72.0 | the amber zone; ADA's "two abnormal results" | …prediabetes; diagnosis is confirmed twice |
| 72.2-76.7 | eye, kidney, nerve, heart darken; WHO's line | …years of high sugar damage vessels |
| 77.0-82.3 | the whole machine, COMMENT "SUGAR", sources + not-medical-advice line | …comment for the numbers (CTA) |

## QA numbers (540×960 preview)
See docs/review_log.md, round 2: G0/G2/G3 PASS, 15 cuts (mean 5.1 s), cut sync 47%, 0 strobe, −14.0 LUFS, STT clean on the final mix; motion 1.0/255 is below the human band (noted).

## Final render: 1080×1920, 60 fps (2026-12-01)
- **File:** `out/insulin-key_1080x1920_60fps.mp4`. 82.316 s, 4,938 frames, 71 MB at 6.9 Mb/s.
  - Encode: x264 CRF 15, preset slow, tune film; H.264 High yuv420p, BT.709, AAC 320k at 48 kHz.
  - A capped upload copy came out the same (64 MB, the cap never triggered), so this single file is the one to post.
- **Capture:** the SVG machine renders natively at 1080×1920 (vector, so no upscaling). The evidence pages were captured at 2×. Frames were JPEG q97 (`frames.mjs --q 97`) in 3 parallel `--gpu` workers.
- **Encode fidelity:** SSIM against the captured frames 0.998.
- **reel_qa:** 6/7. The one fail is the duration: 82.3 s > 60 s by design. Size, codec, AAC, 0 silent windows, −14.0 LUFS and 0 flat frames all pass.
- **look.py:** G0 PASS; G2 PASS; G3 PASS (end hold 0.57 s, final shot 5.40 s = 7%). Motion 1.1/255, below the human band, as in the preview.
- **measure.py:** strobe 0 frames; loudest quarter 77.00-77.25 s; true peak −3.0 dBFS.
- **Watch out:** three 1080 SVG workers pushed Windows' page file to ~14 GB and took ~6 GB of C: mid-capture. Watch free space during these renders; the capture resumes safely if it is stopped.

## Follow-ups that became rules
1. **Fact-check before the drawing is final.** The research found the liver takes up glucose without insulin, which changed what the liver gate means.
2. **A camera "cut" key must hold the last pose until the cut.** Interpolating into it glides across the set (the HbA1c frame showed an empty corner).
3. **Keys drawn in a lock must sit in a layer in front of the lock box.** A key turning on its axis reads as foreshortening, not a 2D spin.
4. **A model that drains to a target overshoots** when falling items still count as present. Count them as taken.
5. **SVG anatomy pages render ~1 fps in software Chrome.** Capture with `--gpu` in 3 parallel ranges (about 7 fps each).
