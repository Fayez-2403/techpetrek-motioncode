# NOTE: Qadar (ماں باپ کی قدر), Journals of Sunnah, v1 (2026-12-06)

**The idea:** the same voice and song as instagram.com/reel/DJiko5ESwHC (@farhad_sonmarg), with new story scenes:
- what Abba carried;
- what Ammi gave;
- the son giving it back.

The speaker's words are a saying, subtitled as his. The hadith he points toward gets its own card, Bukhari 5971: "Your
mother. Your mother. Your mother. Then your father." Its answers light up on the music.

## Beats (what each buys)
| t (s) | scene | buys |
|---|---|---|
| 0.00–3.00 | Abba walks home under a timber beam; his little son runs to him on the 1.88 beat and hugs him on 2.48 | the viewer sees what a father carries, before the words finish |
| 3.00–6.43 | years later: the grown son (same navy) bows to old Abba on the charpai; on "kabhi" the window lights and warm specks rise | the "qadar" is shown, not told: the son gives it back |
| 6.43–8.08 | night: Ammi rocks the baby by a lantern; the hadith card arrives; «أُمُّكَ» at 7.01 and 7.55 | the mother's nights, and the first two answers |
| 8.08–9.37 | rain: the son holds the umbrella over old Ammi, his own side wet; the third «أُمُّكَ» on the cut | three times "your mother": he shelters her first |
| 9.37–11.47 | sunrise: both parents on the charpai, the son behind them; «ثُمَّ أَبُوكَ» on "waah"; he kisses Ammi's head, then Abba's | the answer completes with the father, and the family together |

## Real vs illustrative
- **Real:**
  - the hadith, verbatim from the collection (Arabic from ara-bukhari 5971; English from eng-bukhari);
  - the voice and music, which are the original reel's own sound, added in Instagram and not in our file.
- **Ours:** all the scenes (code-drawn stick figures), the Urdu transcription, and the English translation of the saying.
- **Not generated:** no AI image, voice or music.

## Numbers (preview v1, 540×960)
- **Run:**
  - `analysis/reel_qa.py` on the review copy: 4/7.
    - FAIL size: this is the preview.
    - FAIL silences: 2 windows of 50 ms at 0.00 s, the original audio's own 0.1 s lead-in.
    - FAIL loudness −17.3 LUFS: the creator's audio, which is not ours and not in the post file.
    - PASS: h264 yuv420p, 688 frames at 60 fps (11.467 s), 0 flat frames.
  - `look.py --expect 11.47 --expect-audio`, with exact cut events from data.py:
    - G0 PASS (11.47 s, audio present);
    - G2 PASS;
    - G3 PASS (end hold 0.20 s, ending mid-motion; final shot 2.10 s = 18 %).
    - Without the events file it detects only 3 cuts. It misses 9.367 (scene 0.295 < 0.30), which ffmpeg's scene score finds at frame 562.
  - Cut sync: the 3 detected cuts all land within ±80 ms of a sound onset.
  - `measure.py strobe`: 0 frames.
  - `scripts/verify_assets.py`: 12/12 rows pass.
  - Mean luma change: 1.0/255, below the human band. This is a flat-colour stick world; each scene has a walk, bow, rock, rain or kiss.
- **By eye:**
  - G1/G4 on out/look/sheet.jpg: one scene and one card per frame.
    - At 360 px (out/wip/phone360.jpg) the Urdu, the English and the card's answers read. The card's question line (31 px) is the smallest text, and it is in the caption too.
  - G5 (no page chrome): checked by eye only (lint.mjs is for HTML). The JoS logo and handle are centred at the top.

## What I would still improve
- The arms on the shoulders in scene 5 are only hands drawn over the parents; real forearms would read better.
- The opener's house sits at the frame edge until the son runs in.

## Retro rules (also in motionmaxxing taste/verdicts.md)
- When the reference audio is a saying, subtitle it as the speaker's words. A hadith the user asks for gets its own
  verified card, with its reference; never present the saying as a hadith.
- Two-line Nastaliq needs a line height of 2.0 and 10 px of air above the English under it.
- A music-only tail needs a story action on its onsets, or G3 fails on a still end.
