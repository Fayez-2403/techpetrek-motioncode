---
name: jos-yateem
description: "Journals of Sunnah orphan reel (projects/jos-yateem): 20.32 s, \"Late\" on the school form, cracks → Dadi's gold, Bukhari 5304; faceless; 540 preview v2, 1080 awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-08T06:26:09.361Z
---

**Late: an orphan's form** (Journals of Sunnah). A remake of reel DgGMB-_NZRO. That reel is Higgsfield art: a baby's hands heal a mother's cracks. Its audio is the recitation of the end of 2:286. Built 2026-12-08.

- **The user's ask:**
  - the same healing told as a parent-child story, around a yateem;
  - the caption idea "any child who is yateem … has too much to bear";
  - a boy writing "Late" before his parents' names;
  - no eyes, nose, lips or mouth on anyone ("shirk").
- **Story:**
  - The boy writes "Late" twice on an admission form, and a drop blurs it.
  - The pull-back shows red cracks spreading on his back on «طَاقَةَ».
  - He makes dua at night; the door opens on «وَٱرْحَمْنَآ».
  - Dadi's hand turns the cracks gold, and jasmine opens.
  - She signs the guardian row, and they walk to school under Bukhari 5304.
- **Locked choices:**
  - The length is the audio's exactly (1219 f at 60 fps), and the cuts are the reference's cut frames ×2. look.py's cut-sync "0/5" is expected.
  - The hadith's two-finger gesture is never drawn (caption only).
  - The names on the form are invented and deliberately not Abdullah or Aminah.
  - The reciter is not named (#المنشاوي unverified).
- **Code:** everything is code-drawn in `src/story/scenes.ts` (one canvas). Timings come from `scripts/data.py` → `src/config/yateem.json`, which also writes SCENE_TIMINGS.v2.json; render.mjs needs `SCENE_TIMINGS.<ver>.json`.
- **State:** the 540 preview v2 is `out/jos-yateem_v2_preview_540x960_60fps.mp4`, plus a local `_REVIEW_refaudio` mux.
  - **What v2 changed (after v1's G3 fail):**
    - the dua hands rise across the cut, the cracks beat like a heart, and clouds and a curtain move in the night scene;
    - pushes and petals on the walk;
    - picture kept out of the text bands: low office furniture, a lower window and door, a shorter mat, the zoom anchored at y 1250, screen-space shadows in the macro.
  - **Gates:** G0, G2 and G3 pass (end hold 0.62 s), 0 strobe, and fps-fair static-ish 0.60 s.
  - The cover `post/cover.png` uses the hadith's exact English.
  - The 1080 render awaits the user's OK. C: had 6.2 GB free after cleanup.

Related: [[jos-mominun]], [[jos-walidain]], [[brand-not-folder]], [[fod-24-sunnahs]]
