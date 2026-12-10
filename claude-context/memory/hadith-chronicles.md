---
name: hadith-chronicles
description: "Journals of Sunnah client series \"The Hadith Chronicles\" (projects/hadith-chronicles-ep01 = Bukhari 2311, Ayat al-Kursi); strict authenticity rules; template docs/EPISODE_TEMPLATE.md; EP01 preview v3 done, full render awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-03T08:34:04.254Z
---

**Client and brand:** Journals of Sunnah (@journals_of_sunnah; colours emerald #0B2925, gold #D5B77D, ivory #F4EBDD, charcoal #101513; logo in web/public/brand/). The series is "The Hadith Chronicles · True stories. Timeless lessons."

**The user's rules for every episode:**
- Quote and cite the sahih hadith at every step: sunnah.com, and the Quran.com API for verses.
- Never play with the wording: "dont play around words".
- Never depict the Prophet ﷺ, the Sahaba, Allah, angels or Shaytan.
- No artificial Qur'an recitation.
- Label the reel a retelling, with the source on the final frames.
- Use a music-free original soundscape.
- Put the logo and handle on screen.

**EP01:** "The Visitor of Three Nights" (Bukhari 2311). 83.3 s, George voice in Hindustani, English subtitles. Built as Three.js sets, served by web/serve.py (Vite's rollup .node is blocked by Application Control).
- I caught my own wording error: "the same promise" on night 2, when night 1 had no promise. Fixed.
- **Voice v2, after the user's tallaffuz complaint (George said ja for za and pharmaya for farmaya):** Urdu-script narration with Amjid (native Urdu, added to the account's library, plus Naqi) on eleven_v3. Atempo 1.1, because v3 and v4 ignore speed. Word times come from forced alignment, because v3's timestamps collapse at line ends. Preview v4 is 83.9 s.
- **Status:** preview v3 done. The full 1080 render was blocked by the auto-mode classifier and needs the user's OK.

Related: [[journals-of-sunnah-tahajjud]] (the Tahajjud edit; its reference audio belongs to @dawah.salafiyyah.0, so it is not baked in).
