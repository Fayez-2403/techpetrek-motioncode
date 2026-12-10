---
name: dm-folder
description: "All comment-keyword DM replies live in DM/ at the repo root (KEYWORD__reel.txt, each message under 1000 chars, index in DM/README.md); save every new reel's DM there too"
metadata:
  type: feedback
---

The user asked (2026-11-23) for all DM content in one folder called DM.

**What's there:**
- `DM/` at the repo root holds one file per reel, named `KEYWORD__reel.txt`, with `=== DM n ===` headers between messages.
- `DM/README.md` is the index: keyword → reel → file → message lengths.

**Why:** the user sends these by hand when people comment, and wants them in one place.

**How to apply:**
- Every new reel with a "comment X" CTA gets its DM written into `DM/` as well as the project's `post/`.
- Add a row to `DM/README.md`.
- Check each message is under 1000 characters.
- Still missing: the BREAKDOWN (breakdown-xray) and EDITOR (editorbro) captions promise DMs that were never written.

Related: [[bro-bhai-concept-format]]
