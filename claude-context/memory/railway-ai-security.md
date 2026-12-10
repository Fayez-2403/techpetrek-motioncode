---
name: railway-ai-security
description: "Railway.com / AI-security CASE BOARD reel (Remotion, projects/railway-ai-security/SOURCE) — rendered 2026-10-26 with scratch voice; hook, word-cued media, re-render notes"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-26T02:02:22.099Z
---

62.25 s 9:16 60 fps Hinglish reel, rendered 2026-10-26: `projects/railway-ai-security/output/railway_ai_security_reel_1080x1920_60fps.mp4`
(reel_qa 8/8, -14 LUFS, STT 45/48). It also has an 8-slide 4:5 carousel (PNGs in output/carousel), POST_KIT.md and QA.md.

- The voice is still a SCRATCH voice (edge-tts hi-IN-MadhurNeural +24%), chosen by the user. The Liam swap needs about 240
  ElevenLabs credits; the account had 8. Swap steps: vo.py reel --stt → timing.py → score.py reel → clear out/segments/reel → render.
- Hook (the user asked for the GPT draft's "sexy statement" plus effects in sync):
  - The power line "INDIAN DEVS · AAPKI CLOUD / API KEYS / RISK mein?!" shows from frame 0, and RISK inks on the stamp at f30.
  - At f240 it rolls over to the tease "1 OF 6 CASE FILES · OCT 13–23 / India ka CERT-In bhi.".
  - Five string twangs at 2.0–4.0 s.
- Media cuts follow the spoken words through the `word` field in mediaPlan.json. Never use an even split for a spoken variant.
- render.mjs resumes: delete only the chunks you changed in out/segments/reel and re-run it. It re-muxes the current mix.
- Railway.com = developer cloud, never Indian Railways. Don't say "this week" (the cases span Oct 13–23). Re-check the facts
  before posting (see POST_KIT.md).

V2 (2026-10-26, same session):
- The user dictated a long hook: AI builds a website in 2 din / a reel in 1 ghanta / automation in 2 min → "bas? responsibility khatam nahi" →
  saavdhan → people forget credentials, access, audit logs and human approval → "5 bade cases". Then "Number one…five".
- The user also asked for Liam's voice ONLY and a "tadakta bhadakta" (flashy, high-energy) edit.
- The switch is src/data/version.ts. V2 has its own data files (SCENE_TIMINGS.v2.json, voScript.v2.json, cues.v2.json). Everything is cued
  by words, so the Liam take re-times it automatically.
- Blocked on ElevenLabs: 7 credits left, 271 needed. The key lacks user_read, so the balance only shows in the TTS quota error.
- The steps to finish are in PROGRESS.md. V1 outputs were renamed to *_v1*.

Related: [[reel-pipeline]], [[reel-preferences]], [[kimi-k31-pro]]
