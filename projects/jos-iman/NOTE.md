# NOTE: Iman (ایمان), Journals of Sunnah, v1 (2026-12-05)

**The idea:** the same talk, word for word, over the places it speaks of. The reference (instagram.com/reel/De2f6IsTVXY,
@arhaan_seek) puts this Urdu talk over a silhouette on a hill. Ours puts it over Masjid al-Haram, Masjid an-Nabawi,
Mount Uhud and Makkah's hills. Every cut lands on the speaker's phrase, and his words appear as he says them. When he
quotes the Prophet ﷺ, the hadith itself appears in its own Arabic.

## Beats (what each buys)
| t (s) | beat | buys |
|---|---|---|
| 0–3.6 | the Kaaba at night, ایمان in gold, "اگر یقین ہو…" lands word by word | the viewer stops: a calm, real place and a question about certainty |
| 3.6–18.1 | six questions, one shot each (Haram roof, Uhud, tawaf, a minaret under Uhud, Makkah's hills, the Kaaba by day) | each question gets its own ground; the picture changes when the thought does |
| 18.1–19.6 | the Green Dome on "یہی بات ہے جو حضور ﷺ نے فرمائی" | the turn: this is the Prophet's ﷺ teaching, not the speaker's opinion |
| 19.6–25.1 | a mosque at night; the punch-in 1.0 → 1.2 at 22.20 s on "کہ دیکھو" | the one emphasis in the film: "look, settle this in your mind" |
| 25.0–41.4 | the hadith card (Tirmidhi 2516, verbatim): harm half, then benefit half as he says them; arches, kiswa, aerial, the Kaaba | proof: the words are the collection's own, with the reference and the grader |

## Real vs illustrative
- **Real:**
  - all 12 clips are Pexels footage of the places shown (Pexels License; nothing generated);
  - the hadith Arabic is verbatim from the collection (hadith-api, ara-tirmidhi 2516);
  - the audio is the original reel's own sound, added in Instagram and not in the file.
- **Ours:** the English subtitles, which are our translation of the speaker.
- **Not generated:** no image, no voice, no music.

## Numbers (preview v1, 540×960)
- **Run:**
  - `analysis/reel_qa.py` on the review copy: 5/7.
    - FAIL size: this is the preview.
    - FAIL loudness −17.2 LUFS: the reference creator's own audio, which is not ours and not in the post file.
    - PASS: codec h264 yuv420p, 2483 frames at 60 fps, 0 silences, 0 flat frames.
  - `look.py --expect 41.38 --expect-audio`:
    - G0 PASS (41.38 s).
    - G2 PASS (no run of more than 3 flat frames).
    - G3 PASS (end hold 0.00 s: it ends mid-motion, and the last shot's Kaaba matches the first shot for the replay; final shot 3.35 s = 8 %).
    - 11 of 12 cuts detected. The 15.60 s cut joins two similar Haram shots; the punch-in is a scale change.
  - `measure.py strobe`: 0 frames.
  - `scripts/check_sync.py` (faster-whisper medium, Urdu, a second speech-to-text next to Scribe): 13/13 cuts within
    150 ms of a word start, median 40 ms, max 140 ms. look.py's energy onsets put 7 of 11 cuts within ±80 ms, but the
    track has a constant bed (5th-percentile level −27 dBFS), so the whisper check is the one that counts.
  - `scripts/verify_assets.py`: 19/19 rows pass.
  - Mean luma change: 0.7/255, below the human band (4.4–9.8). This is a calm devotional edit on slow real footage,
    and the reference itself is held silhouettes. Each shot has a slow push and the crowds move.
- **By eye:**
  - G1/G4, on out/look/sheet.jpg: one hero per frame (the Kaaba, the dome, the hills, the card). Urdu is 54–60 px and
    English 44 px, both readable at 360 px. The reference line (28 px) is small on purpose and also in the caption.
  - G5: lint.mjs is for HTML pages, so it was not run. Checked by eye instead: no corner labels, counters, timecodes or
    bars. The JoS logo and handle sit centred under the title, as the JoS rules require.

## The 16 sheet frames, one sentence each
1. The Kaaba at night with pilgrims; ایمان above; "اگر یقین ہو" landing.
2. The Kaaba from the Haram's upper floor at night; "اور یقین".
3. The same shot as line 2 completes and fades.
4. Tawaf from above; "کوئی شے اللہ".
5. A minaret below Mount Uhud with people at its foot; "کوئی قوت اس سے زیادہ".
6. Makkah's rocky hills and the road; "کوئی اس کے ارادے کو بدلنے".
7. The Kaaba by day through the Haram; "کوئی اس کی مشیت کے آڑے" on two balanced lines.
8. The Green Dome at first light; "یہی بات ہے جو حضور ﷺ نے فرمائی۔".
9. A mosque lit at night; "یہ ایمان کا حاصل ہے لب لباب".
10. The same, punched in; "کہ دیکھو اچھی طرح…".
11. The Kaaba through the arches; the hadith card appears over the harm half.
12. The same; "نہیں پہنچا".
13. The kiswa and the door; the card; "مگر جو کچھ اللہ نے لکھ".
14. The aerial over the Haram; the benefit half on the card.
15. The same, the Urdu on two lines.
16. The Kaaba at night (the opening clip, later); "مگر وہ شے".

## What I would still improve
- At 36–37 s, the second Urdu line sits close to the English; it is readable, but a 2-line layout could take 8 px more gap.
- The night mosque (shot 9) is unnamed because its Pexels page names no place. A clearly sourced Madinah night clip would be better.
- Pexels has no Makkah mountain videos, so the "mountains" are Uhud (two shots) and the hills around Makkah (aerial).

## Retro (rules for the next JoS same-audio remake)
- Match the reel length to the reference audio to the frame, and cut 0.04 s before the line's first word.
- Check the cuts with a second speech-to-text, not energy onsets, when the track has a bed.
- In Nastaliq, set ﷺ in Amiri at 0.8 em; wrap Urdu with balance, and drop to 54 px above 34 characters.
- Quote hadith text in the cover and caption from the collection's own English, never a paraphrase; name the grader.
