# Factcheck: Iman (Journals of Sunnah)

Checked 2026-12-05. Each claim on screen, where it comes from, and what we could and could not read.

## 1. The audio (not ours, not in the post file)
- **Source:** instagram.com/reel/De2f6IsTVXY, uploader 𝐀𝐫𝐡𝐚𝐧 (@arhaan_seek), uploaded 2026-10-23, 41.38 s.
  Downloaded for timing only (projects/_dl_De2f6IsTVXY/ref.mp4, ref.info.json).
- **Speaker:** not named in the post, so not named by us.
- **What it is:** a spoken Urdu talk. **No Quran recitation** in it, and none is added.
- **In the post:** the reel is uploaded silent and the original sound is added with Instagram's "Use audio".
  The `_REVIEW_refaudio` file is a local review copy only.

## 2. The words on screen
- **Word times:** ElevenLabs Scribe (scribe_v1, language urd) gave 116 words with times (audio/ref/scribe_urd.json).
  Scribe wrote them in Devanagari, so the Urdu script was written by hand, word for word, and checked against the
  original reel's own burned-in captions (projects/_dl_De2f6IsTVXY/caps/). scripts/data.py asserts the token count per line.
- **ﷺ:** after "حضور" the honorific is written (it is not a spoken word; standard in Urdu writing).
- **English:** our translation of what the speaker says, line by line (docs/voiceover.md). It translates the speaker,
  not the hadith: he says "تمام انسان" (all mankind); the hadith says الأُمَّة (the whole community).

## 3. The hadith (on screen from 25.04 s to the end)
- **Reference:** Jāmiʿ at-Tirmidhī 2516 (Book 37, hadith 102 in the English numbering), narrated by Ibn ʿAbbās:
  "O boy, I will teach you some words…".
- **Text source:** sunnah.com/tirmidhi:2516 refused automated reads (HTTP 403 to curl and to the fetch tool), so the
  Arabic and the English were read from the open hadith-api dataset (fawazahmed0, editions ara-tirmidhi and eng-tirmidhi,
  hadith 2516), saved in projects/_dl_hadith_t2516/.
- **On screen, verbatim, in the order the speaker says them** (harm first, then benefit; in the hadith benefit comes first):
  - 25.04–33.30 s: وَلَوِ اجْتَمَعُوا عَلَى أَنْ يَضُرُّوكَ بِشَيْءٍ لَمْ يَضُرُّوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ عَلَيْكَ
  - 33.32–41.38 s: وَاعْلَمْ أَنَّ الأُمَّةَ لَوِ اجْتَمَعَتْ عَلَى أَنْ يَنْفَعُوكَ بِشَيْءٍ لَمْ يَنْفَعُوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ لَكَ
  Each half is the collection's exact text; nothing is joined, shortened or re-voweled.
- **The dataset's English for these lines:** "Know that if the entire creation were to gather together to do something to
  benefit you- you would never get any benefit except that Allah had written for you. And if they were to gather to do
  something to harm you- you would never be harmed except that Allah had written for you."
- **Grade:** at-Tirmidhī himself: حسن صحيح (hasan sahih). Al-Albānī: sahih. Ahmad Shākir: sahih. Bashār ʿAwwād:
  hasan sahih. Zubair ʿAlī Zaʾī: isnad hasan. On screen: "ṣaḥīḥ (al-Albānī)", with the grader named.

## 4. Quran 93:5
- Appears only in the original post's caption text ("وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ / And your Lord is going to give you,
  and you will be satisfied. [Quran 93:5]"). It is not in the audio and not on screen. We quote it in our caption as the
  original does.

## 5. The footage
- 12 Pexels clips (Pexels License). Places are not labelled on screen. Where the picture is named here it is from what
  is visible (the Kaaba, the Green Dome of Masjid an-Nabawi) or from the Pexels page title (Uhud). The night mosque in
  shot 9 is left unnamed: its page title names no place.
- No person is shown as a portrait; pilgrims appear as crowds at a distance. The kiswa shot is cropped above the people.
- Nothing depicts the Prophet ﷺ, the Sahaba, Allah, angels or Shaytan.
