---
name: did-you-know-01
description: "DID YOU KNOW #01 reel (projects/did-you-know-01): Bro & Bhai Hinglish, 4 tech facts (0.1+0.2, password hash, Hindi AI tokens 52 vs 15, Y2038) each with the logic animated, a live receipt from our run and a SOURCE strip of the real page"
metadata:
  type: project
---

**The brief (2026-11-22).** After liking the binary-search v2 cut, the user asked for a "similar video" on a **"Did you know"** theme: technical facts with their foundations, bold and new-gen, with real elements, screenshots and resources, and a viral hook.

**Build:** same world, hosts, bubble and voices as [[dsa-binary-search]] (Liam = Bro, Amogh M = Bhai, both at 1.2).
- **Receipts (real):**
  - `scripts/receipts.py` runs every demo once and saves `docs/receipts.json`, shown verbatim on screen.
  - `scripts/grab_sources.mjs` captures Playwright screenshots of the 4 source pages, scrolled to the proof line (box in `src/config/sources.json`).
  - The `Receipt` component crops each page and highlights that line.
- **Token counts:** measured with tiktoken 0.14 (installed with pip --user): Hindi line 52 on cl100k (GPT-4) and 15 on o200k (GPT-4o); English 10.
- **Script:** 5 facts would have been 89 s of speech, so Gmail-dots was cut and it became 4 facts, about 73 s.
  - Liam's "twenty thirty eight" was heard as "solace", so it is now "two thousand thirty eight".
  - The voice cutter has a per-line `trim` in voScript, used to cut a stray syllable after the hook line.

**Status:** the preview was done (73.4 s), then REJECTED by the user as "bogus" (2026-11-23); see [[bro-bhai-concept-format]]. The post kit is `post/caption.txt` and `post/dm_dyk.txt` (commands tested + 4 source links). Full render only on the user's OK.

Related: [[bro-bhai-series]], [[reel-pipeline]]
