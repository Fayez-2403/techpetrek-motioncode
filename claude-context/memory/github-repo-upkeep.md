---
name: github-repo-upkeep
description: User is pushing the whole motion-as-code repo to GitHub; keep root README.md and .gitignore updated after every new project/change
metadata:
  node_type: memory
  type: feedback
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-27T17:05:03.982Z
---

On 2026-10-27 the user said: "this whole codebase i am going to push in github .. kindly just update my gitignore and readme.md file on timely basis from now".

**Why:** the repo goes public on GitHub, so the README has to describe what's there, and nothing secret, heavy or third-party may slip in.

**How to apply:** whenever a project, app, variant, script or dependency is added or changed:
- Add it to the root README.md: the Projects tables (apps / Remotion / engine variants), Requirements, Env vars and Credits.
- Extend .gitignore for any new outputs, media, secrets or third-party folders.
- Then run `git add --dry-run .` and check: no `.env`, node_modules, renders, `references/` or receipts; no embedded repos; files under 100 MB.
- Never commit or push unless the user asks.

Rules the 2026-10-27 setup established:
- Media (mp4/wav/mp3/zip) is ignored globally. The only exception is AFTERCODE's CC BY music, which the app needs to run.
- Root-only folders use anchored rules (/skills/, /share/, /OpenMontage/, /Assets/). An unanchored `skills/` once hid .claude/skills/reel-pipeline.
- Nested template repos had their .git moved to C:\Users\ce\motion-as-code-git-backup. Any new Remotion project made with `create-video` gets its own .git: move it the same way.
- Separate repos stay out: OpenMontage, tools/genjutsu, share/astra-exe (github.com/Fayez-2403/Astra.exe), and the imported skill packs.

Related: [[aftercode]], [[astra-exe]], [[reel-pipeline]]
