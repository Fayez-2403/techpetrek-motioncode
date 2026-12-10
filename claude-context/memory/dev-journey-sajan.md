---
name: dev-journey-sajan
description: "Dev-journey music reel (projects/dev-journey-sajan, 2026-11-07): user's DeveloperJourneyReel spec + their 'Sajan Sajan Teri Dulhan' remix; Chandni raat -> chorus drop at 0:12; preview done, full render awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-07T06:35:37.488Z
---

**The spec (2026-11-07):** the user pasted a pseudo-Remotion `DeveloperJourneyReel`. It runs serene morning coding, then an audio drop at 0:12 into SEV-1 chaos, then `exit()` on black. The song is in `assets/Sajan Sajan Teri Dulhan_320(KoshalWorld.Com).mp3`, a 441 s remix.

**Song map (measured):**
- intro 0–12 s; "Chandni raat…" vocals 12–48 s with no bass;
- the first bass drop is at 67.58 s;
- before the chorus, the kicks stop at 109.93 s, "Sajan" is sung at 111.98 s, and the bass returns at **112.845 s**;
- the chorus line "Sajan sajan teri dulhan tujhko pukare aaja" runs to about 117.2 s.

**User picks:**
- 2 Nano Banana 2 plates at 2K (24 credits; **2 kie.ai credits left**);
- the cut "Chandni raat → Sajan chorus": song 12.40 → reel 0–11.005, then song 111.85 with the bass at reel 12.000; snap on the kick at reel 17.535.

**Build:**
- `scripts/audio/build_sajan.py` writes `src/config/timeline.json` (kicks, typed-char times) and two masters: `mix_song.wav` (song baked) and `mix_ig.wav` (keys only; add the song in Instagram at 1:51.85). It has its own stereo master.
- The song copy is in `audio/src/` (git-ignored).

**QA:** the preview (19.6 s) passes G0/G2/G3, reel_qa 6/7 (the only miss is the preview size), 0 strobe, −13.8 LUFS.

**Status:** the full render awaits the user's OK.

Related: [[music-trending-songs]], [[rejected-diwali-documentary]], [[open-higgsfield-tool]]
