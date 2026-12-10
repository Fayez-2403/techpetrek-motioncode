---
name: editorbro
description: "EditorBro: repo-showcase reel + new public GitHub repo \"EditorBro\" + website demo of niche sites; GTA-style billboard hook built in Three.js"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-29T21:18:27.827Z
---

Started 2026-10-30. The user wants three things to drive people to fork/clone a new repo named **EditorBro** (a public, cleaned
version of motion-as-code):
- a top-notch reel;
- the repo itself, with articles on the build flow (prompt → final), skills, pipelines and docs;
- a website demo showing niche sites (brand, e-commerce, loyalty assistant, WordPress-style company page, food ordering,
  delivery, E2EE, automation UI) plus the 3D/motion capabilities.

**Hook:** recreate the road-sign welcome from `Assets/gta 6 reel to refer to.mp4` (GTA VI trailer at 2.0-3.4 s: ride behind a
truck, pan right onto a painted "Welcome to The Keys" billboard on poles, push in). Ours is "WELCOME TO Editor Bro", our own
art, no Rockstar assets.

**Where things are:**
- Built in Three.js at `projects/editorbro/web` (Vite, port 54210, `reel.html?w=&h=&t=`, `window.seek`).
- Captured with `web/scripts/capture.mjs` on the Intel Iris Xe GPU.
- Reference reels and contact sheets are in `projects/editorbro/assets/reference/`, with the one-idea-per-reel notes in
  `docs/references.md`.
- Reel DeKOzQRouIf could not be downloaded (removed or login-only).

**Why:** the user's flagship self-promo. The CTA is fork/clone the repo.

**How to apply:**
- Keep "100% code" claims true (no Seedance shot unless relabelled).
- Never put third-party skills, brand media, keys or commercial songs in the public repo without a licence check.
- `gh` is not installed. Ask before creating or pushing the repo and before any Vercel deploy.

Related: [[reel-pipeline]], [[motion-flex]], [[astra-exe]], [[github-repo-upkeep]], [[master-reel-studio]]

**Status, 30 Oct 2026:**
- **Final reel:** `projects/editorbro/out/editorbro_v2_reel_1080x1920_60fps.mp4` (54.9 s, Liam Hinglish, all QA pass). v1 is kept.
- **The 9 demo sites** (`web/demos`, fictional brands) were built by 3 subagents and captured with `?reel=1` at 432x768 DPR 2.5.
- **The public repo** is LIVE at github.com/Fayez-2403/EditorBro (main = 7f7d312 on 2026-11-22, README links editorbro.vercel.app). Local copy `C:/Users/ce/EditorBro`, synced by `projects/editorbro/scripts/sync_editorbro.py` (whitelist + `repo_overlay/`). The GTA clipper scripts are NOT in it yet.
- **Before pushing:** the user creates github.com/Fayez-2403/EditorBro and confirms the MIT licence and the name credit.
- **Capture:** use the no-HMR server (`vite.capture.config.ts`, port 54211).
- **faster-whisper** is blocked by Windows App Control (PyAV DLL).
