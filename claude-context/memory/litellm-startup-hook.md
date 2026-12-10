---
name: litellm-startup-hook
description: "LiteLLM 1.107.0 poisoned-release reel (projects/litellm-startup-hook, Remotion, 60 s) — user's \"maan lo… website AI ne chura li LOL\" hook, Liam @1.12"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-26T13:36:28.621Z
---

60.0 s 9:16 60 fps Hinglish reel, built 2026-10-26 from the user's master prompt (TPT-20261026-1700-S01) plus the user's own hook:
"Maan lo, aapne startup shuru kiya… aur aapki website, AI ne chura li! LOL." → "Nahi, abhi itna toh nahi hua. Lekin ye dekho…".

- Project: projects/litellm-startup-hook/SOURCE, a copy of the Railway Remotion kit. node_modules is a junction to
  railway-ai-security/SOURCE. New scenes are in src/lite/ (kit, Hook, Story, Payoff, LiteReel); composition id LiteReel.
- Voice: Liam turbo_v2_5, hi, speed 1.12 (the brief asked 1.08–1.16), seed 5. All 9 lines pass Scribe STT. Numbers are written in
  English words in the tts ("one point one zero seven", "twenty-one October").
- Facts: FACTS.md. The brief's Register URL is a 404, and its litellm.vercel.app URL is wrong (the real one is docs.litellm.ai). Microsoft says
  "target in code does not establish successful access", so the reel says "target hona, chori hona nahi hai".
- Remotion --scale=1/3 needs the full decimal (0.3333333333333333), otherwise it fails with "height must be an integer".

Related: [[railway-ai-security]], [[reel-pipeline]], [[reel-preferences]]
