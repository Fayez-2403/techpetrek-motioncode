# Review log: 24 Sunnahs, One Day

## Round 1: look-dev stills, 15 frames (2026-12-03)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Source accuracy | 10 (24/24 quotes verbatim, script-checked) |
| Mobile readability (360 px phone test) | 7 |
| Composition, continuity, depth | 8 |
| Motion quality, easing | not judged on stills |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | not judged on stills |
| Media rights and attribution | PASS |
| Overall polish | 8 |

Three biggest problems:
1. `0.00 s`: the ring had not started drawing on frame 0. Fix: the ring starts 30 % drawn and completes by 2.6 s.
2. All slots: the quote was 36 px (0.019 H). Fix: 41 px quote, 28 px reference.
3. `9.2 s`: the centre is empty for 1.7 s on "Here is one day". This is kept as the breath before the first sunnah: the chase of light around the ring and the sunrise keep it alive.

## Round 2: motion check, previews v1-v4 at 540x960 with sound (2026-12-03)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Source accuracy | 10 |
| Mobile readability (360 px phone test) | 8 |
| Composition, continuity, depth | 9 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Media rights and attribution | PASS |
| Overall polish | 8 |

Three biggest problems (all fixed):
1. `84.4-88.4 s`: the end card held for 4.1 s (look.py G3 FAIL). Fix: a light sweep round the 24 places on "tonight" (0.042 s per place) and the tail cut from 2.4 s to 1.2 s. Now 1.27 s, PASS.
2. `6.55, 33.2, 59.5, 72.9 s`: dead silence in the nasheed's breaths (reel_qa: 10 silent windows). Fix: a night-air room tone (low-passed noise at 0.02), and a 0.45 s final fade. Now 0 windows.
3. `8.3 s`: the hook and the next caption overlapped. Fix: a caption is gone 0.3 s before the next line, and the next one starts 0.26 s early.

Numbers: reel_qa 5/7 (preview size; 87 s length is the content); -14.0 LUFS; look.py G0/G2/G3 PASS; strobe 0; Scribe full mix verbatim.

## Round 3: v5, four variants (2026-12-03): 8/10
**Three worst, fixed before the previews:**
1. In the s10 salam scene the beard read as a dark face. The beard was removed: both neighbours are faceless.
2. In s23/s24 (from above) the blanket was oversized. The boy was scaled up and the blanket narrowed to his body.
3. In the Urdu hook the ﷺ glyph (from the Amiri fallback) towered over the Nastaliq. It is now written out as صلی اللہ علیہ وسلم.

**Still open:**
- The puppet is simple (rounded limbs, no hands detail).
- Prayer scenes show only part of a rak'ah.
- The English narrator is still the scratch voice, because the clone needs verification.
