---
name: claude-reveals
description: "\"WHATTT?! 5 Claude project reveals\" 94 s reel (variant reveals): free tools only, Mixkit Free-licence stock actor, real creator clips as frame sequences, permissions pending"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-21T02:01:08.002Z
---

Started 2026-10-21 (projects/claude-reveals, variant `reveals`). It's a 94 s 9:16 reel on the six projects in @claudeai's 2026-10-16 thread.

User decisions (2026-10-21):
- **Narration:** Hinglish (Liam, Turbo v2.5 + hi). The script is final.
- **Actor:** first an AI actor (Higgsfield), but the account is on the free plan with 0 credits. The user then said "use free things", so the actor is **Mixkit stock**: the 516xx series, one actor, Free License, 720p.

v2 (user feedback, 2026-10-21; v1 kept as variant `reveals_v1`):
- Only two WHATs.
- Music much lower: 0.26, with about 15 dB of ducking, so the voice sits about 12 dB over the bed.
- The reveals slide straight into each other, with no intros or numbered insert frames.
- "ye playable" is cut.
- The thread scroll moves one post at a time with no motion ghosts.
- The result is 76 s.
This feedback likely holds for future reels too: keep the hook tight, keep the narration clearly on top, and use direct transitions without inserts.

Lessons:
- Many Mixkit clips are **Restricted** (personal use only). Read each clip page's `copyrightNotice` before using it.
- For video inside a reel, use frame sequences (analysis/reveals_media.py) plus `SeqCache` in `_vo.ts`. Exports wait on `window.__pdoomPrepare(t)`, an optional barrier in `main.ts`; still() stays synchronous when no scene registers it.

Facts:
- Never say "community", and never name a model for AngioView.
- Creator permissions are not yet requested; DM drafts are in ASSETS-RIGHTS.md.

**Why:** the brief forbids fabricated demos and says attribution is not permission. The user wants free tools.
**How to apply:** QC with `python analysis/reveals_qa.py [video]`. Ask before the 60 fps master. See [[reel-pipeline]] and [[gh-series-voice]].
