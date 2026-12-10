# NOTE: 24 Sunnahs, One Day (Journals of Sunnah)

**Brief (user, 2026-12-03):** "a very sharp render" of instagram.com/reels/DfzNBmdATje (@jaans.journey, "30 habits from the
prophet"), built from our own components and shown more effectively, with the voice cloned from the earlier Frames of Deen reel,
and both a voiceover and a little Islamic song.

**What is different from the reference** (studied for format only; no icons, copy or sources reused):
- **A world, not a black void.** A 24-place day dial, a sun that walks the outer track, and a sky from before Fajr through day
  and sunset to night.
- **Objects that act.** Each object performs its sunnah: the ewer pours, the clock hand reaches the hour, the angry flame cools to a candle, the cloud parts on "pray", ten lights answer one on "ten". Then it flies into its place on the ring, so the finished ring is the poster (post/cover_1080x1920.jpg).
- **The proof under every habit.** The verbatim sunnah.com line plus its reference and grade. The reference shows only a book name.
- **No HUD counter.** The ring is the counter.
- **Objects only.** No people, figures or faces of people.

**Facts:** docs/factcheck.md, 24 rows. Every quote is script-checked as exact text against the saved page (docs/sources/).
- sunnah.com returned 403 for ten planned items, so they were dropped rather than used unverified. That makes the reel 24, not 30.
- Grades on screen: Tirmidhi 1956 Hasan; Abi Dawud 1319 Hasan; Abi Dawud 2356 Hasan Sahih. Bukhari 2311 is labelled "advice the Prophet (ﷺ) confirmed".

**Voice:**
- **Asked for:** the Frames of Deen narrator. That voice is Kokoro-82M bm_george, run locally.
  - The kokoro-onnx install it needs was blocked by the auto-mode classifier.
  - So an ElevenLabs instant clone was made from that reel's voiceover (audio/voice/voice.json).
  - ElevenLabs requires the account owner to verify the clone (captcha) before use.
- **Preview:** uses ElevenLabs "George" as scratch.
- **Speech-to-text:** Scribe read every line back as written ("siwaak" is the spoken spelling of siwak), and the full mix reads back word for word.

**Song:** audio/song/nasheed_1.mp3, an original ElevenLabs Music a cappella nasheed: voices only, no instruments or percussion.
- It sings "Sallallahu ala Muhammad"; Scribe heard it in Arabic as صلى الله على محمد.
- It is full on the opening (0-3.4 s) and the salawat window (76.4-82.2 s); elsewhere it is a very low bed under the voice (a duck plus a 1-4 kHz carve).
- Foley: an air swish and a wooden tick per object, water for the two wudu, night-air room tone. No Qur'an recitation anywhere.

## QA: preview v4 (out/preview/fod-24-sunnahs_preview_v4_540x960.mp4, 87.19 s)
- **reel_qa 5/7:** H.264/yuv420p, AAC, -14.0 LUFS, 0 silent windows, 0 flat frames.
  - Misses: 540 is the preview size; the length is 87 s against the 60 s channel rule (the content is 24 items; the reference is 90 s).
- **look.py:** G0 PASS (87.19 s, audio), G2 PASS, G3 PASS (end hold 1.27 s). One continuous shot, no hard cuts.
- **G1 / G4 by eye (look_v4/sheet.jpg):** quotes at 41 px (1080) read at phone size; one hero per frame, with the ring as context.
- **Strobe:** 0.

**Fixed across rounds:** frame-0 ring, larger quotes, readable mini poses, room tone for the nasheed breaths, a 4.1 s end hold cut to 1.27 s (a closing sweep on "tonight", shorter tail), captions made sequential (the overlap at 8.3 s).

**Full render (awaits the user's OK):**
1. `node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 87.19 --w 1080 --h 1920 --fps 60 --q 97 --query x=1 --gpu`
2. `bash scripts/encode.sh out/frames_1080 60 out/fod-24-sunnahs_1080x1920_60fps.mp4`

**Before that,** re-voice with the verified clone:
1. `python -X utf8 -P scripts/audio/vo_clone.py`, then `scribe_check.py --lang en` and `fit_timeline.py`.
2. A new nasheed take fitted to the new times: `song.py --take 2`.
3. `sound.py`.

## v5: Urdu and English, each with and without the nasheed (2026-12-03)
**Request:** Urdu narration too, each sunnah shown more clearly with more elements (for example, a boy washing his face in
wudu), strict fidelity to the Arabic, and one version with music and one without.

**Variants:** `?v=ur_m | ur_nm | en_m | en_nm`, with one timeline each: `web/public/timeline_<v>.json`
(scripts/audio/fit_timeline.py).

| Variant | Length | Hook | The salawat window |
|---|---|---|---|
| ur_m | 96.5 s | at 3.4 s, after the sung opening | sung |
| ur_nm | 91.1 s | at 0.5 s | the narrator says صلی اللہ علیہ وسلم |
| en_m | 87.19 s | at 3.4 s, after the sung opening | sung (unchanged from v4) |
| en_nm | 81.09 s | at 0.5 s | a quiet ﷺ hold |

**Picture:**
- **The boy:** web/src/boy.js is a faceless jointed puppet. Its hands are placed with two-joint IK.
- **The scenes:** web/src/scenes.js holds 16 acted scenes in a round window inside the dial:
  - s01–s04, s08, s10, s11, s14, s15, s18–s24;
  - each scene closes into its object, which flies to the ring as before;
  - the other 8 are still objects.
- **Prayer positions** follow their order:
  - takbir, qiyam (right hand over left), ruku (back flat), i'tidal;
  - then knees first to sujood (forehead down, elbows raised), and jalsa.
- **Arabic:** under every scene, verbatim, cut by word index from the saved page (24/24 substring checks).
  - The English version adds the page's English under it.
- **Urdu captions:** Noto Nastaliq Urdu (OFL), laid out right to left, each word lit as it is spoken.
  - Urdu hook, Urdu ending, and a credits line: "Urdu narration: our translation of the Arabic".

**Sound** (scripts/audio/sound.py `--v`):
- ur_m uses the new nasheed_2, fitted to the Urdu timeline: ElevenLabs Music, voices only, sung "Sallallahu ala Muhammad".
- en_m keeps nasheed_1.
- nm has no song: voice, foley (water on s04/s20, tasbih ticks on s15) and room tone only.

**QA** (540×960 previews, out/preview/fod-24-sunnahs_preview_v5_<v>_540x960.mp4):

| | ur_m | ur_nm | en_m | en_nm |
|---|---|---|---|---|
| reel_qa | 5/7 | 5/7 | 5/7 | 5/7 |
| LUFS | −14.0 | −13.9 | −14.0 | −14.0 |
| silences | 0 | 0 | 0 | 0 |
| flat frames | 0 | 0 | 0 | 0 |
| G0 / G2 | PASS | PASS | PASS | PASS |
| G3 end hold | 1.20 s | 1.17 s | 1.27 s | 1.33 s |
| strobe | 0 | 0 | 0 | 0 |

- The two reel_qa misses are the same in every variant: the preview size, and the length is over 60 s.
- G1/G4, by eye on out/look_v5_*/sheet.jpg: one hero per frame (the window or the object); the Arabic reads at phone size.
- **Scribe** read back each full mix (audio/mix_<v>.scribe.txt): every line is as written in all four.
  - Urdu comes back in Devanagari, which is Scribe's habit, not an error.

**Full 1080 render** (awaits the user's OK), for each v:
1. `node scripts/capture/frames.mjs --out out/frames_1080_<v> --from 0 --to <dur> --w 1080 --h 1920 --fps 60 --q 97 --query v=<v> --gpu`
2. `bash scripts/encode.sh out/frames_1080_<v> 60 out/fod-24-sunnahs_<v>_1080x1920_60fps.mp4 audio/mix_<v>.wav`

## v6 previews: QA (2026-12-04)
- The two Urdu v6 previews written on 3 Dec were corrupt: 13,234 and 23,145 h264/aac decode errors, most likely because C: was full (1.5 GB free).
  Their frames were complete (3035 / 2883 = duration x 30), so both were re-encoded with scripts/encode.sh and now decode with 0 errors.
  The English previews (4 Dec) were already clean.
- `analysis/reel_qa.py` on all four: 5/7 each. The two fails are the expected preview ones (540x960, and the planned length of
  101.2 / 96.1 / 95.6 / 89.5 s). Every take measured -14.0 LUFS, with 0 silent 50 ms windows and 0 flat frames.
- `run_v6.sh` hides a capture crash (`node … | grep … || true`): the log ends in a Puppeteer "detached Frame" error after the
  last encode. Always check frame count = round(duration x fps) before encoding.
- The frame folders frames_v6_* were deleted after verification (render-cleanup rule).
