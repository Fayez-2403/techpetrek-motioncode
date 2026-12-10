# NOTE: jos-tawakkul v1 (2026-12-04)

**Ask:** remake instagram.com/reel/DgILZ99IiAF for Journals of Sunnah: same captions word for word, same song (added in IG), new scenery that fits each line.

**Idea:** each line gets the picture it names. "I will tell you again and again," over the sun on the sea (a promise at dusk);
"ALLAH MOVES MOUNTAINS" in the sky above snow peaks with cloud surging over them; "Just prayyyyyyy and have Tawakkul" over a single
seabird gliding (it doesn't carry its provision, it trusts); then all three lines as one poster on the sunset, logo below.

**Timing (measured, not guessed):** Scribe word starts of the reference audio (docs/timing.json) drive each word's entry; the 7 y's
stretch across the held "pray" note (7.70–8.55 s). Cuts at 3.62 / 6.95 / 10.42 s; look.py: 2 of 2 detected cuts land within ±80 ms
of a sound onset (cut 2 moved 7.04 → 6.95 to sit on the 6.93 onset).

**Caption check:** strings counted in code: 7 y's in "prayyyyyyy", 16 "!" after MOUNTAINS, 15 after Tawakkul — same as the original.
We do not quote a hadith on screen (the tawakkul/birds hadith could not be verified on sunnah.com in this session).

**Gates (540×960 preview, 60 fps, 12.10 s):** G0 PASS (12.10 s = expect), G2 PASS, G3 PASS (end hold 0.00 s, final shot 1.67 s = 14 %),
0 strobe frames. G1/G4 by eye: one hero per frame, text never over the peaks, the bird or the sun. Motion 2.7/255 (below the 4.4–9.8
human band): intentionally calm landscape; the living thing is the water, cloud and bird.
reel_qa on the 540 silent post copy: size FAIL (preview), silence/LUFS FAIL (silent by design: the song is added in Instagram).

**Bug fixed:** first preview drew 1080-size type at 540 positions (overlapping words) → type layer now always drawn at 1080 then scaled.
Kept as out/preview/…_v1a_540_textscalebug.mp4.

**Files:** scripts/build.py (Pillow+numpy+ffmpeg, pure function of t, seeded grain); out/preview/jos-tawakkul_preview_v1_540_REVIEW_refsong.mp4
(local review only — contains the other creator's song, never post it); …_POST_silent.mp4; docs/credits.md; post/POSTING.md.
**Next:** 1080×1920 60 fps post render after the user's OK (`python scripts/build.py --out out/jos-tawakkul_1080_POST_silent.mp4`).
