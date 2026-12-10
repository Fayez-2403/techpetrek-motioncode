---
name: kreekcraft-gta6
description: "KreekCraft GTA 6 clipping campaign (ClipLaunch, Content Rewards, $1/1K): projects/kreekcraft-gta6 clips from his live; logo overlay required; rules + layout + gotchas"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-20T18:02:21.138Z
---

**The campaign (2026-11-20).** The user joined "KreekCraft GTA 6 Clipping" (contentrewards.com/c/campaigns/2eaa14fb-…, run by ClipLaunch). It pays $1 per 1K views, $5 minimum and $300 maximum per clip; about $6.1k of the budget was left at that point.
- **Rules** (the user's screenshot is in `docs/campaign_brief.png`):
  - The @KreekCraft overlay is on screen the whole clip.
  - Only his GTA 6 streams.
  - The caption carries "Watch KreekCraft on YouTube and Twitch" and #GTA6 #KreekCraft #GrandTheftAutoVI.
  - A hook in 1-2 s, original edits, nothing misleading.
  - At most 5 near-identical posts, public for 30 days, on TikTok, Reels and Shorts only.

**Pipeline** (`projects/kreekcraft-gta6`):
- **Download:** `yt-dlp --live-from-start -N 8` is about 8x faster, but the fragments stay as `…part-FragN` files until the stream ends.
- **Fragments:** each is 2 s and keeps the stream's own timestamps. `cut_clips.py` stitches only the fragments it needs, and the audio snapshot is stitched by hand for analysis.
- **Clips:** multi-segment cuts, a time-skip "mark" card, and an instant REPLAY (gameplay re-run while the facecam stays live) when the punchline plays over a loading or black screen.
- **Layout:** cam box 0,70,429,270; game box 290,70,690,607; top band 360 px holding the hook and the logo, which is 660 px wide.

**Gotchas:**
- The overlay webp is already transparent. A "white → alpha" pass made its background black, so use the webp's own alpha.
- His facecam is smaller in the first minutes of the stream; check the cam box per clip.

**Delivered:** `out/clips/kreek_k1-bank`, `k2-roof` and `k4-gator`, with captions in `post/captions.txt`.
- k3 (the AFK challenge) is cut but held back: the AFK spot shows strip-club dancers, a platform and audience risk.

Related: [[gta6-clipper]], [[source-embeds-not-mascot]]
