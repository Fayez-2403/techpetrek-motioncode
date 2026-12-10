---
name: dots-heist
description: "DOTS \"Great To-Do List Heist\" 96 s 9:16 short (variant dots) — all-Hinglish, 6 voices, fan-made label, state and voice lessons"
metadata:
  node_type: memory
  type: project
  originSessionId: a6201191-0aeb-4217-88c3-e385658ddccd
  modified: 2026-10-19T18:46:49.830Z
---

The DOTS short (projects/dots-heist, variant `dots`, started 2026-10-19) is a 96 s 1080x1920 60 fps 3D cartoon. It stars the
five OpenAI Dots mascots as the faces of ONE dot's skills: Pink = content, Blue = research, Yellow = code,
Green = explore, Purple = apps. The user asked for **everything in Hinglish** and for every useful skill to be used.

Facts are corroborated only through launch coverage (openai.com returns 403), so verify by hand before posting.
- One dot is included now.
- Proactive research is read-only.
- Approval rules apply.
- Never say "free"; never show a team of dots.

Voice lessons (2026-10-19):
- **Narrator:** Liam on Turbo v2.5 + hi, speed 1.1. "Tech पे Trek को follow करो" is heard right.
- **Spelling "Dots":** the spoken text needs "Dots", because "DOTS" in capitals was heard as "deots".
- **Mascot voices:** v3 premade voices on short lines. Jessica misread Hindi, so Pink uses Sarah instead.
- **Short tagged words:** the aligner times them up to 0.5 s late. dots_vo.py now snaps line boundaries to real silences.

**Why:** the user wants an all-Hinglish cartoon explainer with clear pronunciation, and was told the mascot IP and fact-source caveats.
**How to apply:** re-cut with `python analysis/dots_vo.py --reuse`. Check stills before any render, and ask before the final 60 fps render. See [[reel-pipeline]] and [[gh-series-voice]].
