# Fact check: Late: an orphan's form (Journals of Sunnah)

Checked 2026-12-08. This file lists each thing on screen, where it comes from, and what we could and could not verify.

## 1. The audio (not ours, not in the post file)
- **Source:** instagram.com/reel/DgGMB-_NZRO, channel `hamza_hammam6` (display name "Hamza Mostafa | حمزة همام"),
  uploaded 2026-11-23. Its length is 20.317 s (609 frames at 30 fps).
  - **Post caption:** «رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ🤍🎧 created with @higgsfield.ai #سورة_البقرة #المنشاوي».
  - **Download:** for timing only, to `projects/_dl_DgGMB-_NZRO/` (ref.mp4, ref.info.json, ref.wav, scribe.json, sheet.jpg).
- **What it is:** a recitation of the end of Al-Baqarah 2:286, from «رَبَّنَا وَلَا تُحَمِّلْنَا» to «ٱلْكَٰفِرِينَ».
  - **The words:** ElevenLabs Scribe (ara, probability 1.0) heard 19 words, the ayah's last 19 words in order:
    «ربنا ولا تحملنا ما لا طاقة لنا به واعف عنا واغفر لنا وارحمنا أنت مولانا فانصرنا على القوم الكافرين».
  - **Assertions:** `scripts/data.py` checks the pairing word by word.
  - **Music:** none was heard.
- **The reciter is not named.** The hashtag says #المنشاوي (al-Minshāwī), but we could not verify which recording this
  is, so no reciter's name appears on screen or in our caption.
- **No artificial recitation** is made or added.
- **The reference's picture** was made with Higgsfield AI (its own caption says so). It shows a mother with cracks of pain
  healed by her baby's hands. We use none of it: only its 5 cut frames (118, 229, 353, 439, 548 at 30 fps), for timing.
- **In the post:**
  - The reel is uploaded with a silent track. The user adds the original sound with Instagram's "Use audio", from 0:00.
  - The reel is the audio's exact length (1219 frames at 60 fps), so the words land where we timed them.
  - The `_REVIEW_refaudio` file is a local review copy only.

## 2. The Qur'an on screen (bottom band, word by word)
- **Reference:** Al-Baqarah 2:286. The source is api.alquran.cloud, editions `quran-uthmani` and `en.sahih`, saved in
  `projects/_dl_quran_2_286/alq_286.json`.
- **Arabic:** the ayah's last 19 words, cut out of the Uthmani text by index, never typed. The pause marks (ۖ ۚ) stay on
  the word before them, as in the mushaf. Each word lights on its Scribe time.
- **The three phrases, as the reciter breathes:**

  | # | Times (s) | Arabic | English (Sahih International) |
  |---|---|---|---|
  | 1 | 0.06–7.14 | رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ | "Our Lord, and burden us not with that which we have no ability to bear." |
  | 2 | 7.22–12.26 | وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ | "And pardon us; and forgive us; and have mercy upon us." |
  | 3 | 12.56–20.24 | أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ | "You are our protector, so give us victory over the disbelieving people." |

  `data.py` asserts that each English sentence is a substring of the en.sahih text.
- **Label:** "Al-Baqarah 2:286" under the English.

## 3. The hadith (the card from 14.88 s, and the caption)
- **Reference:** Ṣaḥīḥ al-Bukhārī 5304 (Book 68, hadith 53 in the USC-MSA numbering), narrated by Sahl ibn Saʿd.
- **Text source:** the open hadith-api dataset (fawazahmed0, editions ara-bukhari and eng-bukhari), saved in
  `projects/_dl_hadith_b5304/`.
- **Arabic on screen:** only the Prophet's ﷺ words, the text between the quotation marks, verbatim:
  «أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا». `data.py` takes it out of the narration by pattern and checks it letter by letter.
- **English on screen:** "“I and the one who looks after an orphan will be like this in Paradise.”" The words are the
  dataset's own. The comma before the narrator's frame becomes a full stop.
- **Attribution line:** "the Prophet ﷺ · Sahih al-Bukhari 5304".
- **The gesture:** the narration goes on to say he showed his middle and index fingers, held a little apart. That
  gesture is in the caption, in the dataset's words. It is **not drawn** on anyone's hand, so no drawn hand can be read
  as his.
- **Grade:** ṣaḥīḥ: it is in Ṣaḥīḥ al-Bukhārī.

## 4. The story (ours, fictional)
- **The people:** a boy, Ayaan Shaikh, about 7, and his grandmother, Rukhsana Bi (Dadi). They are invented ordinary people
  of today and no one in particular.
  - His parents' names on the form (Imran Shaikh, Nazia Shaikh) are invented too.
  - They are deliberately not Abdullah or Aminah, so no one reads the boy as the Prophet ﷺ, who was also an orphan.
- **The school** "Noor Public School" is invented. The form's wording ("Admission Form · Class 3", "to be filled in by
  the parent or guardian") is our own design, not a real school's form.
- **"Late"** before a dead parent's name is ordinary Indian form usage ("Late Imran Shaikh").
- **The story lines are ours,** not a translation of anything:
  - "Every yateem child has too much to bear." (the user's own idea: "any child who is yateem … he has too much to bear");
  - "Then someone chose to carry it with him."
- **The cracks, the gold and the jasmine** are a picture of the ayah's "burden" and of mercy. They are not a claim about
  anything.

## 5. What is never depicted
- **Faces:** no one has eyes, a nose, lips or a mouth (the user's request).
  - The boy is seen from behind and as hands.
  - Dadi is seen as a backlit silhouette, as hands and from behind.
- **Sacred figures:** nothing depicts the Prophet ﷺ, the Sahaba, Allah or angels.
- **Sources of the picture:** no photos, no footage and nothing made by AI. Every picture is drawn in code
  (`src/story/scenes.ts`).

## Disclaimers needed on screen
- None. The story is plainly an illustration. The caption says the story is fictional, and that the ayah and the
  hadith are verbatim with their references.
