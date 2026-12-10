# Review log: Iman: no one can harm you (Journals of Sunnah)

After every check: a score from 1 to 10 per category, the three biggest problems with timestamps, the fix with numbers.
Facts and rights pass or fail on their own.

## Round 1: 8 look-dev stills at 2.0 / 7.0 / 18.8 / 22.2 / 27.0 / 31.5 / 36.0 / 40.3 s (2026-12-05, out/wip/r1/sheet.jpg)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 (Kaaba at night, gold ایمان, first words landing) |
| Source accuracy | 9 (Urdu token counts asserted against Scribe; hadith verbatim) |
| Mobile readability (360 px phone test) | 6 (English line low, an orphan word) |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | n/a (stills) |
| Scene variety, retention | 8 (13 shots: Haram, Nabawi, Uhud, Makkah hills) |
| Music/voice/SFX sync | n/a (stills) |
| Actor/mascot/product consistency | n/a (places only) |
| Media rights and attribution | PASS (verify_assets 19/19) |
| Overall polish | 7 |

Three biggest problems:
1. `18.8 s`: ﷺ after حضور drew as a tall ghosted ornament in Noto Nastaliq, over the line above → set ﷺ in Amiri at 0.8 em on the line.
2. `36.0 s`: the English wrapped as "…wanted to benefit / you," (one orphan word) → `text-wrap: balance`.
3. `all`: the subtitle block's bottom edge sat at y 1590, under Instagram's caption overlay → raised to y 1490 (100 px).
Also: "Iman" touched the ی tail of ایمان (margin −6 → +6 px); the source line now names the grader: "ṣaḥīḥ (al-Albānī)".
Re-checked at 2.0 / 18.8 / 36.0 s (out/wip/r2/sheet.jpg): all three fixed.

## Round 1b: cover (post/cover.png)
1. The English line hit the ن tail of ایمان → 34 px gap.
2. "No one can harm you except what Allah has written" was our paraphrase → replaced with the dataset's own English
   ("you would never be harmed except that Allah had written for you"), credited Jāmiʿ at-Tirmidhī 2516.
3. Text over floodlights → a darker band (0.62 → 0.5 at 22–38 % height).

## Round 2: motion check, preview v1-r1 at 540×960 with the reference audio (2026-12-05)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Source accuracy | 9 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 7 |
| Motion quality, easing | 8 (words land on their times; one punch-in) |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 9 (13/13 cuts within 150 ms of a faster-whisper word start, median 40 ms) |
| Actor/mascot/product consistency | n/a |
| Media rights and attribution | PASS (19/19) |
| Overall polish | 7.5 |

Numbers (v1-r1):
- reel_qa 5/7. The two fails are the preview size (540×960) and the reference creator's own audio at −17.2 LUFS,
  which is not in the post file.
- look.py: G0 PASS (41.38 s), G2 PASS, G3 PASS (end hold 0.00 s; final shot 3.35 s = 8 %).
- measure.py strobe: 0 frames.
- Mean luma change 0.7/255: a calm devotional edit; the reference is held silhouettes.

Three biggest problems:
1. `5.0 s / 23.0 s / 36.2 s`: long Urdu lines wrapped badly (one orphan "ہے،"; a two-line block crowding the English).
   Fix: balanced wrap (inline words, `text-wrap: balance`), 54 px for lines over 34 characters, line-height 1.95 → 1.8,
   gap 4 → 10 px.
2. `13.2–15.6 s`: the "Makkah hills" shot had the clock tower as its hero (s0 3.0 s), not the mountains the user asked for.
   Fix: s0 0.0 s and a left 810×1440 crop, so the rocky hills fill the frame and the tower only reaches the edge at the end.
3. `30.5–33.4 s`: the title and handle were lost over the kiswa's gold calligraphy.
   Fix: a soft dark ellipse behind the title block (0.42 at the centre, 40 % × 11 %).

Re-checked on stills at 5.0 / 14.0 / 22.3 / 30.8 / 36.2 s (out/wip/r3/sheet.jpg): all three fixed.
