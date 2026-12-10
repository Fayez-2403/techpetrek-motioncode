# Review log: To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah)

After every check:
- a score from 1 to 10 per category;
- the three biggest problems, with timestamps;
- the fix for each, with numbers.

Facts and rights pass or fail on their own. Stills are 540×960 page captures (out/wip/rN/sheet.jpg).

## Round 1: opener stills at 0.5 / 2.6 / 3.3 / 4.0 / 5.2 / 6.8 / 9.9 / 10.3 s (2026-12-06, out/wip/r1)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 6 (night limb reads, but the sky is muddy) |
| Source accuracy | 9 (verses + tafsir asserted verbatim by data.py) |
| Mobile readability | 7 |
| Composition, camera continuity, depth | 6 |
| Overall polish | 5 |

Three biggest problems:
1. `0–4 s`: the Milky Way read as a brown haze over the whole sky. The EXR was tone-mapped flat →
   - percentile stretch 35 / 99.8, then `(1 − e^(−1.8x))^(1/2.2)`;
   - in the shader: `pow(c, 1.7)`, 40 % desaturation, gain 0.14 in the orbit (0.05 behind the lit Earth).
2. `2.6–6.8 s`: city lights were blobby, with a blocky orange wash (the Black Marble's blue-grey land showed through) →
   - lights = `clip((R − 0.5·B − 4)/165)`;
   - curve `max(li − 0.03, 0)/0.97`, `pow(lc, 1.9)·2.4`, dimmed under clouds (1 − 0.85·cl).
3. `5.2–9.9 s`: a wide brown band along the terminator → twilight term cut to `(0.006 + 0.03·cl)` over a narrow NL window
   (−0.07…0.1).

Also: the first star field was speckle noise (every bright pixel became a star). The stars are now 7000 local-contrast peaks
(lum − GaussianBlur σ 3, above the 99th percentile), with their own colour and magnitude.

## Round 2: the same stills after the fixes (out/wip/r2)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 (sunrise over the limb at 3.22 s, the Milky Way core above it) |
| Composition | 7 |
| Overall polish | 7 |

Three biggest problems:
1. `4.0–4.6 s`: the flash at sunrise was centred off-screen during the swing, so it read as a grey wash → it is centred at
   RISE_UV (the sun's screen point at 3.7 s, from camS1). Zoom blur `0.14·sin²(π·lin(t, 4.05, 4.75))` hides the swing.
2. `9.9–10.4 s`: the 3D Earth and the Earthrise photo did not line up, so the dissolve jumped. The camera now ends at the
   photo's Earth:
   - radius 226 px at (540, 740);
   - roll −48°.
3. `0.5 s`: the handle sat on bright limb glow → `.topscrim` (0.34 → 0) under the brand row.

## Round 3: every scene, 2.6–25.38 s (out/wip/r3)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Source accuracy | 9 |
| Mobile readability | 6 |
| Composition, camera continuity, depth | 7 |
| Scene variety, retention | 9 (Earth, Earthrise, Saturn, Pillars, M51, Deep Field, return) |
| Media rights and attribution | PASS |
| Overall polish | 7 |

Three biggest problems:
1. `10.3–12.1 s`: the Moon's bright horizon ran right under the 23:85 text →
   - the Earthrise plate is rotated 6.4° (the horizon is level) and set lower;
   - the Earth at y 740 and the horizon below the text block.
2. `14.7–17.3 s` (Pillars) and `17.5–19.5 s` (M51): the English and tafsir sat on the bright nebula and the galaxy core →
   `.scrim2` (alpha ≈ 0.42 from 1040 to 1440 px), weighted per scene:

   | orbit | earth | earthrise | saturn | pillars | m51 | deepfield | return |
   |---|---|---|---|---|---|---|---|
   | 0.9 | 0.3 | 0.25 | 0 | 1 | 1 | 0.55 | 0.45 |

3. `23.1–24.0 s`: the eclipsed Earth's rim was a hairline → the atmosphere gain is ×(1 + 3.5·far) while far away, so the ring
   reads as lit air.

## Round 4: transitions and the fixed scenes, 0.0 / 4.3 / 4.6 / 4.9 / 10.2 / 10.4 / 11.0 / 17.5 / 23.1 / 23.6 s (out/wip/r4)
Three problems left:
1. `0.0 s` vs `25.38 s`: the last frame was close to frame 0, but the clouds had drifted → Earth spin and cloud drift in
   the return scene use t − 25.40, so the poses match.
2. `10.2 s`: the 3D layer cut off before the dissolve ended → the 3D stays drawn until 10.40 s (dissolve 10.17–10.37 s).
3. `23.0 s`: the cut out of the deep field was a plain cut → a zoom-through in its last 0.2 s
   (×(1 + 1.4·eIn), blur 0.4), with zoom blur 0.3 decaying over the return's first 0.16 s.

## Round 5: the swing frames 4.2–4.6 s and the cover (out/wip/r5, out/wip/cover)
- The swing reads as one move through the light, with no grey frames.
- **The cover's English was a shortened line with an added "?".** It now shows:
  - the full 23:84 Arabic with ۝٨٤;
  - the full Saheeh International line (typographic quotes only);
  - "Al-Muʾminūn 23:84–89 · Tafsir Ibn Kathir".

## Round 6: motion check, preview v1 at 540×960 with the reference audio (2026-12-06, out/look/sheet.jpg)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 9 (night limb + Milky Way, sunrise flare at 3.22 s, swing to the whole Earth) |
| Source accuracy | 10 (every text asserted verbatim; recited order; no Throne depicted) |
| Mobile readability (360 px) | 8 (Arabic and English read; the tafsir is small) |
| Composition, camera continuity, depth | 9 (one hero per frame; match dissolve; the loop lands on frame 0) |
| Motion quality, easing | 7 |
| Scene variety, retention | 9 |
| Music/voice/SFX sync | 9 (each word lights on its Scribe start; every cut on a recited word) |
| Media rights and attribution | PASS (verify_assets 29/29; CC BY credits in the caption) |
| Overall polish | 8 |

Three biggest problems:
1. `4.85–9.72 s`: look.py's longest static-ish stretch (4.87 s). The whole-Earth shot turned at only 0.9°/s
   (≈ 0.05 px per frame) → an extra 8° of spin, eased over 4.2–10.4 s (peak ≈ 2.8°/s), as v2. In v2 the optical flow in the
   Earth disc is 4–5 px/s at 540, plus 14.6 px/s during the pull-back. look.py's whole-frame mean still reads the deep-black
   frame as static-ish (4.85 s).
2. `23.02–23.10 s`: the first zoom-through frames read a little like a tunnel. It is one move of 0.16 s, with 0 strobe
   frames (measure.py), so it is kept.
3. `14.5–19.6 s`: the tafsir line is the smallest text (32 px at 1080) → kept: it is legible at 360 px, and a bigger size
   would push the block into the Pillars.

## Round 7: preview v2 at 540×960 (2026-12-06, out/look_v2)
- G0 / G2 / G3 PASS (final shot 2.38 s = 9 %, the loop ends mid-motion); 0 strobe frames.
- The Earth turns visibly through the 23:84 shot. The dissolve into the Earthrise still lines up (out/wip/r6: 10.16 / 10.30 s).
- With the user's OK ("render 1080 sharp"): the 1080×1920 capture, JPEG q97 frames, x264 CRF 14.

## Round 8: final 1080×1920 (2026-12-06, out/look_final)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 9 |
| Source accuracy | 10 |
| Mobile readability (360 px) | 8 |
| Composition, camera continuity, depth | 9 |
| Motion quality, easing | 8 (the Earth turns through 23:84) |
| Scene variety, retention | 9 |
| Music/voice/SFX sync | 9 |
| Media rights and attribution | PASS (29/29) |
| Overall polish | 9 (sharp at full resolution) |

The numbers are in NOTE.md:
- reel_qa 5/7 (the 2 fails are the creator's own audio, which is not in our post file);
- G0 / G2 / G3 PASS;
- strobe 0;
- the loop seam matches in the picture (flow 0.12 px), and the verse change 87 → 89 is where the recitation restarts.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
