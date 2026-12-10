---
name: binance-heist
description: "$6.34B Binance breach reel (projects/binance-heist): 60 s Hinglish Remotion+three explainer, Liam, preview v1 done 2026-11-04, full render awaits user OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-04T13:17:02.897Z
---

The user's brief was "TechpeTrek — $6.34B Binance breach: fake job interview + AI tool" (pasted 2026-11-04). The hook is the user's own: "JOB INTERVIEW SE $6 BILLION HACK?!".

**Status:**
- **Preview v1:** out/preview/heist_v1_preview_540x960.mp4, 59.99 s.
- **Post kit:** post/caption_heist.txt, post/heist_v1.srt, post/cover_heist.png.
- **Full render:** `node scripts/render_heist.mjs` awaits the user's OK.

**Build:**
- Remotion + @remotion/three, composition `BinanceReel`. The scenes are src/reel/Director.tsx and the overlays src/compositions/Heist.tsx.
- **Sound:** scripts/audio/mix_heist.py (original 120 BPM C minor score, synthesized tabla, SFX on the picture's events).

**Gotchas:**
- Run the audio scripts with `PYTHONIOENCODING=utf-8`. Otherwise the timing script's vo_heist call dies printing Devanagari.
- The capture of Binance's report needs a real browser: curl gets a 202 bot check. The page PNG is git-ignored because it is third-party.
- Fact trap: the "CEO" interview was on a chat app, not a video call. Don't invent times or dates on the props.

**Why:** the user wants top-level visuals, a "thunderous" Liam voice and a strong first 3 s. It is held to [[benchmark-repo-studio]].
**How to apply:** fixes and renders go through the reel's docs/review_log.md and factcheck.md. Keep v1a (61 s) next to v1.
