# Review log: 2027 se pehle: AI Engineering Roadmap

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: key stills, all scenes (2026-12-04)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 7 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6 |
| Composition, camera continuity, depth | 6 |
| Motion quality, easing | 7 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | n/a (no mix yet) |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS |
| Overall polish | 6 |

Three biggest problems:
1. `s1-s10 hops`: the badge crossed card titles mid-hop ("ling Fundamentals" cut by the badge) -> route moved to a rail along the card top edges, dock at DOCK_IN 72 px in from the entry corner, EY 110.
2. `0.0-4.3 s`: flap tiles garbled (frame 0 read "2O2?", role names unreadable mid-flip) -> year static 2026 on frame 0; one intermediate drum character per tile, direct flip to/from blank; STEP 0.045 s, STAGGER 0.011 s, 0.48 s per role name.
3. `station views`: the next cards' items and the end-node label read under the captions -> non-active cards dim by camera zoom (1 - 0.58·zoom), node labels by (1 - 0.88·zoom) unless lit.

Also: CI/CD spoken as "C I slash C D" took 2.0 s and r08 ran 6 s -> re-voiced with "सीआई सीडी", r08 trimmed: 76.3 s -> 72.03 s.

## Round 2: 540x960 motion check with sound, preview r1 (2026-12-04)
File: out/ai-roadmap-cta_v1-r1_preview_540x960_60fps.mp4

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | 7 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (verify_assets 22/22) |
| Overall polish | 7 |

Three biggest problems:
1. `8.19 s`: the "skills" freeze/iris hit is buried: the 8.00-8.25 s quarter is -18.6 dB RMS, quieter than the line around it -> flashHit gain 0.6 -> 0.9 and a subImpact 0.55 on the same word (still exactly on the picture cut, 8.199 s in cue_log).
2. `67.6 s`: in Share the poster lands on the student's cheek and ear (centre 250,610, w 300) -> it lands on the empty brick wall beside his head (centre 150,300, w 240); the "Dost" pin leaves at tDec - 0.16 so the two never overlap.
3. `s1-s10`: captions sit on the next card's half-lit title ("Obser…" under "RAG ke basics,") -> inactive cards dim 0.58 -> 0.68 at station zoom.

Also: the mix stopped at full level on the last frame (71.75-72.00 s at -15 dB) -> a 0.3 s squared fade at the end of the mix (score.py), so the loop never clicks.

Numbers (r1):
- reel_qa.py: 5/7. The 540x960 size is expected for a preview. The over-60 s note is the channel's soft target: 72.03 s, like the 72-98 s explainers before it. H.264 yuv420p, AAC, 0 silent windows, -14.2 LUFS, 0 flat frames of 144.
- look.py: G0 PASS (72.03 s, audio), G2 PASS, G3 PASS (end hold 0.00 s, ends in motion on the loop; final shot 3.77 s = 5 %). 5 cuts (the middle is one continuous camera). Cut sync 3/5 within ±80 ms (60 %, benchmark ≥ 40 %); the 8.20 s "miss" is the voice onset 110 ms before the hit, while the hit itself is on the cut. Mean luma change 0.9/255 is below the human band: a dark board under a moving camera. The life between beats is the camera drift, the badge, the items lighting and the ground drift.
- measure.py strobe: 0 frames. quarters: the silence before "Freshers" is 4.50-4.75 s at -32.6 dB, then 5.00-5.25 s at -12.1 dB (a 20 dB jump). The loudest quarter in the second half is 60.50-60.75 s at -12.5 dB (the full-stack hit).
- STT: Scribe clean except "agent swamps"; faster-whisper hears "Agent Swarms".

## Round 3: full 1080x1920 render with the round 2 fixes (2026-12-05)
File: out/ai-roadmap-cta_v1_reel_1080x1920_60fps.mp4 (upload copy: `_ig.mp4`). The user's OK was "render sharp".

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 8 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (verify_assets 22/22) |
| Overall polish | 8 |

Numbers:
- reel_qa.py: 6/7. Only the over-60 s check fails: 72.03 s is the planned length. 1080x1920, H.264 High yuv420p bt709, AAC, -14.2 LUFS, 0 silent windows, 0 flat frames.
- ffmpeg decode: 0 errors over 4322 frames.
- look.py: G0 PASS, G2 PASS, G3 PASS (end hold 0.03 s; final shot 3.77 s = 5 %). Cut sync 4/5 (80 %).
- measure.py strobe: 0. quarters: the "skills" hit rose from -18.6 to -16.4 dB. The last quarter is -22.8 dB, the 0.3 s fade (it was -15.0 dB).
- Render note: chunk 22 hung for about 5 h when the machine slept (its headless browser died). The hung processes were stopped and the render resumed from the 21 finished chunks.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
