# Review log: Wa Tawakkal (Journals of Sunnah)

After every check: a score from 1 to 10 per category, the three biggest problems with timestamps, the fix with numbers.
Facts and rights pass or fail on their own.

## Round 1: opener look-dev stills (2026-12-06, out/wip/r1)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 6 (the student reads, but small) |
| Composition, camera continuity, depth | 5 |
| Overall polish | 6 |

The main problem (one; the rest read):
1. `0.1–3.5 s`: the figures were too small and sat high, with a band of empty sand under them → scaled 1.4× (S 600–720),
   spaced 820 px apart (X 400 / 1220 / 2040 / 2860), camera cy 800.
Also checked: the montage still at 6.5 s (out/wip/r1/0390.png): the verse card, "with tawakkul comes / peace" and the brand row read.

## Round 2: opener stills after the rescale (out/wip/r2/sheet.jpg)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Composition, camera continuity, depth | 7 |
| Character consistency | 6 (the grandfather) |
| Overall polish | 7 |

Three biggest problems (plus two smaller ones, all fixed):
1. `0.10 s`: the thought bubble ghosted: its inner cloud arcs showed while its alpha was below 1 → alpha clamp(k·7), so it is opaque within 2 frames and the arrival is scale-only.
2. `3.1 s`: the grandfather's white beard wrapped his cheeks like a bandage and merged with a white kufi → a narrower jaw
   beard (from 0.8 hr at mouth height to 1.5 hr under the chin) in grey #d9d3c8, a moustache stroke, and an off-white kufi #efe7d6.
3. `4.2 s`: the pull-out clipped the grandfather's bubble at the right edge → zoom [P+0.3, 0.335], [end, 0.35].
4. `0.0 s`: the student blinked on frame 0 → blink phase +16, so nobody blinks in the first half second.
5. `all`: the sky clouds showed inner arcs through their stroke → fill only (0.7 alpha), no outline.
Re-checked at 0.1 / 3.3 / 4.17 / 5.0 s (out/wip/r3/sheet.jpg): all five fixed.

## Round 2b: cover (post/cover.png)
1. The English line almost touched the Arabic's lowest marks → 26 px gap.
2. In the IG grid crop (3:4, y 240–1680) the title, verse and handle all sit inside: checked.

## Round 3: motion check, preview v1 at 540×960 with the reference audio (2026-12-06)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 (frame 0: a worried student already mid-thought) |
| Source accuracy | 9 (65:3 from two sources, Sahih International named, only one Quran mention) |
| Mobile readability (360 px phone test) | 8 (out/wip/r4/phone360.jpg: theme word, verse and English read; the reference line is small but in the caption too) |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 9 (4 people, 35 photos in 4 groups) |
| Music/voice/SFX sync | 9 after fix 3 (35/35 cuts on the reference's frames) |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (verify_assets 79/79) |
| Overall polish | 8 |

Three biggest problems:
1. `7.70 s` (slot 21): Pexels 16827795, an open book in two columns of numbered verses, looked like a Bible → replaced
   with 18517005 (candles by a plain book). All 35 photos re-checked for scripture: none (out/wip/slots.jpg, books.jpg).
2. `5.80 s` (slot 9): the person was cut off at the left edge → focus x 0.5 → 0.3.
3. `4.67 s` and 12 more cuts: our cut landed one 60 fps frame after the reference's (the slot was picked by a time rounded to 4
   decimals: 4.6667 > 280/60) → slots and theme groups carry integer frames f0/f1 and are picked by Math.round(t·60).
   Scene score now finds all 35 planned cut frames in both the reference and ours.
Re-rendered as preview v1 (the files in out/ are this fixed version).
