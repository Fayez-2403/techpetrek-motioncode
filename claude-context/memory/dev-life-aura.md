---
name: dev-life-aura
description: "100 s 'Software Engineer: The Life Behind the Screen' music film (projects/dev-life-aura, 2026-11-07): user's master prompt + beatmap on Sajan Sajan; stock + code screens + original AI dev; budget max 240 kie credits"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-07T09:41:05.679Z
---

**The request:** the user's master prompt is `docs/spec/SOFTWARE_ENGINEER_AURA_MASTER_PROMPT.md`, with their beatmap. It asks for a 100 s, 6000-frame, photoreal developer-life film on the Sajan Sajan remix, 14 chapters, ending on the log-off. It replaced the rejected short version (dev-journey-sajan: "very short and static").

**The user's references:** four IG reels downloaded with yt-dlp. They are dark "aura" edits of the same song: low-key, a red "SAJAN" flash, about 1.1 s cuts.

**Budget rules (user):**
- The cap is **240 kie credits** total: "use the most alternative option".
- The user swaps in keys with credits; always read KIE_API_KEY from HKCU (the session env holds a stale key).
- Veo 3.1 Lite (720p, 9:16, image-to-video) costs **30 credits per clip**, versus about 198 for 8 s of Seedance 2. Nano Banana 2 1K costs 8.
- `nano-banana-edit` is rejected by kie (422). Use `--model nano-banana-2 --ref`.

**Built:**
- **Music:** `scripts/audio/beatgrid.py` corrected the supplied beats (49 ms early). The bass drop is at 67.488 s, followed by an 82 BPM / 0.7316 s grid. The vocal entry is at 12.51 s.
- **Edit:** `src/data/edit.ts`, shots measured in beats. Chapter 14 starts at 94.557 so V5 plays at real speed; the lid closes at 98.907.
- **Footage:** 41 free stock clips (`scripts/fetch_stock.py`, git-ignored).
- **Generated:** the character sheet, F1–F5 and V5 (`assets/generated`).
- **Code:** screens (`src/screens`), viz (`src/viz`), mix (`scripts/audio/mix_master.py`, with a gated silence before the rollback Enter).

**Status (2026-11-07):** all of V1–V5 are wired in. 198 of 240 credits used. The 540x960 preview passes G0/G2/G3. The full 1080 render awaits the user's OK.

Related: [[dev-journey-sajan]], [[rejected-diwali-documentary]], [[open-higgsfield-tool]], [[music-trending-songs]]
