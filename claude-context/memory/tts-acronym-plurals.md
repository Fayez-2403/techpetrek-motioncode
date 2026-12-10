---
name: tts-acronym-plurals
description: "Liam TTS spelling for acronym plurals — \"PDFs\" must be said pee-dee-effs; write पीडीएफ्स, never \"P D Fs\" (that reads P-D-F-S)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-29T05:09:35.473Z
---

**Rule:** for a plural acronym in Liam's TTS text, write the whole word phonetically in Devanagari. "PDFs" is written **पीडीएफ्स**, so Liam says "pee-dee-effs".
- Never write "P D Fs": Liam then says four letters, "P-D-F-S".
- Singular acronyms stay spelled with spaces ("P D F", "O C R", "M C P"). Those were fine.

**Why:** the user flagged this on the PaperPilot reel (2026-10-29). Scribe normalised the word back to "PDFs" and hid the mistake. Whisper's literal Devanagari transcript showed it: "पी .डी .एफ .एस" before the fix, "pdf's" after.

**How to apply:**
- Use the same pattern for any plural acronym: APIs → एपीआईज़, LLMs → एलएलएम्स, GPUs → जीपीयूज़.
- Check plurals with faster-whisper (motion-studio `scripts/captions.py`) on a clip cut around the word, not with Scribe alone.

Related: [[gh-series-voice]], [[reel-preferences]].
