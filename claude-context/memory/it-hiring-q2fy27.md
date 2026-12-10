---
name: it-hiring-q2fy27
description: "India IT hiring Q2 FY27 reel (projects/it-hiring-q2fy27, Remotion, 60 s) — net +13,918, Wipro −6,716; chart scenes, 124 BPM + synth dhol"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-26T16:09:01.432Z
---

60.0 s 9:16 60 fps Hinglish data reel, built 2026-10-26 from the user's master prompt TPT-20261026-1700-J01. Hook: "Wipro minus… baaki IT giants plus?!".

- The project is a copy of the litellm-startup-hook kit; scenes are in src/lite/Data.tsx and Payoff.tsx. The kit Bg now drifts and each scene pushes in slowly. Before that, the data scenes failed freezedetect, so keep the drift.
- Liam is at speed 1.12. Numbers go in the TTS as Hindi words (तेरह हज़ार नौ सौ अठारह) and Scribe hears them as digits.
  - Liam made up words on "career pages se openings verify karo". The rewrite "company ki official careers site check karo" works.
  - "Net addition" was heard as "edition", so the script says "net headcount".
- Caption word timing now weights digit words by their spoken length (the caption_words patch in vo.py).
- timing.py has the CFG "total" (it pads the end card to exactly 60 s); BPM is 124. score.py has a "dhol" energy layer.
- Moneycontrol and Livemint can't be fetched (blocked). The curl workaround was denied, so don't retry it. Verify through People Matters, the Motley Fool transcript and search results instead.

Related: [[litellm-startup-hook]], [[reel-pipeline]]

V2 (same day, user's ask): a Fluent light restyle (no blur, no neon, soft contrast, Segoe UI Black, lots of elements). The hook is "Isss November, India mein jobs ka naya scene!", there is an AI-revenue signal (+29% QoQ, Infosys CFO), and a five-skills list labelled "TechpeTrek suggestion".
- Lives in SOURCE_V2/src/fluent/ (kit, Scenes, FluentReel), composition JobsReel. Output: *_v2_fluent_*.mp4. V1 is renamed *_v1_dark_*.
- The user likes previewing in Remotion Studio (npx remotion studio src/index.ts --port 54173).
