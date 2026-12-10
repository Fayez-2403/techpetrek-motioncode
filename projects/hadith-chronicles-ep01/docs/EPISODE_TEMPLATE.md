# The Hadith Chronicles — reusable episode template

Copy this project for each new episode (`projects/hadith-chronicles-epNN`). Authenticity is the series' edge: every
episode carries its hadith number, its source link, and a clear line between the authentic narration and the
illustrative scenes.

## 1. Research (before anything else)
- Read the hadith on sunnah.com in full (Arabic + English). Save the page: `curl` the page into `docs/sources/` and extract
  the Arabic (`.text_details`) and the English (from "Narrated …"). Note the reference block (collection number, in-book
  reference, grading). Cross-check Sahih Muslim / Dorar.net when the story has parallel narrations.
- Any Qur'an text: Quran.com API v4 only (`/quran/verses/uthmani?verse_key=S:A`, translation 20 = Saheeh International).
  Never type Qur'anic Arabic by hand; cut it programmatically from the saved JSON.
- Write `docs/script.md`: one row per spoken line, with the exact hadith sentence (Arabic + English) it retells.
  Shorten only by summarising what the hadith itself repeats. Never add dialogue, names, places, dates or claims.

## 2. Content integrity (non-negotiable)
- Never depict the Prophet ﷺ, the Sahaba, Allah, angels or Shaytan, in any form (no figure, no silhouette, no shadow).
  Tell the story through places, objects, light and sound.
- No artificial Qur'an recitation: the narrator names the verse; its text appears on screen from Quran.com.
- Label the film "A retelling of <reference>" while it plays, and end on the source card.
- Say the salutations in full when naming the Prophet ﷺ and the Companions (رضي الله عنه).

## 3. Episode data → `web/public/episode.json`
`title`, `subtitle`, `label`, `brand` (handle, tagline, logo), `hadith` (ref, in_book, url, narrator), `quran`
(arabic_opening, english_opening, ref), `reveal` (arabic + ref), `takeaway`, `sources`, `nights`/chapter tags.
Build it with the script pattern in this episode (cut the Arabic from `docs/sources/`).

## 4. Voice
- **Urdu tallaffuz:** write the narration in Urdu script (field "ur"). Use a native Urdu narrator (Amjid, vH5LP38dcYJ3CIbC2rKX) on eleven_v3, with "tempo" ~1.1 because v3 ignores speed. Then run `scripts/audio/align.py`, because v3's timestamps collapse at line ends. Devanagari plus a non-Urdu voice turns ز ف into ja / pha.
- `scripts/audio/vo_lines.json`: lines → chunks of `{hi, en}` (Hindustani in Devanagari for the voice, English subtitle).
- `python -X utf8 -P scripts/audio/vo.py` (ElevenLabs George, eleven_multilingual_v2; takes cached in audio/takes).
- Check every line: `python -X utf8 -P scripts/audio/scribe_check.py --lang hi`. Retake any misheard word with a new seed
  or a clearer spelling (this episode: ग़ल्ला was heard as गला until a new seed).
- `python -X utf8 -P scripts/audio/fit_timeline.py`: places the lines, adds the title beat and any spliced silence
  (`SPLITS`), pins story beats to words, times each English subtitle to its words → `web/public/timeline.json`.

## 5. Picture
- `web/src/main.js`: the set (town / storeroom / room), the shot list `SH` (cuts on beats), the story states (door, lamp,
  provisions), the overlay (brand bug, series label, chapter tags, subtitles, verified Arabic, outro). Replace the set and
  the states per story; keep the overlay, the grade and the brand system.
- Serve: `cd web && python -X utf8 -I serve.py 54330` (Vite's native binary is blocked on this machine; the import map in
  index.html loads three.js directly).
- Stills: `node scripts/capture/frames.mjs --stills 0,4,12 --out out/wip --query x=1 --gpu`.
- Capture with ONE worker (two shadow-heavy workers stall the Intel GPU): `--out out/frames_preview --from 0 --to <dur> --gpu`.

## 6. Sound (original, music-free)
`python -X utf8 -P scripts/audio/sound.py`: wind, crickets, birds, footsteps, door, falling provisions, fabric, lamp, all
from the scene's events (`node scripts/capture/frames.mjs --events audio/events.json`), a held silence before the
revelation, the narration on top, −14 LUFS / −2 dBTP.

## 7. QA, then the final
`analysis/reel_qa.py`, motionmaxxing `look.py` (G0/G2/G3), `measure.py strobe`, Scribe on the final mix around the reveal.
Ask before the full 1080 render. Deliver: the MP4, `post/cover_1080x1920.jpg`, `post/caption.txt` (with the reference
and links), `post/subtitles_en.srt`, `docs/script.md`, `docs/storyboard.md`.
