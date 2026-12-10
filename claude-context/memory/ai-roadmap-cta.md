---
name: ai-roadmap-cta
description: "\"2027 se pehle\" 72 s CTA reel on @_avichawla's AI engineering roadmap (projects/ai-roadmap-cta): our own redrawn board, no post grabs, DM ROADMAP = roadmap only"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-04T16:14:49.140Z
---

72.03 s Hinglish Liam CTA reel (2026-12-04) in projects/ai-roadmap-cta, the "roadmap reel" promised after [[ai-engineer-role]].

- User brief: start on "2027 aa raha hai … kaun sa role boom karega", freshers/graduates learn before hiring season "all free", then explain the roadmap and CTA. Do NOT explain the role. All content from link 2 (Avi Chawla's X post 2066427746134483112). **No screen grabs of his post: build our own replica** (src/scenes/board.tsx, credited on the board).
- User note "i cant give resources free": the CTA is the roadmap image only (post/roadmap_poster.png via DM ROADMAP); never promise a PDF, links or free resources. "free" stays only in the VO, about the skills.
- Built: split-flap hook (flap.tsx), Fresher/Graduate pins → freeze + iris into a badge, one continuous zoom-to-point camera over the 10-stage board (top-edge rail, items lit on spoken words), comment/share/follow. Score: cues.json with a twang per station climbing D major.
- Bug found: tighten.py reused an old take's reel_raw backup after a re-voice (fixed: always copy the fresh cut).
- Status: FULL 1080 RENDER DONE 2026-12-05 (user: "render sharp"): out/ai-roadmap-cta_v1_reel_1080x1920_60fps_ig.mp4 is the upload copy. A render hung once when the machine slept; render.mjs resumes from the finished chunks.

**Why:** the user wanted a pure CTA push for the roadmap, separate from the role explainer.
**How to apply:** for a roadmap/list CTA reel, redraw the source list as our own world, and credit the author. Keep the offer to what the user can actually send.
