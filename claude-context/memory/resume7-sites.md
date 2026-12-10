---
name: resume7-sites
description: "\"Sirf resume?\" 7-sites reel (projects/resume7-sites): 7 own-built demo landing pages captured frame-exact, AI-slop twin rips on each tool's name; DM SITES; 540 preview v1, 1080 awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-07T17:00:58.241Z
---

Reel from the user's 3 X posts on AI-built landing pages (7 Dec 2026). The user's hook: "Sirf resume leke ghum rahe ho? Banao khud ka portfolio, blog aur website…".
Format = the ONE BALL repo18 grammar [[repo18-copy-studio]]: each beat opens on an AI-slop page, which rips on the spoken tool name, with the real demo underneath.

- **The 7 sites:** our own builds in `projects/resume7-sites/sites` (Vite+React+Tailwind v4, `/?site=<id>`). They use the posts' tools: Aceternity (folio), Magic UI (relay), MengTo/Skills (ink, haveli, barish, ride, chai). Fictional brands; the address bar says "demo site, fictional …".
- **Capture:** `scripts/capture/capture_site.mjs` (virtual time, 2880x1800, 9 s).
- **Reel:** Remotion, one browser window on a desk, Stage camera; `src/components/World.tsx`.
- **Post owners are never named** (same rule as [[sarvam-47-roles]]). MengTo/Skills appears only as the repo's name.
- **DM SITES:** only the 3 public tool URLs, no freebies ("i cant give resources free").
- **Voice:** Liam turbo v2.5 hi, speed 1.2, seed 5. Scribe read back all 9 lines; Aceternity is heard as "S Eternity" (respelled ऐस-इटर्निटी).
- **Disk:** C: sits at ~4 GB free. Chrome then refuses OffthreadVideo's proxy ("disk space is low"). Delete `%TEMP%/remotion-v4*-assets*` (2.6 GB of leftovers from stopped renders) before a render.
- **Word times:** `vo.py` now times each caption word from the take's character times (`aligned_words`). The old even
  split was up to 0.57 s off at the CTA and broke cut sync. A number said as several words spans all of them.
- **Room tone:** `score.py` lays a seeded room tone under the mix, so the designed pauses are never digital zero.
- **Status:** 540 preview v1 done 2026-12-08: `out/resume7-sites_v1_preview_540x960_60fps.mp4` (cut sync 18/18, 0 strobe,
  −14.1 LUFS, TP −1.9). Older previews are `_v1-old-words` and `_r2-old`. Cover in post/cover.png. The full 1080 render
  (`node scripts/render.mjs`) awaits the user's OK.
