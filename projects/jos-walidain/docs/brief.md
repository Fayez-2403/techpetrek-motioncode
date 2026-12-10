# Brief: Qadar: honour your mother and father (Journals of Sunnah)

Created 2026-12-06 from the motion-studio reel template. Contract: `docs/TECHPETREK_MASTER_REEL_STUDIO.md`, with the
Journals of Sunnah rules (cite the source, never depict the Prophet ﷺ, Sahaba, Allah, angels or Shaytan, no artificial
recitation, source on screen, JoS logo + handle on screen).

## NEW REEL BRIEF
```yaml
project_title: "Qadar: honour your mother and father (Journals of Sunnah)"
subject_and_angle: "Remake of instagram.com/reel/DJiko5ESwHC (@farhad_sonmarg, 'Kadar Kro Maa Baap'): the same voice and song, new story scenes praising the father and the mother"
primary_source_urls:
  - https://www.instagram.com/reel/DJiko5ESwHC/
  - https://sunnah.com/bukhari:5971
secondary_reference_urls:
  - https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/5971.json
  - https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-muslim/6500.json
mode: MASCOT_FILM      # a short stick-figure story (stick-figure skill rig), cut on the reference's own words and beats
idea: "what Abba carried and what Ammi gave, then the son giving it back; the hadith answers who comes first"
runtime_seconds: 11.467 # the reference's 344 frames at 30 fps, so Instagram's 'Use audio' lines up from 0:00
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Urdu (Nastaliq) + English subtitles; the hadith in its Arabic + English"
voiceover: "NONE GENERATED: the reference reel's own voice and music, added in Instagram (never baked in)"
hook: "frame 0: Abba already mid-stride under a timber beam, the first words landing"
core_reveal: "Your mother. Your mother. Your mother. Then your father. (Bukhari 5971)"
scene_count: 5
visual_style: "the JoS paper-and-ink stick world (as Wa Tawakkal): morning, courtyard, night, rain, sunrise; the son in the same navy from boy to man"
logo_file: "public/logo/journals-of-sunnah_512.png"
preferred_cta: "save + share (no comment keyword, so no DM file)"
budget: "FREE (code-drawn, OFL fonts, MIT rig)"
critical_constraints:
  - "user: the voiceover and song stay the same (added in Instagram)"
  - "user: praise the walidain, mother and father, with proper themes; the scenes all different; built with the story (stick-figure) skill"
  - "user: highlight the hadith as caption and as a text overlay"
  - "the spoken saying is subtitled as the speaker's words, never shown as a hadith"
  - "hadith verbatim with its reference; no depiction of the Prophet ﷺ or Sahaba; no recitation added"
```

## Reference analysis (instagram.com/reel/DJiko5ESwHC)
- 11.47 s, vp9 1080x1920, 30 fps. Two shots, with the cut at 6.433 s:
  - an old woman walking the Kashmir hills with a bundle;
  - a man carrying beams on his head.
- **Sound:** speech plus music. librosa gives 112.3 BPM, beats at 0.26 0.79 1.32 1.88 2.48 3.00 3.46 3.97 4.44 4.97 5.46 5.94
  6.48 7.01 7.55 8.08 8.61 9.15 s, and an onset at 9.36 s ("waah").
- **DO NOT COPY:** the people, the footage, the creator's handle.

## Block brief (motion-studio)
- **FILM:** 11.47 s, five scenes, father → mother → both.
- **TIMELINE:** scripts/data.py → src/config/walidain.json + SCENE_TIMINGS.json, built from the Scribe words, the beats and the reference cut.
- **CAMERA:** a slow push or pull per scene, zoomed from the ground line so heads stay clear of the subtitles.
- **LOOK:** paper #f4ebdb, ink #221c22, emerald card #0B2925, gold #D5B77D. Type: Noto Nastaliq Urdu, Amiri Bold, Cormorant Garamond.
- **CHECKS:**
  - reel_qa.py;
  - look.py --expect 11.47 --expect-audio (cut events from data.py);
  - measure.py strobe;
  - ffmpeg scene score on the cuts;
  - stills by eye.
