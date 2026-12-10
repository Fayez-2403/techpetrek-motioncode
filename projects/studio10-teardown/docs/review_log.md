# Review log: 10 Tools, 1 Studio (teardown)

## Round 0: look-dev stills (2026-11-30, out/wip)
| t | Problem (seen on the still) | Fix |
|---|---|---|
| all | Washed out: a pale studio with hemi 1.0 + env 0.55 + key 2.4 and bloom at 1.05 | hemi 0.55, key 1.55, fill 0.3, env 0.3, exposure 0.92, bloom threshold 1.35 |
| 10.9 | "10/10 SCENARIO" stamp lay flat behind the tools | upright, facing the camera |
| units | Callouts collided with the captions; the stamp fell off the frame | callouts under the screens; the stamp across the claim on the fallen cover |
| 11.6 | Crate → unit 01 showed empty pegboard | the camera follows unit 01 out of the crate (carried object) |
| verdict | Far and foggy, then side-on with empty gaps; chips hidden behind plates | a 45° parade down the line; verdict tags pop as the camera reaches each unit |
| 07 | Motion Loops was tagged "ENGINE" | FREE LOOPS · CANVAS (its page names no engine) |
| VO | "Claude" heard as cloth, "MIT" read as "mit", "Canvas" as "can bus" | क्लॉड, एम-आई-टी, कैनवस (STT read-back clean) |

## Round 1: 540x960 preview (2026-11-30)
| Category | Score |
|---|---|
| Opening hook | 9: the claim itself on screen at frame 0, "open-source" ringed as spoken, the burst on "teardown" |
| Product/source accuracy | 9: every number from the page or API; two of the post's numbers corrected on screen |
| Mobile readability | 8: captions on dark pills; covers and callouts readable |
| Composition, continuity | 8: one bench, carried-object handoff, look-first whips between stations |
| Motion quality | 7: 3.2/255 motion is low (pale studio) |
| Scene variety | 8: each screen is a different real output |
| Voice/SFX sync | 9: every beat is a word; SFX on the same timeline |
| Media rights | PASS (manifest 13/13) |
| Overall | 8.5 (the scratch voice holds the voice score down) |

Three biggest problems (fixed):
1. **26.5 s and every station move:** the truck mid-point showed an empty bench. **Fix:** stations 5.5 apart, look-first whip pan, then the dolly.
2. **09:** the models poked through the closed cover. **Fix:** they only come out with the explode.
3. **Motion 3.0/255.** **Fix:** an orbit drift of 0.2 rad during the inspect (now 3.2).

Numbers: reel_qa 5/7 (size + 65.5 s scratch length); G0/G2/G3 PASS; strobe 0; −14.0 LUFS; −4.3 dBTP.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] **Original concept performed physically:** each claim is literally opened up and stamped.
- [x] **Every claim is real evidence in-world:** page captures, API numbers, real outputs.
- [x] **Parallel layers per beat, no repeated action back to back:** each screen's action differs.
- [x] **Voice is the timeline:** fit_timeline.py. The voice itself is a scratch read until Liam.
- [x] **Sound from the picture's events.**
- [~] **Measured:** G0/G2/G3, strobe 0, −14 LUFS pass. Motion is below the band.
- [x] **New vs ONE BOT, 16 REPOS:**
  - a claim-vs-source teardown grammar (exploded layers + verdict stamps);
  - picture beats fitted to measured word times;
  - real CC BY 3D models in-scene;
  - a live page recorded as a texture.
