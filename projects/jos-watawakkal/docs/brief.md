# Brief: Wa Tawakkal: put your trust (Journals of Sunnah)

Created 2026-12-06 from the motion-studio reel template. Contract: `docs/TECHPETREK_MASTER_REEL_STUDIO.md`, with the
Journals of Sunnah rules (cite the source, never depict the Prophet ﷺ, Sahaba, Allah, angels or Shaytan, no artificial
recitation, source on screen, JoS logo + handle on screen).

## NEW REEL BRIEF
```yaml
project_title: "Wa Tawakkal: put your trust (Journals of Sunnah)"
subject_and_angle: "Remake of instagram.com/reel/DZcGIcVitG_ (@theunknow_n123, 'Watwakkal'): one worried shot, then a fast montage that answers it with tawakkul"
primary_source_urls:
  - https://www.instagram.com/reel/DZcGIcVitG_/
  - https://quran.com/65/3
secondary_reference_urls:
  - https://api.alquran.cloud/v1/ayah/65:3/editions/quran-uthmani,en.sahih
  - https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmanihaf/65/3.json
mode: EDITOR_AURA      # music-led mood edit: the reference's own cut frames, the reference's own sound (added in Instagram)
idea: "four generations, four worries, one question; the answer is everything that comes with tawakkul, and the one verse that promises it"
runtime_seconds: 10.033 # exactly the reference, so Instagram's 'Use audio' lines up from 0:00
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "English on screen; the verse in its Arabic"
voiceover: "NONE (the reference is instrumental music)"
soundtrack: "the reference reel's own audio, added in Instagram with 'Use audio' (never baked in)"
hook: "frame 0: a worried student already mid-thought, 'what if I fail?'"
core_reveal: "with tawakkul comes success, peace, wisdom, happiness; وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ (65:3)"
scene_count: 2      # one continuous opener shot + the 35-cut answer
featured_source_videos: []
visual_style: "opener: ink-and-paper stick figures (code-drawn); answer: real Pexels photos, one warm grade, a gold theme word, an emerald verse card"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/logo/journals-of-sunnah_512.png"
preferred_cta: "save + share (no comment keyword, so no DM file)"
post_caption: true
cover_image: true
budget: "FREE (Pexels License photos, OFL fonts, MIT rig)"
licensing_requirements: "the post file carries no third-party audio; every photo Pexels License; fonts OFL"
critical_constraints:
  - "user: completely different images from the reference; NO Quran images (no mushaf pages, no Quran photos)"
  - "user: start with stick images of 3-4 tense people of different generations, tense for different reasons"
  - "user: only one mention of the Quran, with the picture; everything else stock of success, peace, wisdom, happiness"
  - "user: the transitions the same as the reference, along with its music"
  - "the verse verbatim (Uthmani) with its reference; translation named (Sahih International)"
  - "people only as silhouettes or from behind; nobody shown as a portrait; nothing depicting the Prophet ﷺ or Sahaba"
  - "no recitation added (the reference has none)"
```

## Where this differs from the channel defaults (and why)
- **No Liam, no Hinglish, no burned word captions:** a JoS remake of a music-only reel; there are no spoken words.
- **No baked audio:** never bake another creator's audio. The post file is silent; the sound is added in Instagram.
- **Arabic on screen:** the channel's "no Hindi script" rule is for Tech पे Trek; JoS reels show the Arabic.

## Reference analysis (instagram.com/reel/DZcGIcVitG_)
- **Length and frame rate:** 10.033 s, vp9 1440x2560, 30 fps.
- **Structure:**
  - 0–4.50 s: one held shot of a man with his face covered, captioned "Yaa rab my dreams are really big / Will i even make it?";
  - 4.50–9.87 s: 35 hard cuts of mushaf pages with وَتَوَكَّلْ highlighted, 4–5 frames apart (ffmpeg scene score per frame).
- **Sound:** instrumental music only (ElevenLabs Scribe: "[instrumental music]"). librosa gives 80.7 BPM, beats at
  2.35 3.07 3.81 4.55 5.27 6.01 6.73 7.48 8.20 8.94 9.66 s, with onsets at 0.07 and 1.09 s.
- **DO NOT COPY:** the person, the mushaf pages, the caption layout, the creator's handle.

## Block brief (motion-studio)
- **FILM:** a 10.03 s question-and-answer: worry (4.5 s), then tawakkul's fruits (5.5 s).
- **BRAND:**
  - HERO = the promise of 65:3;
  - APP = none;
  - RESULT = the viewer hands the worry to Allah;
  - SET = a paper world (opener), the real world in light (answer).
- **FACTS:** docs/factcheck.md.
- **FORMAT + RENDERER:** Remotion 4 at 1080x1920, 60 fps. The opener is a canvas drawn per frame (src/stick); the answer is React layers over photos.
- **TIMELINE:** scripts/data.py → src/config/tawakkul.json + SCENE_TIMINGS.json, from the measured cuts and beats.
- **BEATS:**
  - 0.00 student;
  - 1.09 graduate;
  - 2.35 mother;
  - 3.07 grandfather;
  - 3.81 pull-out to all four;
  - 3.86 the question;
  - 4.50 the cut to the answer;
  - 4.50 / 5.97 / 7.53 / 8.90 the theme word changes.
- **LOOP:** none forced. The film ends mid-motion on the last photo, as the reference does.
- **CAMERA:**
  - opener: one continuous pan that lands on each person at the beat, then pulls out;
  - answer: each photo arrives 1.10x and settles towards 1.04x with an alternating 14 px drift.
- **LOOK:**
  - opener: paper #f4ebdb, ink #221c22;
  - answer: emerald #0B2925, gold #D5B77D, ivory #F4EBDD.
  - Type: Cormorant Garamond for English, Amiri Quran for the verse.
- **SOUND:** the reference's own music (Instagram).
- **CHECKS:**
  - reel_qa.py;
  - look.py --expect 10.03 --expect-audio;
  - measure.py strobe;
  - scene score of our cuts against the reference's (35/35);
  - stills by eye.
