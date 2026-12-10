---
name: jos-mominun
description: "To whom belongs the earth? 23:84–89" 25.40 s JoS remake of reel C6Je6YtvE2Z (projects/jos-mominun): own space backgrounds, built NASA-map 3D Earth opener, real NASA/ESA photos, recitation added in IG
metadata:
  type: project
---

25.40 s Journals of Sunnah reel (2026-12-06) in projects/jos-mominun, the JoS reel after [[jos-walidain]].

- **User ask:** for instagram.com/reel/C6Je6YtvE2Z (@hevalo_official, "surah Al-mu'minun verse 84"):
  - all backgrounds our own, in the same (space) niche;
  - the verses, the tafsir and the English captions all laid over the video;
  - the reel's own audio;
  - "for the first some seconds" something "very high-end realistic … real graphics … transition".
- **Finding:** the recitation order is 23:89 first, then 84, 85, 86, 87 (23:88 is not recited). Scribe's 31 words were matched to the Uthmani text.
- **Build:** a Three.js page (web/), captured by Puppeteer + Chrome SwiftShader at ~1–2 s/frame.
  - 3D Earth from NASA Blue Marble / Black Marble / clouds + SVS Deep Star Maps (own EXR reader).
  - The sunrise flare swings to the whole Earth, then a match dissolve into Apollo 8's Earthrise.
  - Photos: Saturn PIA17474, Webb Pillars weic2216b, Hubble M51 heic0506a, Webb Deep Field weic2209a.
  - A zoom back to the Earth loops to frame 0.
- **Text:** Saheeh International + Tafsir Ibn Kathir (QUL id 35) excerpts, asserted verbatim in scripts/data.py.
  "Lord of the Great Throne" plays over M51; the Throne is never depicted.
- **Status:** the user asked "render 1080 sharp", and it is done (v2, 2026-12-06). The upload copy is out/jos-mominun_v2_reel_1080x1920_60fps_ig.mp4
  (CRF 16, capped at 28 Mb/s, 74 MB); the master is CRF 14. v2 adds 8° of eased Earth spin over 4.2–10.4 s (v1 looked static).
  QA: G0/G2/G3 pass, strobe 0, verify_assets 29/29; the picture loop seam matches.
- **User Q:** "is it full reel, 25 secs only?" Yes: 25.40 s is the reference audio's full length. It could be longer only with a longer original recitation, never a generated one.

**Why:** the user wanted "real graphics" for the opener: real map data and real photos beat generated or stock space clips.
**How to apply:** for space or creation themes on JoS, build from NASA/ESA sources (credit the CC BY ones in the caption), and match the 3D to a real photo for the handoff.
