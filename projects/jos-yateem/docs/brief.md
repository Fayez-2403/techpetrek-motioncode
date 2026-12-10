# Brief: Late: an orphan's form (Journals of Sunnah)

Created 2026-12-08 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

## NEW REEL BRIEF
```yaml
project_title: "Late: an orphan's form (Journals of Sunnah)"
subject_and_angle: "A yateem (orphan) boy fills in a school form and writes 'Late' before his father's and his mother's
  names. What he carries shows as cracks on his small back. His Dadi's hand turns them to gold, and jasmine grows along
  them. The reel ends on Sahih al-Bukhari 5304: the one who looks after an orphan."
primary_source_urls:
  - "https://www.instagram.com/reel/DgGMB-_NZRO/  (reference: its audio = the recitation of the end of al-Baqarah 2:286, added by the user in Instagram)"
  - "api.alquran.cloud ayah 2:286 (quran-uthmani + en.sahih)"
  - "fawazahmed0/hadith-api ara-bukhari / eng-bukhari 5304"
secondary_reference_urls: []
mode: MASCOT_FILM     # a character micro-movie (one boy, one Dadi), cut on the recitation
idea: "a story performed on the reference's own cut frames (JoS remake pattern: jos-walidain, jos-watawakkal)"
runtime_seconds: 20.317   # exactly the reference audio (609 frames at 30 fps -> 1219 at 60 fps)
runtime_max_seconds: 20.317
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "English story text + Qur'an Arabic (Uthmani) with Sahih International"
voiceover: "NONE: the reel's sound is the reference's recitation, added by the user with 'Use audio' from 0:00; never baked into the post file"
soundtrack: "NONE in the post file (silent AAC track). A local _REVIEW_refaudio copy is for checking sync only."
hook: "Frame 0: a school admission form, 'Father's name:' with a child's pencil over it. By 2.4 s it reads 'Late'."
core_reveal: "An orphan carries more than any child should, and the one who looks after him is beside the Prophet ﷺ in Paradise (Bukhari 5304)."
scene_count: 5     # on the reference's 5 cuts (3.933, 7.633, 11.767, 14.633, 18.267 s)
featured_source_videos: []
visual_style: "Warm hand-inked illustration on canvas (ink outlines, lamp light, paper grain), Journals of Sunnah palette: emerald, gold, ivory, charcoal. FACELESS: no eyes, nose, lips or mouth on anyone (user, 8 Dec 2026). The camera stays behind the boy and on hands."
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/logo/journals-of-sunnah_512.png"
preferred_cta: "SHARE / SAVE (no comment keyword)"
post_caption: true
cover_image: true
budget: "FREE-FIRST"
licensing_requirements: "Picture all ours (code-drawn). The recitation belongs to the reference reel and stays out of our file. Fonts OFL."
critical_constraints:
  - "No faces: no eyes, nose, lips or mouth (the user's request, out of concern about depicting faces)"
  - "Never depict the Prophet ﷺ, the Companions, angels or Allah. The two-finger gesture of the hadith is NOT drawn as anyone's hand"
  - "Qur'an and hadith verbatim from the sources, with their references; no artificial recitation"
  - "Brand = Journals of Sunnah (@journals_of_sunnah), never a folder name"
  - "The reference audio is never baked in; the reel's length equals the audio, so 'Use audio' from 0:00 lines up"
```

## Logline
A yateem boy writes "Late" before his father's and his mother's names. What he carries shows on his back as cracks,
until his Dadi's hand turns them to gold.

## Block brief (motion-studio)
- **FILM:** a 20.3 s Journals of Sunnah story reel, cut on the reference reel's own 5 cuts and its recitation's words.
- **BRAND:**
  - HERO: the boy (6-7 years old, school sweater, faceless, seen from behind);
  - APP: the admission form;
  - RESULT: gold cracks and jasmine;
  - SET: the school office, then home at night, then the school gate in the morning.
- **FACTS:** docs/factcheck.md:
  - Q1, the recited words of 2:286, verbatim;
  - H1, Bukhari 5304, verbatim;
  - the form, the names and the people are fictional.
- **FORMAT + RENDERER:** 1080x1920, 60 fps. Remotion, one canvas scene layer plus DOM text (Chrome shapes the Arabic
  Uthmani in Amiri Quran).
- **TIMELINE:** the recitation's Scribe word times (projects/_dl_DgGMB-_NZRO/scribe.json) and the reference's cut
  frames, held in src/config/yateem.json.
- **BEATS:**

| # | Frames (60 fps) | Recitation | Picture | Buys: the viewer… |
|---|---|---|---|---|
| 1 | 0-235 | رَبَّنَا وَلَا تُحَمِّلْنَا | top-down: the admission form, a small hand writes "Late" before "Father's name", then the name | …reads "Late" and understands before a word is translated |
| 2 | 236-457 | مَا لَا طَاقَةَ لَنَا بِهِۦ | the pencil writes "Late" again for the mother and stops. A drop lands on the paper. Pull back: the boy alone at the office desk, from behind; red cracks spread across his back on «طَاقَةَ» | …feels the weight ("too much to bear"), shown as the verse says it |
| 3 | 458-705 | وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ | night: the boy on a prayer mat by the window, small hands raised, the cracks pulsing red. On «وَٱرْحَمْنَآ» the door opens and lamplight spills in: Dadi | …sees the dua, and mercy arriving on the word "have mercy" |
| 4 | 706-877 | أَنتَ مَوْلَىٰنَا | macro: Dadi's old hand settles on his back; the cracks turn gold out from her palm, and jasmine opens along them on «مَوْلَىٰنَا» | …sees the burden shared: the heart of the reel |
| 5 | 878-1095 | فَٱنصُرْنَا عَلَى ٱلْقَوْمِ | morning: Dadi signs "Guardian" on the form, then they walk to the school gate hand in hand (from behind), his back lit with gold and jasmine | …sees the form completed by love |
| 6 | 1096-1218 | ٱلْكَٰفِرِينَ | they walk on, small beside tall; the hadith card holds | …takes away the hadith |

- **LOOP:** no loop; it ends on a resolved walk.
- **CAMERA:** slow pushes, one pull-back reveal (beat 2) and one macro (beat 4). Each cut lands on the reference's cut frame,
  mid-move.
- **LOOK:**
  - warm ink illustration: ink lines #2a211c, paper #f4ebdb;
  - lamp light amber; night blue-emerald;
  - the burden red #b8322a turns gold #e9c46a / #D5B77D;
  - jasmine white;
  - grain 0.08.
- **SOUND:** none in the file. The user adds the reference's audio in Instagram.
- **CHECKS:**
  - look.py G0/G2/G3 with an events file;
  - measure strobe;
  - verify_assets;
  - Arabic shaping by eye;
  - every cut frame equal to the reference's ×2;
  - a phone-size (360 px) check of every text.

## Text on screen (no clutter)
- **Bottom band, y 1390-1600:** the recited words in Arabic (Amiri Quran), landing word by word on their Scribe times,
  with Sahih International under them. Al-Baqarah 2:286.
- **Top band, y 300-460:** two short story lines (English).
  - Beat 2: "Every yateem carries more than a child should."
  - Beat 4: "Then someone chose to carry it with him."
  - From beat 5: the hadith card (Arabic + English + "Sahih al-Bukhari 5304").
- **In-world:** the form (printed fields, the boy's pencil in Kalam).

## Assumptions made
- "Same insta song audio" is this reel's recitation (Scribe ara 1.0: the end of 2:286). The hashtags name al-Minshawi;
  that is not verified, so no reciter is named on screen.
- The user's "parent-child relation" for an orphan is the guardian who becomes the parent: his Dadi (grandmother), in
  the reference's role of the mother whose warmth heals.
- Story lines are English (Journals of Sunnah), and "yateem" is kept as the user wrote it.
- The names on the form are fictional (Ayaan / Imran / Nazia Shaikh). They are deliberately not the names of any known
  person, and never Abdullah or Aminah (the Prophet's ﷺ parents), so no one reads the boy as the Prophet ﷺ.
