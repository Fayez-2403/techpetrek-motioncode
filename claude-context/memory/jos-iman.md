---
name: jos-iman
description: "\"ایمان · IMAN\" 41.38 s JoS remake of reel De2f6IsTVXY (projects/jos-iman): same Urdu talk added in IG, real Pexels Makkah/Madinah/Uhud, Nastaliq + English subs, Tirmidhi 2516 verbatim"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-05T17:48:55.104Z
---

41.38 s Journals of Sunnah reel (2026-12-05) in projects/jos-iman, the "very next sunnah reel" after [[jos-tawakkul]].

- User ask: same voiceover and everything as instagram.com/reel/De2f6IsTVXY (@arhaan_seek), far better real stock of Makkah/Kaaba/Madinah/mountains fitting the words, Arabic-script + English subtitles.
- Audio = the reference reel's own Urdu talk: NEVER baked in. The post file is silent; the user adds it with "Use audio" from 0:00. The `_REVIEW_refaudio` mux is local only.
- The talk has no recitation. Quran 93:5 is only in the original's caption text, so it goes in our caption, not on screen.
- Hadith = Jami` at-Tirmidhi 2516. sunnah.com gives 403 to automated reads, so the text comes from fawazahmed0/hadith-api. On screen: "ṣaḥīḥ (al-Albānī)", with the grader named. Each half is verbatim in the speaker's order (harm, then benefit).
- Build: Remotion, because Pillow here has no raqm and Chrome shapes the Nastaliq/Arabic. ﷺ in Noto Nastaliq draws as a tall ornament, so set it in Amiri at 0.8 em.
- Scribe (urd) returns Devanagari, so the Urdu script was hand-written to the original's burned-in captions. scripts/check_sync.py has faster-whisper (which does output Urdu script) check that the cuts land on words. PyAV is too new for faster-whisper's decoder: pass a numpy array.
- Pexels search and video pages return 403. IDs come from WebSearch on pexels.com; downloads use pexels.com/download/video/<id>/.
- Status: preview v1 done; the 1080 render awaits the user's OK.

**Why:** the user wants each JoS remake to keep the original voice exactly and improve the picture with real, fitting footage.
**How to apply:** for a JoS "same audio" remake, match the reel's length to the audio, cut on word starts, show the quoted source verbatim with its grader, and keep the reel silent for IG.
