---
name: claude-animation-skills
description: "6 animation skills (zach-d-films, stick-figure, map-route, breakdown, graph, minimalistic-graphics) installed 2026-11-04 in tools/claude-animation-skills, linked into .claude/skills"
metadata:
  node_type: memory
  type: reference
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-04T12:14:29.053Z
---

The user asked for these on 2026-11-04 (from @Yarad_ai's X post). The source is github.com/artemnovitckii/claude-animation-skills (MIT).

- **Review:** the repo was reviewed in quarantine before install: no remote exec, standard npm/cdnjs downloads.
- **Where it lives:** vendored without .git in `tools/claude-animation-skills`, at commit 5dbea55. Each skill is a junction in `.claude/skills/<name>`. The skills find their kit via `realpath(skill/../../kit)`, so keep that layout.
- **Windows fixes on this machine** (all logged in VENDORED.txt):
  - `python3` here is the Microsoft Store stub, so the SKILL.md files and setup.sh use `python`.
  - `kit/anim.py` resolves `npx` via `shutil.which`.
  - `HYPERFRAMES_BROWSER_PATH` defaults to the installed Chrome, because HyperFrames' bundled headless shell timed out.
- **Status:** kit setup is done (node_modules, Playwright Chromium, GSAP, hyperframes 0.8.34). A `/graph` test rendered fine.
- **Not done:** `kit/setup.sh --voice` (Kokoro + Parakeet, ~1 GB). `stick-figure` and `zach-d-films` expect `$KIT/.venv/bin/python`; on Windows that is `.venv/Scripts/python.exe`. Use the channel's Liam + our own alignment instead, or ask before the 1 GB download.
- **Pipeline:** wired into reel-pipeline stage 4 as building blocks. They are still held to [[benchmark-repo-studio]].
