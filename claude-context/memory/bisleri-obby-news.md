---
name: bisleri-obby-news
description: "Bisleri x obby breaking-news reel (projects/bisleri-obby-news, 23 Nov 2026): user's brief + VO; FSSAI prosecution sanction over ONE Goa sample; Bisleri's numbers attributed to Bisleri; original code-built 3D obby run under a gaming-news broadcast layer; Liam 63 s"
metadata:
  type: project
---

**The brief (2026-11-23).** The user pasted a full brief and VO: "paani ke pyaase developers", Bisleri's water sample unsafe per FSSAI, a Roblox-style obstacle run in the background, a gaming-news broadcast in the foreground.

**Facts check (`docs/factcheck.md`):**
- **FSSAI, 22 Nov:** prosecution sanction; first test bromate non-compliant, then the referral lab found PAHs → unsafe. "Not a conviction"; no recall; not said to apply beyond the sample (South Matters).
- **Bisleri's statement, 23 Nov:** a Sept 2025 Goa batch; 6 samples, 5 pass; the 6th had bromate 12 vs a 10 limit; the referral lab found bromate within the limit; an independent lab found it within the limit; "remains safe for consumption" (Onmanorama, FPJ, e4m).
- **Reuters:** NOT found, so not cited. Business Standard blocks capture (cited only).

**Build:**
- **Picture:** `src/news/Obby.tsx` is an original blocky obby in @remotion/three (an avatar hopping at 2.3 hops/s; falls on qaFail and unsafe2; a PAHs boss block). `src/news/Overlay.tsx` holds the LIVE bar + ticker, the real receipts, the CI test suite, the bromate meter, the boss HP bar, the stamps, the reply quote, the fairness chips, the bottle CI/CD and the poll.
- **Voice:** Liam, single voice via vo_duo.
- **Mix:** `mix_news.py`, a 150 BPM chiptune with a tanh soft-limiter to reach −14 LUFS.

**Pronunciation fixes:**
- "Bisleri pe" was heard as "distillery", so it is written बिसलेरी.
- The brand line is "टेकपे Trek: complex tech, simple, और interesting!".
- "ek Goa sample hai. Case" made Liam stutter, so it is rephrased "maamla … ka hai".

**CTA:** a poll question (no keyword), so no DM.

**Preview v1 (2026-11-23):** `out/bisleri-obby-news_v1_preview_540x960_60fps.mp4`, 63.18 s. Full 1080 render awaits the user's OK. QA:
- −14.4 LUFS, true peak −1.8 dBFS, 0 silences, 0 strobe frames.
- look.py G0/G2/G3 pass.
- Final-mix STT is word-perfect.

**Mix lessons (also in docs/review_log.md):**
- Music stops need a riser, never digital silence.
- Keep SFX off key words: "PAHs" was heard as "VAH", and the brand as "Techpit TRAC". Dip the music to ×0.15 under "Tech pe Trek".
- Square-wave chiptune needs a 15 kHz low-pass and TP −2.5, or AAC peaks at −0.5.
- The caption pop must stay below the word gap (34 px, 1.07×), or the spaces vanish.

Related: [[source-embeds-not-mascot]], [[reel-pipeline]]
