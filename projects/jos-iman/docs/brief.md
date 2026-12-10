# Brief: Iman: no one can harm you (Journals of Sunnah)

Created 2026-12-05 from the motion-studio reel template. Contract: `docs/TECHPETREK_MASTER_REEL_STUDIO.md`, with the
Journals of Sunnah rules (cite the sahih source, never depict the Prophet ﷺ, Sahaba, Allah, angels or Shaytan, no
artificial recitation, source on the final frames, JoS logo + handle on screen).

## NEW REEL BRIEF
```yaml
project_title: "Iman: no one can harm you (Journals of Sunnah)"
subject_and_angle: "Remake of instagram.com/reel/De2f6IsTVXY (@arhaan_seek): an Urdu talk on iman (if I am certain Allah is my Helper, what fear?) that ends on the hadith of Ibn 'Abbas, Jami` at-Tirmidhi 2516"
primary_source_urls:
  - https://www.instagram.com/reel/De2f6IsTVXY/
  - https://sunnah.com/tirmidhi:2516
secondary_reference_urls:
  - https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-tirmidhi/2516.json
mode: EDITOR_AURA      # a voice-led mood edit: real footage cut on the speaker's phrases, words on screen at their spoken times
idea: "the talk, word for word, over the places it speaks of (Makkah, Madinah, Uhud)"
runtime_seconds: 41.38 # exactly the reference audio, so Instagram's 'Use audio' lines up from 0:00
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Urdu (Nastaliq) + English subtitles; the hadith in its Arabic"
voiceover: "NONE GENERATED: the reference reel's own audio, added in Instagram with 'Use audio' (never baked in)"
soundtrack: "none (the talk only, as the original)"
hook: "frame 0: the Kaaba at night, ایمان in gold, the first Urdu words landing as he says them"
core_reveal: "if all of mankind gathered to harm you or benefit you, nothing reaches you except what Allah has written (Tirmidhi 2516)"
scene_count: 13
featured_source_videos: ["12 Pexels clips (Pexels License), listed in docs/asset_manifest.csv"]
visual_style: "real stock of Masjid al-Haram, Masjid an-Nabawi, Mount Uhud and Makkah's hills, one warm grade, slow push per shot, hard cuts on the speaker's phrases"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/logo/journals-of-sunnah_512.png"
preferred_cta: "save + share (no comment keyword)"
post_caption: true
cover_image: true
budget: "FREE (stock under the Pexels License, OFL fonts)"
licensing_requirements: "the post file carries no third-party audio; every clip Pexels License; fonts OFL"
critical_constraints:
  - "same voice, same words, same order as the reference; nothing re-voiced"
  - "Urdu shown exactly as spoken; English is a translation of the speaker"
  - "hadith Arabic verbatim from the collection; grade stated with who graded it"
  - "no person shown close enough to be a portrait; no depiction of the Prophet ﷺ or Sahaba"
  - "no Quran recitation added (the audio has none); Quran 93:5 only in the caption, as the original post"
```

## Where this differs from the channel defaults (and why)
- **No Liam, no Hinglish:** the user asked for the same voiceover; the original Urdu talk is the voice.
- **No baked audio:** never bake another creator's audio; the post file is silent and the sound is added in Instagram.
- **Arabic script on screen:** the channel's "no Hindi script" rule is for Tech पे Trek; JoS reels show Urdu/Arabic.

## Block brief (motion-studio)
- **FILM:** a 41.38 s talk on iman, word-synced, ending on the hadith it quotes.
- **BRAND:** HERO = the hadith's promise; APP = none; RESULT = the viewer settles it in their heart; SET = Makkah, Madinah, Uhud.
- **FACTS:** docs/factcheck.md (hadith text, grade, order, translation).
- **FORMAT + RENDERER:** Remotion (Chrome shapes the Nastaliq and the Arabic; Pillow here has no raqm). 1080x1920 at 60 fps.
- **TIMELINE:** src/config/iman.json (scripts/data.py from the Scribe word times) drives the cuts, words and the hadith card.
- **BEATS:** questions (0-18 s) → "the Prophet ﷺ said" (18-22 s) → "dekho" punch (22.2 s) → the hadith, harm then benefit (25-41 s).
- **LOOP:** the last shot is the opening clip later in time, so a replay returns to the same Kaaba.
- **CAMERA:** a slow push 1.00 → 1.06 per shot; one punch-in 1.0 → 1.2 on "dekho".
- **LOOK:** warm unified grade, soft vignette, fine grain, gold title, ivory Urdu, gold English.
- **SOUND:** the original talk only (added in Instagram).
- **CHECKS:** reel_qa.py, look.py --expect 41.38, measure.py strobe, cut times against the audio onsets, stills by eye.
