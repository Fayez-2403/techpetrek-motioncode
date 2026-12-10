# Brief: To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah)

Created 2026-12-06 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.
- **Where this differs from the contract:** the channel rules win.
  - This is a Journals of Sunnah reel, not Tech पे Trek.
  - There is no VO. The audio is the reference reel's own recitation, added in Instagram.

## NEW REEL BRIEF
```yaml
project_title: "To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah)"
subject_and_angle: "Remake of instagram.com/reel/C6Je6YtvE2Z with our own space backgrounds: the questions of 23:84–89 asked over the created heavens"
primary_source_urls:
  - "https://www.instagram.com/reel/C6Je6YtvE2Z/"                       # audio + timing only
  - "https://api.alquran.cloud/v1/ayah/23:84/editions/quran-uthmani,en.sahih"   # and 85, 86, 87, 89
  - "https://qul.tarteel.ai/resources/tafsir/35"                         # Tafsir Ibn Kathir (English), via spa5k/tafsir_api
secondary_reference_urls:
  - "https://svs.gsfc.nasa.gov/4851"
  - "https://images.nasa.gov/details/as08-14-2383"
  - "https://images.nasa.gov/details/PIA17474"
  - "https://esawebb.org/images/weic2216b/"
  - "https://esahubble.org/images/heic0506a/"
  - "https://esawebb.org/images/weic2209a/"
mode: SOURCE_COMPILATION   # real NASA / ESA images as the stars, with a built 3D hero opener
idea: "the poster is the payoff + one world (space), a loop that returns to its first frame"
runtime_seconds: 25.40     # = the reference audio, 762 frames at 30 fps
runtime_max_seconds: 25.40
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Arabic (Uthmani) + English (Saheeh International) + English tafsir (Ibn Kathir)"
voiceover: "NONE (the reference recitation, added in Instagram; nothing artificial)"
soundtrack: "NONE baked (post file is silent; 'Use audio' from 0:00)"
hook: "0–4.3 s: the night side of a real-map Earth from orbit; the sun rises over the limb in a flare as «سَيَقُولُونَ لِلَّهِ» is recited"
core_reveal: "Everything asked about in 23:84–87 belongs to Allah: the earth, the seven heavens, all of creation"
scene_count: 8
featured_source_videos: []
visual_style: "Real space: NASA map Earth in 3D, then published NASA/ESA photographs, deep black, gold accent"
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "web/public/logo/journals-of-sunnah.svg"
preferred_cta: "SAVE / SHARE (no comment keyword)"
post_caption: true
cover_image: true
budget: "FREE (no paid generation)"
licensing_requirements: "NASA public domain; ESA/Webb + ESA/Hubble CC BY 4.0 credited in the caption; OFL fonts; audio not baked"
critical_constraints:
  - "Arabic, English and tafsir verbatim from the saved sources (data.py asserts it)"
  - "Never depict Allah, the Prophet ﷺ, angels, the Throne or any person"
  - "No artificial recitation, no added voice or music"
  - "The JoS logo + @journals_of_sunnah on screen"
  - "Ask before the 1080 render"
```

## Logline
The recitation asks who owns the earth and the seven heavens. The camera rises from the Earth's night side into sunrise, then
moves out through the Moon's horizon, Saturn, a nebula, a galaxy and the deepest field ever photographed, and back to the Earth.

## Block brief (motion-studio)
- **FILM:** a 25.40 s reel. Five verses, each held while it is recited. Its words light as they are heard, with the English
  underneath and one tafsir line.
- **BRAND:**
  - HERO: the Earth (3D, real maps).
  - APP: none.
  - RESULT: the verses, read in full.
  - SET: real space.
  - The logo disc and @journals_of_sunnah are centred at the top.
- **FACTS:** docs/factcheck.md (verses, order, tafsir, credits).
- **FORMAT + RENDERER:** 1080×1920 at 60 fps. One Three.js page (web/), captured frame by frame with Puppeteer + Chrome
  (SwiftShader). The DOM text sits over the WebGL canvas.
- **TIMELINE:** scripts/data.py → web/public/timeline.json (Scribe word times, verse blocks, scenes, cuts).
- **BEATS:** docs/shotlist.md.
- **LOOP:** the last frame arrives at the exact frame-0 pose, so the reel loops.
- **CAMERA:**
  - S1 and S8: an orbit in the sun–planet plane.
  - S2: a free look that ends matched to the Earthrise photo's Earth.
  - The photos get slow push-ins, one tilt and small rotations.
- **LOOK:** deep black, real colour photos untouched by tone mapping, ACES on the 3D, gold #D5B77D for the current word.
- **SOUND:** the reference only. Every cut is on a recited word's onset.
- **CHECKS:** reel_qa.py, look.py G0/G2/G3, measure.py strobe, verify_assets.py, the 360 px phone test.

## Assumptions made
- "Same niche" means the reference's space look. Every background is replaced with our own: a built 3D Earth and real
  published images.
- "Real graphics" means real map data and real photos, not generated art.
- The tafsir is Ibn Kathir in English, because that is the standard English tafsir on quran.com.
- One short excerpt per verse, so it can be read in the time.
