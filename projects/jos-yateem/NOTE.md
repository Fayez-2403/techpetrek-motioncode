# NOTE: Late: an orphan's form (Journals of Sunnah), v2 preview

## The one idea
A yateem boy fills in a school form and writes "Late" before his father's name, then before his mother's. That single
word says he is an orphan before any English line does. What he carries then shows on his back as cracks, and his Dadi's
hand turns them to gold. The reel runs on the reference's recitation (the end of 2:286, "burden us not with that which we
have no ability to bear") and ends on Bukhari 5304: the one who looks after an orphan.

Only an orphan's story owns this word: put any other story in front of "Late" and it doesn't work.

## Beats and what each buys
| # | Time (s) | Picture | Buys: the viewer… |
|---|---|---|---|
| 1 | 0-3.93 | The form, top-down: his pencil writes "Late", then "Imran Shaikh" | …reads "Late" and understands |
| 2 | 3.93-7.63 | "Late" again for his mother. A drop blurs it, and the camera pulls back to him alone at the office desk as red cracks spread on «طَاقَةَ» | …feels the weight as the ayah says "bear" |
| 3 | 7.63-11.77 | Night: his hands rise into the dua and the cracks beat like a heart. A cloud veils the moon, then on «وَٱرْحَمْنَآ» the door opens on Dadi's lantern | …sees mercy arrive on the word "have mercy" |
| 4 | 11.77-14.63 | Macro: her old hand settles on his back, the cracks turn gold out from her palm, and jasmine opens along them | …sees the burden shared (the heart of the reel) |
| 5 | 14.63-18.27 | Morning: she signs the Guardian row in blue pen, the camera eases back, and his small hand rests on hers. The hadith card arrives | …sees the form completed by love |
| 6 | 18.27-20.32 | They walk in at the school gate hand in hand, petals lifting off his back. It ends mid-step | …takes the hadith away |

## Real vs illustrative
- **Real, verbatim, asserted by `scripts/data.py`:**
  - Al-Baqarah 2:286, the last 19 words in Uthmani text with Sahih International, from api.alquran.cloud;
  - Ṣaḥīḥ al-Bukhārī 5304, the Prophet's ﷺ words in Arabic and English, from the fawazahmed0 hadith-api dataset;
  - the word times, from ElevenLabs Scribe on the reference's own audio;
  - the cut frames, from ffmpeg scene detection on the reference.
- **Illustrative, ours:** every picture, drawn in code (`src/story/scenes.ts`): no photos, no footage and nothing
  generated. The people, the school, the names and the form are fictional. Everyone is faceless, and the hadith's gesture is never drawn.
- **Not ours, not in the file:** the recitation. The user adds it in Instagram with "Use audio", from 0:00.

## Gates (quoted from the scripts, v2)
- **G0 (look.py):** PASS. 20.32 s matches the expected 20.32 s, with 1219 frames and audio present (on the REVIEW copy).
- **G1 proof readable (by eye):** PASS.
  - The handwritten answers read at 360 px in the close-ups (Kalam, about 70-90 px at 1080).
  - In the pulled-back gate shot all four rows read: "Late Imran Shaikh" is about 50 px.
- **G2 (look.py):** PASS. No run of more than 3 flat frames.
- **G3 (look.py):** PASS. The end hold is 0.62 s (v1: 2.03 s, FAIL), and the final shot is 2.05 s = 10 % of the film.
- **G4 one hero per frame (by eye):** PASS. The heroes are the form and his hand, then the boy, then her hand, then the
  pair walking hand in hand as one unit.
- **G5 lint.mjs:** not run, because the film is a Remotion canvas with no index.html. By eye:
  - no page chrome, counters, timecodes or progress bars;
  - the only corner element is the @journals_of_sunnah handle, the channel's brand rule.
- **Motion:**
  - Mean change is 0.7/255 per frame at 60 fps. The reference is 1.2/255 at 30 fps, the same calm register.
  - At the default 0.35/255, the longest static-ish run is 1.58 s (v1: 3.33 s).
  - At the fps-fair 0.175/255 it is 0.60 s; the reference's longest is 0.47 s.
- **Cut sync:** 0/5 within ±80 ms of an onset. This is by design: the cuts are the reference's own cut frames ×2.
- **measure.py strobe:** 0 frames.
- **reel_qa:** the REVIEW copy passes 5/7 and the post file 4/7. Every fail is expected and explained in docs/review_log.md:
  the 540 preview size, and the silent post file whose sound is the reference's own audio at −17.3 LUFS.

## The sheet, one sentence per frame (out/look_v2/sheet.jpg)
1. The admission form top-down: a small hand's pencil over "Father's name", under "Ayaan Shaikh".
2. "Lat…" appears in his hand on the father's line.
3. "Late Imran" is written; the camera has pushed in.
4. Closer on "Mother's name", where the pencil starts the "L".
5. "Late" on the mother's line under a wet drop, the graphite running.
6. Pulled back: the boy alone at the office desk from behind, red cracks across his sweater, story line 1 arriving word by word.
7. Night: on the prayer mat, his hands raised, a cloud by the moon, story line 1 over the bare wall.
8. The same room, the line gone and the push closer.
9. The cracks dim between heartbeats, the moon veiled, the door still shut.
10. Macro: her old hand arrives on his back over red cracks.
11. The cracks gold from her palm outward; story line 2 sits on the dark above his blurred head.
12. Jasmine open along the gold.
13. Morning: her hand signs "Rukhsana Bi" in blue pen under the hadith card.
14. The camera eased back: all four answers, his small hand resting on hers.
15. The school gate: the two walk in hand in hand, his back flowered.
16. Pushed in, the pair smaller and mid-step.

Would any frame pass as a slide? No: each is a drawn world with ground, light and depth. The text sits in two bands that
the picture keeps clear.

## What I would still improve
- Dadi's arrival (10.96-11.77 s) is the shortest beat (0.8 s). A longer hold would need a retime, and the reference's cut
  grid forbids that.
- The macro's head is a soft blur. A gentle rise and fall of breathing in the head and shoulders would add life to 13.5-14.1 s,
  the longest fps-fair static-ish run.
- The form's printed header shows blurred behind the brand handle in the close-ups. Framing 30 px lower would clear it.

## Retro rules (also in motionmaxxing taste/verdicts.md)
1. **A remake keeps the reference's cut frames**, so look.py's cut sync reads 0/n. Quote that, don't chase it. Measure the
   reference with look.py too, and judge motion against it.
2. **look.py's hold threshold is per frame.** At 60 fps, halve it (0.175) to compare with a 30 fps reference.
3. **Every calm scene needs life.** Give it one performed action across its cut (the hands rising into the dua,
   mid-move at the cut). Give it one ambient layer at a visible speed (clouds at 22-34 px/s, a curtain hem ±17 px, a
   heartbeat pulse on the brightest element). A push of 1.04-1.07 and 4 px of breathing read as held.
4. **Keep drawn objects out of the text bands.** Before the preview, map every band through the scene's camera at its
   maximum push into scene coordinates, and keep every drawn object out of it:
   - on walls, low furniture only;
   - anchor the zoom at the band's edge;
   - where the picture must pass under a band, add a screen-space shadow.
5. **Cap any camera rise under a top card** (20 px here) and check the last frame.
6. **A cover line next to a reference is the source's own words** (from the JSON), never a paraphrase.
