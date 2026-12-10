# NOTE: Wa Tawakkal, Journals of Sunnah, v1 (2026-12-06)

**The idea:** the reference (instagram.com/reel/DZcGIcVitG_, @theunknow_n123) asks one worried question, then cuts
35 times on its music. Ours asks it four times, once for each generation:
- a student afraid to fail;
- a graduate with no job;
- a mother with a bill;
- a grandfather afraid for his health.

Then all four ask one question together. The answer cuts on the reference's own 35 frames: real photos of what comes with
tawakkul (success, peace, wisdom, happiness), under the one Quran verse that promises it (65:3). As the user asked, there
are no Quran images and only one Quran mention, and the music is the reference's own, added in Instagram.

## Beats (what each buys)
| t (s) | beat | buys |
|---|---|---|
| 0.00–1.09 | the student, mid-worry on frame 0: "what if I fail?" | the viewer stops: a face they recognise, a fear they know |
| 1.09–2.35 | the camera pans to the graduate: "will I ever get a job?" | it isn't one person's fear; the age changes, the weight doesn't |
| 2.35–3.07 | the mother: "how will I pay it all?" (the bill reaches the floor) | the worry grows with responsibility |
| 3.07–3.81 | the grandfather: "what if my health fails?" | every generation, to the last |
| 3.81–4.50 | pull-out, all four look up: "Yaa Rabb, will I even make it?" | the four worries become one question, asked of Allah |
| 4.50–10.03 | 35 photos on the reference's cut frames; "with tawakkul comes success / peace / wisdom / happiness"; the 65:3 card holds | the answer: everything they feared to lose comes with trust, and the verse says why |

## Real vs illustrative
- **Real:**
  - the 35 photos (Pexels License; nothing generated);
  - the verse, verbatim from the Uthmani text, with Sahih International's English;
  - the music, which is the original reel's own sound, added in Instagram and not in our file.
- **Illustrative (ours):** the four stick figures and their worries, and the theme line "with tawakkul comes …". The theme
  line is shown as our framing and is not attributed to scripture.
- **Not generated:** no AI image, no voice, no music.

## Numbers (preview v1, 540×960)
- **Run:**
  - `analysis/reel_qa.py` on the review copy: 5/7.
    - FAIL size: this is the preview.
    - FAIL loudness −19.3 LUFS: this is the reference creator's own audio. It is not ours and not in the post file;
      Instagram plays it as the creator mixed it.
    - PASS: h264 yuv420p, 602 frames at 60 fps (10.033 s), 0 silences, 0 flat frames.
  - `look.py --expect 10.03 --expect-audio`:
    - G0 PASS (10.03 s, audio present);
    - G2 PASS (no run of more than 3 flat frames);
    - G3 PASS (end hold 0.08 s, ending mid-motion as the reference does; final shot 0.17 s = 2 %).
  - **Cut check:**
    - scene score at 30 fps finds all 35 planned cut frames (135 … 296) in both the reference and ours (35/35);
    - extras: ours 2 (the frame after a photo arrives), the reference 5;
    - look.py's own detector counts 27 because some neighbouring photos have similar light.
  - Cut sync to audio onsets: 6 of 27 within ±80 ms. The cuts are the reference's own, so this measures the reference's edit too.
  - `measure.py strobe`: 0 frames.
  - `scripts/verify_assets.py`: 79/79 rows pass.
  - Mean luma change: 3.8/255, below the human band (4.4–9.8). The opener is a held, drawn shot (a slow pan, tremble and
    blinks), and the answer is 35 cuts.
- **By eye:**
  - G1/G4 on out/look/sheet.jpg: one hero per frame (one person, then one photo with the word and the card).
    - The verse: Arabic 62 px, English 40 px; it reads at 360 px (out/wip/r4/phone360.jpg).
    - The reference line (28 px) is small, and it is also in the caption.
  - G5: lint.mjs is for HTML pages, so it was not run. Checked by eye instead: no corner labels, counters, timecodes or
    bars. The JoS logo and handle sit centred at the top, as the JoS rules require.

## The 16 sheet frames, one sentence each
1. The student alone, wide-eyed, with his exam sheet (a red F) and "what if I fail?".
2. The same moment; the camera starts to pan and the graduate's mortarboard enters at the right.
3. The graduate, half-shut eyes and a frown, under "will I ever get a job?".
4. The graduate held; the mother's hijab at the right edge.
5. The mother, mouth wobbling, her bill curling to the floor, under "how will I pay it all?".
6. The grandfather with his cane and kufi, under "what if my health fails?".
7. Pulled out: all four under their bubbles, with "Yaa Rabb, will I" landing above them.
8. Success: a man on a summit points at the sun; "with tawakkul comes / success"; the card is rising.
9. Success: a man with both arms raised on a mountain top; the full card.
10. Success: a soft silhouette facing the dusk.
11. Peace: a sea of cloud below a green hill.
12. Peace: golden mist over a lake.
13. Wisdom: two candles by a mirror.
14. Wisdom: worn leather spines, close.
15. Happiness: a family walking into the sunset.
16. Happiness: a family by the sea, a town behind them.

## What I would still improve
- The pull-out (3.81–4.50 s) leaves the lower third as sand. That is fine under Instagram's caption overlay, but the group
  could sit 120 px lower.
- The opener's motion is gentle (luma 3.8). A small bounce on each bubble pop would add life without breaking the calm.

## Retro rules (also in motionmaxxing taste/verdicts.md)
- When cutting to another film's cut frames, pick the shot by **integer frame**, never by a rounded time.
- Check every "book" stock photo up close for scripture before it goes into an Islamic reel.
- A thought bubble must be opaque within two frames: a half-transparent cloud shows its inner arcs.
