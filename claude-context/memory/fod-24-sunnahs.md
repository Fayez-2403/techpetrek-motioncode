---
name: fod-24-sunnahs
description: "Journals of Sunnah '24 Sunnahs, One Day' (NOT Frames Of Deen: that folder was only the voice source) (projects/fod-30-sunnahs): rebuild of @jaans.journey's 30-habits reel as a code-built day dial; 24 sunnah.com-verified items (sunnah.com 403'd ten); voice = clone of Kokoro bm_george pending user verification; a cappella salawat nasheed"
metadata:
  type: project
---

**BRAND = Journals of Sunnah (@journals_of_sunnah).** The user said "why would u mention frames of deen?? is journals of sunnah". The projects/frames-of-deen folder was only where the voice came from. The end frame uses web/public/brand/journals-of-sunnah.svg plus the name and handle; the hashtag is #JournalsOfSunnah.

**v6 (2026-12-03):**
- The user asked for a "humble voiceover", "work on pronunciations", and "dont overlap visuals and texts".
- **Urdu:** stability 1.0 with no speed-up.
- **English:** George, stability .75, speed .86.
- **Harakat in `say`:**
  - These fixed khushk and durood: فَجْر رَکْعَتیں خُشْک صَدَقہ اِسْتِغْفار وُضو دُرُود.
  - The sukun on وِتْر clips it to "vitt", so it uses plain وتر on seed 12 ("vitar").
  - English witr is on seed 5.
- **Layout:** the dial moved to CY 900, so the ring clears the Arabic. The salam bubbles sit above the heads.
- **Nasheeds:** 3 (Urdu) and 4 (English), with the bed at 0.13.

**Brief (2026-12-03):** the user asked for "a very sharp render" of instagram.com/reels/DfzNBmdATje (@jaans.journey, "30 habits from the prophet", 90 s). Requirements: their own components, shown "more effectively", the voice cloned from the earlier Frames of Deen reel, and voiceover plus a little Islamic song.

**Build:** projects/fod-30-sunnahs.
- **Picture:** web/src/main.js + icons.js (24 original object icons, each with an action). One canvas, served on :54350.
- **Facts and sound:** docs/factcheck.md, scripts/audio/{vo_clone,fit_timeline,song,sound}.py.

**Facts:** sunnah.com blocks WebFetch and now plain curl (403). Workarounds (browser user agent, Wayback) were denied, so don't use them. Only saved, read pages are used; ten items were dropped, which is why the count is 24 ("24 hours, 24 sunnahs"). Verbatim quotes are script-checked against docs/sources/*.html.

**Voice:** Frames of Deen's voice is Kokoro-82M bm_george, run through `npx hyperframes tts`. It needs kokoro-onnx, and the pip install was blocked by the classifier.
- ElevenLabs IVC 2X1oOGe9mi19VO0OF7PL was made from the reel's Voiceover.wav, but the API says "voice requires verification" (captcha). The user must verify it in ElevenLabs.
- The scratch voice is George (JBFqnCBsd6RMkjVDRZzb). Re-voice with `vo_clone.py` (no --scratch), then re-run fit_timeline, song.py --take 2 and sound.
- The spoken spelling "siwaak" reads back as Siwak; "witr prayer" reads back right.

**v5 (user, 2026-12-03):** "voiceover in Urdu also … representation of each more clearly … muslim boy washing face (wudu) … stay very correct to what's written in Arabic … two versions, one with music and one without".
- The result is 4 previews: out/preview/fod-24-sunnahs_preview_v5_{ur_m,ur_nm,en_m,en_nm}_540x960.mp4. Pick one with `?v=` in main.js.
- **Urdu voice:** Amjid (vH5LP38dcYJ3CIbC2rKX) on eleven_v3, run by scripts/audio/vo_ur.py.
  - A `say` field holds harakat spellings: سُنّتیں, بِستر, جُوتا.
  - Scribe returns Devanagari; that is fine.
- **Arabic on screen:** cut by word index (scripts/arabic_spans.py). Never type Arabic by hand: typed Arabic failed the substring checks.
- **The boy:** a faceless puppet (boy.js), acting in 16 scenes (scenes.js). He is never the Prophet ﷺ or a Companion. Prayer positions follow their order.
- **The nasheed:** the Urdu version uses nasheed_2, fitted to the Urdu timeline. The nm versions have no song at all.
- **Status:** QA clean apart from the preview size and the over-60 s length. The full 1080 renders (four of them) await the OK.

**Nasheed:** music_v1 sang the salawat line ("صلى الله على محمد") on a ~6.65 s cycle all through, even in the "humming" section. It's kept at bed level under the voice, full in the sung windows.

Related: [[hadith-chronicles]], [[elevenlabs-music-song]], [[render-cleanup]]
