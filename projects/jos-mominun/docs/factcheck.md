# Factcheck: To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah)

Checked 2026-12-06. This file lists each thing on screen, where it comes from, and what we could and could not read.

## 1. The audio (not ours, not in the post file)
- **Source:** instagram.com/reel/C6Je6YtvE2Z, account hevalo_official (display name "Moonlight🌸"), uploaded 2024-04-24, 25.40 s
  (762 frames at 30 fps).
  - Post caption: "surah Al-mu'minun verse 84🎧🫀☄️🪐 @moon_clickx … #quranrecitation #universe …".
  - It was downloaded for timing only, to projects/_dl_C6Je6YtvE2Z/ (ref.mp4, ref.info.json, ref.wav, scribe.json).
- **What it is:** a recitation of Sūrat al-Muʾminūn over a soft pad.
  - The reciter is not named in the post, so we do not name them.
  - The audio credit goes to @hevalo_official; the post caption also tags @moon_clickx.
- **Nothing is added:** no recitation, no voice and no music of ours. The post file is silent.
- **In the post:** the original sound is added with Instagram's "Use audio" from 0:00. The `_REVIEW_refaudio` file is a local
  review copy only.

## 2. What is recited, and in which order
- ElevenLabs Scribe found 31 words (scribe.json). Each one was read against the Uthmani text of 23:84–89.
- **The order on the audio:** 23:89 first (the closing answer, "how are you deluded?"), then 23:84, 85, 86, 87.
  - 23:88 is not recited, so it is not shown.
  - Each verse is shown as recited, with its own number.
- `scripts/data.py` asserts that the token count equals Scribe's word count (31). Every recited word is on screen, in order.
  - Waqf marks (ۚ) stay attached to the word before them.

## 3. The Arabic and the English (verbatim)
- **Source:** api.alquran.cloud, editions `quran-uthmani` and `en.sahih` (Saheeh International), saved as
  projects/_dl_quran_23_84_89/alq_<n>.json.
  - The same text was cross-read from the fawazahmed0 quran-api dataset (fz_<n>.json).
  - `data.py` asserts each edition identifier.
- **On screen, as published:**

| Ayah | Arabic | Saheeh International |
|---|---|---|
| 23:89 | سَيَقُولُونَ لِلَّهِ ۚ قُلْ فَأَنَّىٰ تُسْحَرُونَ | They will say, "[All belongs] to Allah." Say, "Then how are you deluded?" |
| 23:84 | قُل لِّمَنِ ٱلْأَرْضُ وَمَن فِيهَآ إِن كُنتُمْ تَعْلَمُونَ | Say, [O Muhammad], "To whom belongs the earth and whoever is in it, if you should know?" |
| 23:85 | سَيَقُولُونَ لِلَّهِ ۚ قُلْ أَفَلَا تَذَكَّرُونَ | They will say, "To Allah." Say, "Then will you not remember?" |
| 23:86 | قُلْ مَن رَّبُّ ٱلسَّمَٰوَٰتِ ٱلسَّبْعِ وَرَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ | Say, "Who is Lord of the seven heavens and Lord of the Great Throne?" |
| 23:87 | سَيَقُولُونَ لِلَّهِ ۚ قُلْ أَفَلَا تَتَّقُونَ | They will say, "[They belong] to Allah." Say, "Then will you not fear Him?" |

- **How the English is split:** it is cut into pieces, and each piece lights with the Arabic word it translates.
  - `data.py` asserts that the pieces join back to exactly the Saheeh International string. Nothing is added or dropped.
  - The only display change is that straight quotes are shown as typographic quotes (“ ”).
- **The end-of-ayah marker:** ۝ with Arabic-Indic digits, e.g. ۝٨٤.

## 4. The tafsir lines (verbatim excerpts)
- **Source:** Tafsir Ibn Kathir (English), quran.com / QUL resource id 35 (`en-tafisr-ibn-kathir`), via the open spa5k/tafsir_api
  dataset, saved as projects/_dl_quran_23_84_89/ik_<n>.json.
  - The dataset holds the passage 23:84–89 as one text.
  - `data.py` asserts that every excerpt is a substring of it.
- **The excerpts on screen:**
  - **23:89:** …how can your minds accept the idea of worshipping others besides Him…
  - **23:84:** “Who is the Owner Who has created it and whatever is in it of animals, plants, fruits and all other kinds of creation?”
  - **23:85:** …that none should be worshipped except the Creator and Provider.
  - **23:86:** “Who is the Lord of the Great Throne, which is the highest of all created things?”
  - **23:87:** …will you not fear His punishment for worshipping others besides Him and associating others with Him?
- **Marks:** "…" marks where an excerpt starts or stops inside a sentence. Quotes mark a full sentence.
- **Label:** each excerpt is labelled "Tafsir Ibn Kathir".

## 5. What the pictures show, and what they never show
- **The rule:** nothing depicts Allah, the Prophet ﷺ, angels, the Throne or any person. The pictures are all created things:
  the Earth, the Moon's horizon, Saturn, a nebula, a galaxy and the deep field.
- **"and Lord of the Great Throne" (23:86, from 17.36 s; ٱلْعَرْشِ at 17.92 s):** the Throne is not drawn or hinted at.
  - The words play over Hubble's M51, a galaxy, which is part of the created heavens.
  - The tafsir on screen says the Throne is "the highest of all created things".
- **The 3D Earth (0–10.4 s and 23.0–25.4 s):** our own render in Three.js, from real NASA maps (§6).
  - The camera, sunrise, flare and cloud drift are ours, and they are illustrative.
  - The geography and the city lights come from NASA's maps.
- **The photos (10.24–23.0 s):** real NASA, ESA/Webb and ESA/Hubble images.
  - Each is shown as published: cropped, scaled, slightly rotated and pushed in.
  - Nothing is painted in or generated. No AI image, voice or music is used anywhere.

## 6. Imagery: sources, credits and licences
| What | Source | Credit | Licence |
|---|---|---|---|
| Earth day map: Blue Marble Next Generation, December, topography + bathymetry, 21600×10800 | assets.science.nasa.gov (Visible Earth, BMNG) | NASA Earth Observatory | NASA media: public domain |
| Earth at night: Black Marble 2016, 3 km | assets.science.nasa.gov (Visible Earth, image record 144898) | NASA Earth Observatory | public domain |
| Clouds: Blue Marble cloud_combined_2048 | assets.science.nasa.gov (Blue Marble content feature) | NASA Earth Observatory | public domain |
| Stars + Milky Way: Deep Star Maps 2020, 4k EXR | svs.gsfc.nasa.gov/4851 | NASA's Scientific Visualization Studio (Ernie Wright) | public domain |
| Earthrise, AS08-14-2383, 24 Dec 1968 | images.nasa.gov/details/as08-14-2383 | NASA, Apollo 8 | public domain |
| Saturn, PIA17474 "Jewel of the Solar System", 2013 | images.nasa.gov/details/PIA17474 | NASA/JPL-Caltech/SSI/Cornell | public domain |
| Pillars of Creation (NIRCam, full view), weic2216b | esawebb.org/images/weic2216b | NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI) | CC BY 4.0 |
| Whirlpool Galaxy M51, heic0506a | esahubble.org/images/heic0506a | NASA, ESA, S. Beckwith (STScI), and The Hubble Heritage Team (STScI/AURA) | CC BY 4.0 |
| Webb's First Deep Field, weic2209a | esawebb.org/images/weic2209a | NASA, ESA, CSA, and STScI | CC BY 4.0 |

- **Attribution:** CC BY 4.0 needs it, and it is given in the post caption (post/caption.txt) and in docs/credits.md.
- **No credit on screen:** the frame carries no on-screen credit line, so no HUD text sits over the verses. The caption carries
  every credit in full.
- **Downloaded but unused:** weic2205a (Cosmic Cliffs).

## 7. Fonts and logo
- **Amiri Quran** (Arabic) and **Cormorant** (English): both SIL OFL. The licence files are in web/public/fonts/.
- **Logo:** the Journals of Sunnah logo (the channel's own), with the handle @journals_of_sunnah centred at the top.

## 8. What we could not check
- **Who recites:** the post does not say, and we do not guess.
- **The moon_clickx tag:** we did not open the @moon_clickx account, so the tag's meaning (editor or audio source) is not known.
  We credit only what the post shows.
