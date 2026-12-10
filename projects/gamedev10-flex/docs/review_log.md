# Review log: 10 Repos, 1 AAA Game Studio

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: look-dev stills, 0-54 s (2026-11-30)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6 |
| Composition, camera continuity, depth | 4 |
| Motion quality, easing | 6 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | n/a (no sound yet) |
| Actor/mascot/product consistency | 7 |
| Media rights and attribution | PASS (asset_manifest 22/22) |
| Overall polish | 5 |

Three biggest problems (and the fixes made):
1. `4.5 s, 7.0 s`: the wide shots stood outside the ring of screens, so they showed the screens' backs. A ring can't be framed in 9:16 (horizontal FOV ≈ 33°). -> The four screens became a 2×2 studio wall at z −20 behind the island (GX 5.75, GY 3.9, inner tilt 0.12 rad). The wide shots now sit in front of it.
2. `30-33 s`: no crates were visible. Two bugs: all 84 bodies read one reused jolt.js BodyID temporary, and the terrain triangles faced down (Jolt ignores back faces). -> Keep the Body pointers, rewind the triangles, add friction 0.8. 23 bodies had slid off the rim; now 5 do, after about 4 s.
3. `14.5-16 s`: the agent core bloomed into a white disc that filled the frame. -> Core 0.55 (was 1.0), colour ×0.6, beams 0.045 (was 0.09), camera over the core's shoulder (3.4 back, 1.9 to the side).

Also fixed:
- **Idle screens** were black holes; they now show a standby panel with the engine name.
- **Card numbers** were in post order (02, 04, 05, 03…); they now run 01-10 in reel order.
- **Dusk sky** was washed out: horizon 0.80/0.40/0.24, sun exponent 900.
- **Terrain3D panel** moved in front of the lens (0.84 wide).
- **ozz panels** stacked off the frame; they now fan out, and the camera holds until the nav line.
- **Crates buried the models:** the models are lined up in front and 6 of 7 crates fall behind.
- **Recast** paths are drawn as tubes, and the crowd crosses west → east behind the line-up. The camera sits behind the crowd.
- **Counter** moved below the captions.
- **Orbs** emissive 0.55 (was 1.4).
- **CTA** bloom 0.22 (was 0.55).

## Round 2: 540x960 motion check with sound, v1 -> v2 (2026-11-30)
| Category | v1 | v2 |
|---|---|---|
| Opening hook clarity and strength | 8 | 8 |
| Product/source accuracy | 9 | 9 |
| Mobile readability (360 px phone test) | 7 | 8 |
| Composition, camera continuity, depth | 7 | 8 |
| Motion quality, easing | 7 | 8 |
| Scene variety, retention | 7 | 8 |
| Music/voice/SFX sync | 7 | 8 |
| Actor/mascot/product consistency | 8 | 8 |
| Media rights and attribution | PASS | PASS |
| Overall polish | 7 | 8 |

Three biggest problems in v1 (all fixed in v2):
1. `3.1-54.1 s`: one continuous camera, so the final shot was 94% of the film (G3 FAIL), and the 38.6 s move smeared the Recast card. -> Hard cuts on the line starts (19.62, 23.82, 28.63, 38.56, 42.39, 49.80). Speed blur skips them. G3 PASS at 7%.
2. `45.6 s`: the Recast crowd walked in front of the gltfpack line-up (crowd z up to 8.3). -> The route starts and ends behind the crate field (a = π+0.75, b = −0.75). z ≤ −3.2 throughout; the camera re-aimed at it.
3. `23.87 s`: in the mix, STT heard "Train 3D": the cut thud (300-2500 Hz) masked "Ter-". -> The cut hits now sit under 220 Hz plus a hat above 6 kHz; STT reads "Terrain 3D".

Also fixed:
- **Cards and ozz panels** hand over exactly on the cuts.
- **End hold:** resolved near-still at 53.48-53.98 s (drift and grain stop).
- **Stop before the flex drop:** 24.2 dB under its lead-in (was 9.4).

Numbers (v2):
- **reel_qa:** 6/7 (size only).
- **look.py:** G0/G2/G3 PASS. G5 PASS.
- **measure.py:** strobe 0; loudest quarter = the flex drop; −14.0 LUFS / −2.9 dBTP.
- **STT:** all names and numbers.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
