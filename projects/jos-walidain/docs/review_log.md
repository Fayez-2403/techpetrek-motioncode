# Review log: Qadar (Journals of Sunnah)

After every check: a score from 1 to 10 per category, the three biggest problems with timestamps, the fix with numbers.
Facts and rights pass or fail on their own.

## Round 1: key stills at 0.5 / 2.5 / 4.0 / 6.5 / 7.33 / 8.67 / 9.33 / 10.0 / 11.33 s (2026-12-06, out/wip/r1/sheet.jpg)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 (Abba mid-stride under the beam on frame 0) |
| Source accuracy | 9 (hadith verbatim; the saying kept apart from it) |
| Mobile readability | 6 |
| Composition | 6 |
| Overall polish | 7 |

Three biggest problems:
1. `8.08–9.37 s`: the umbrella swung almost sideways (the shaft ran from a low hand at 56°) and covered the subtitles →
   the son raises his hand higher (IK -0.2, -0.82), the canopy is tipped ~20° toward Ammi with its apex at G−650, and the
   rain mask follows the rotated rim.
2. `6.5–11.4 s`: the second line of the hadith question touched the Arabic's vowel marks → 20 px above the Arabic row.
3. `6.4–11.5 s`: the figures' heads ran into the two-line subtitles → the figures are about 8 % smaller and the cameras zoom from the ground line (camG).
Also: in scene 2 the son's head covered his father's → son x 735 → 760 and bow 0.38 → 0.30.

## Round 2: stills after the fixes (out/wip/r2, r3)
1. `2.5 s` and `8.7 s`: when the Urdu wrapped to two lines, its descenders ran into the English → Urdu line height 1.85 → 2.0, 10 px above the English.
2. `8.7 s`: the umbrella's top touched the English line → apex 40 px lower.
3. Cover: the title, sunrise scene and full card read; all inside the 3:4 grid crop.

## Round 3: motion check, preview v1 at 540×960 with the reference audio (2026-12-06)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Source accuracy | 9 |
| Mobile readability (360 px) | 8 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 7 (gentle; the stick world is flat colour) |
| Scene variety, retention | 9 (five settings: morning, courtyard, night, rain, sunrise) |
| Music/voice/SFX sync | 9 (cuts on beats 3.00 / 8.08, the reference cut 6.433, the 9.367 onset; answers on 7.01 / 7.55 / 8.08 / 9.36) |
| Actor/mascot/product consistency | 9 (the son's navy from boy to man) |
| Media rights and attribution | PASS (verify_assets 12/12) |
| Overall polish | 8 |

Three biggest problems:
1. `9.37–11.47 s`: G3 failed with a 1.92 s end hold, because only music plays and almost nothing moved → the son now kisses Ammi's head (10.15) and Abba's (10.75 onset), with a heart each, and the camera pulls 1.05 → 0.97. End hold 0.20 s.
2. look.py missed the 9.367 cut (scene 0.295 < 0.30) and so reported a 3.38 s final shot → wrote the exact cut events (`*.events.json` from data.py). Final shot 2.10 s = 18 %.
3. `0.0–3.0 s`: the house sits at the frame's right edge until the camera pans → kept, because the son runs into frame on the 1.88 beat.
