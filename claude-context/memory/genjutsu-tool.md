---
name: genjutsu-tool
description: "TEIN Genjutsu (AI character replacement) installed natively on Windows in tools/genjutsu on 2026-10-21; needs the user's paid Enhancor + Replicate keys"
metadata:
  node_type: memory
  type: reference
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-21T17:04:14.519Z
---

On 2026-10-21 the user asked to set up github.com/sirioberati/Genjustsu-Open-Source-Workflow "to make good reels". It is installed at `tools/genjutsu/`.

- **Source:** MIT licence, upstream commit 40fd661, checksums verified.
- **Windows:** upstream only supports WSL2 on Windows, but here it runs natively.
  - A 4-file patch is documented in `tools/genjutsu/WINDOWS-PATCH.md`.
  - Portable Rubber Band and cloudflared are in `bin/`.
  - The Python 3.12 environments are `.venv` and `.venv-face`.
- **Run:** `doctor-windows.cmd --mesh` for the offline checks, `start-windows.cmd` for the UI at 127.0.0.1:8770.
- **Keys:** `tools/genjutsu/.env` has blank `ENHANCOR_API_KEY` and `REPLICATE_API_TOKEN`. These are paid accounts that the user funds.
- **Rights:** media is uploaded to public hosts (tmpfiles, catbox). Use only owned or licensed footage and faces, and label the result as AI. Full rules are in `docs/GENJUTSU.md`.

The user prefers free tools ("use free things"), so mention the cost before suggesting Genjutsu. See [[reel-pipeline]] and [[claude-reveals]].
