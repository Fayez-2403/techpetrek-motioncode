# Brief: 24 Sunnahs, One Day (Journals of Sunnah)

Created 2026-12-03 (folder slug fod-30-sunnahs, made before the count changed from 30 to 24; see Assumptions).

## NEW REEL BRIEF
```yaml
project_title: "24 Sunnahs, One Day"
subject_and_angle: "Sunnahs of the Prophet (ﷺ) for every part of one day, each with its sunnah.com source on screen"
primary_source_urls: ["https://sunnah.com (24 pages, saved in docs/sources/, listed in docs/factcheck.md)"]
secondary_reference_urls: ["https://www.instagram.com/reels/DfzNBmdATje/ (@jaans.journey, '30 habits from the prophet'): format study only"]
mode: EXPLAINER
idea: "the list is the post + the poster is the payoff (the finished day dial)"
runtime_seconds: 88.4
runtime_max_seconds: 100
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "English"
voiceover: "(the brand is Journals of Sunnah; the voice was to be cloned from the frames-of-deen folder) The narrator: an ElevenLabs instant clone of the earlier reel's Kokoro bm_george voice (pending the user's ElevenLabs voice verification); the preview uses ElevenLabs 'George' as scratch"
soundtrack: "ORIGINAL a cappella nasheed (ElevenLabs Music): sung salawat 'Sallallahu ala Muhammad', voices only, no instruments or percussion"
hook: "frame 0: '24 / sunnahs, one day' inside the dial, while the salawat is sung"
core_reveal: "a sunnah for every part of the day; start with one tonight"
scene_count: "hook + 24 sunnahs + salawat + close"
visual_style: "Journals of Sunnah reel: midnight #050815, cream #fff6e4, gold #ebc990; Cormorant Garamond + DM Sans; Amiri for Arabic"
logo_file: "web/public/brand/journals-of-sunnah.svg (from the Journals of Sunnah kit), with the name and @journals_of_sunnah on the end frame"
preferred_cta: "Pick one, and start tonight (comment which one)"
post_caption: true
cover_image: true
budget: "FREE-FIRST"
critical_constraints:
  - "every hadith quoted verbatim from its sunnah.com page, reference and grade on screen"
  - "no depiction of the Prophet (ﷺ), the Sahaba or any person: objects only"
  - "no Qur'an recitation, real or synthetic"
  - "do not copy the reference reel's icons, copy or sources"
```

## Logline
One day, from waking to sleeping, lived the way he lived it: 24 small sunnahs collect into one dial of light.

## Block brief (motion-studio)
- **FILM:** a 24-place day dial. Each sunnah is one lit object in the centre that performs its action (the ewer pours, the clock hand reaches the hour, the angry flame cools to a candle), then flies into its place on the ring. A sun walks the outer track, and the sky moves from before Fajr to night. The finished ring is the poster.
- **BRAND:** Journals of Sunnah (@journals_of_sunnah). HERO = the dial; APP = none; RESULT = 24 lit places; SET = the sky of one day.
- **FACTS:** docs/factcheck.md (24 rows, verbatim quotes, script-checked against the saved pages).
- **FORMAT + RENDERER:** 1080x1920 at 60 fps; one 2D canvas (web/src/main.js + icons.js), seek(t)-pure, captured with Puppeteer.
- **TIMELINE:** web/public/timeline.json from scripts/audio/fit_timeline.py (the narrator's word times); the picture and the mix both read it.
- **BEATS:** sung opening 0-3.4 s; hook 3.4; "one day" 8.3; 24 slots 11.0-77.0; salawat 77.0; close 82.3; brand 86.0.
- **CAMERA:** locked; motion comes from the objects (land from 1.28x, decelerating; exit accelerating into their place).
- **LOOK:** dark-to-dusk skies, gold objects with light, verbatim quote in italic and reference in gold under the dial.
- **SOUND:** the nasheed full on the sung lines, very low under the narration (duck plus a 1-4 kHz carve), soft foley that is not music.
- **CHECKS:** Scribe per line + full mix, reel_qa.py, look.py, measure.py strobe.

## Assumptions made
- **24, not 30:** sunnah.com returned 403 for ten planned pages, so only items whose page text was read and saved are used. 24 also pairs with "24 hours".
- **Day order:** the order of the habits through the day is ours (said on the end frame).
- **The voice:** the user asked to clone the voice of the earlier Frames of Deen reel. That voice is Kokoro-82M bm_george. Installing kokoro-onnx was blocked, so an ElevenLabs instant clone was made from that reel's voiceover. ElevenLabs asks for a captcha voice verification before using the clone, and only the user can do it.
