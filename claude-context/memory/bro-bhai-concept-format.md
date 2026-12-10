---
name: bro-bhai-concept-format
description: "APPROVED reel format = DSA binary search v2 'Pehchaan' cut (problem → 20 s simple explain with one hero object → interviewer quiz with giveaway-word cards → 3 clues → comment CTA); the copy-paste prompt is docs/prompts/BRO_BHAI_CONCEPT_REEL.md. The 'Did you know' fact-list format was rejected as bogus."
metadata:
  type: feedback
---

**What the user approved (2026-11-22):** the [[dsa-binary-search]] v2 cut ("this one is goood"). It is one relatable story ("Arre yaar, kal interview hai") and one concept, explained simply with ONE hero object. Then comes the practical "pehchaan" part: Bhai plays the interviewer, and real question phrasings get their giveaway words highlighted. It ends with the 3 clues and a "comment KEYWORD for 10 questions" CTA.

**What the user rejected (2026-11-23):** [[did-you-know-01]] ("the did u know facts and script looks bogus"). It was 4 unrelated trivia facts (0.1+0.2, hashes, Hindi tokens, Y2038), all true and sourced, but:
- it had no story and no single concept;
- the facts are old programmer trivia, not new to the audience;
- Bro just read facts out.

**Why:** the user values a story + one concept + a useful skill (recognising the question) over a list of facts, even sourced ones.

**How to apply:**
- For any new concept reel, follow `docs/prompts/BRO_BHAI_CONCEPT_REEL.md` (the user asked for a copy-paste prompt to reuse).
- Don't pitch "did you know" fact lists again unless the user asks, and then build them around one story.

**Series context file (2026-11-23):** `docs/series/BRO_BHAI_EXPLAINER_SERIES.md` holds the episode log, the kit to copy (newest: projects/dsa-sliding-window), the build order with commands, the voice fixes, the gotchas and the next-topic ideas (DSA + system design). The user wants future episodes started from that file to save tokens; keep its §1 episode table updated after each episode.
