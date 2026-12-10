# Review log: 8 companies, 1 warning: upgrade your encryption

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: <what was checked> (<date>)
| Category | Score |
|---|---|
| Opening hook clarity and strength | |
| Product/source accuracy | |
| Mobile readability (360 px phone test) | |
| Composition, camera continuity, depth | |
| Motion quality, easing | |
| Scene variety, retention | |
| Music/voice/SFX sync | |
| Actor/mascot/product consistency | |
| Media rights and attribution | PASS / FAIL |
| Overall polish | |

Three biggest problems:
1. `t s`: what is wrong (measured) -> fix (numbers)
2.
3.

Numbers:
- reel_qa.py
- look.py G0-G4
- measure.py quarters / dip / colour / strobe
- STT (Scribe) result

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.

## Round 1: preview v1 → v2 (2026-12-03)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 (giant 8 at frame 0, the user's line) |
| Product/source accuracy | 9 (every claim is the BBC's own paragraph on screen) |
| Mobile readability (360 px phone test) | 7 → 8 (page re-captured at 380 css px) |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | 8 |
| Media rights and attribution | PASS (BBC credited on every card; logos are unmodified official marks) |
| Overall polish | 8 |

Three biggest problems (all fixed in v2):
1. 15.0 s / 33.6 s: page text was about 0.025H on the single-paragraph cards. Fix: re-captured at 380 css px and 4x, so the text is about 1.5x larger.
2. 9.0 s / 28.0 s: tall cards covered the captions. Fix: the card bottom is clamped to y ≥ −0.25 (above the caption line), and the signatories paragraph was dropped.
3. Cut sync was 22 %. Fix: paper flicks on card entries and soft clunks on shot cuts brought it to 38 %.
