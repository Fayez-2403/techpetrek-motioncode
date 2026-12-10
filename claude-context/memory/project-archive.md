---
name: project-archive
description: "2026-12-08 archive: earlier projects (incl. all JoS but jos-yateem) pruned to newest video + procedure docs/code; can't be re-rendered; shared node_modules moved to projects/_shared"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-08T14:22:53.588Z
---

On 2026-12-08 the user asked: "delete earlier heavy reels and mutiple previews and delete earlier projects and Jos Projects files..only keep videos and save the procedure contexts". They then picked the recommended answers to three questions:
- newest video + docs + code;
- keep the 3 latest unrendered reels intact;
- prune the top-level out/ and audio/.

**What exists now:**
- **Kept whole:**
  - chalk15, jos-yateem, resume7-sites and sarvam-47-roles (their 1080 renders still await an OK);
  - repo-studio (the benchmark);
  - the six `_dl_*` downloads those reels cite.
- **Pruned projects:** every other project folder keeps only:
  - its newest video (the `_ig` upload copy if a 1080 final existed, else the newest preview; sets like the Amazon Ergo carousel or the GTA/KreekCraft clips kept whole);
  - README/NOTE/docs/post;
  - code and text files up to 1 MB, and fonts.
  - Gone: audio, voice takes, images/screenshots, stock and source clips, frames, node_modules and the other `_dl_*` and `_refs` downloads.
  - So a pruned reel can NOT be re-rendered or re-cut. Its "full 1080 render awaits OK" notes in older memories are void.
- **Shared node_modules:** they now live in `projects/_shared/node_modules_remotion` (Remotion 4.0.538, was gta6-clipper's) and `projects/_shared/node_modules_web` (three 0.180 + Vite 6.3.5, was gamedev10-flex/web's).
  - The kept reels link to them as junctions.
  - new_reel.py, check_tools.py and the Bro & Bhai series doc point there.
  - The folder is git-ignored.
- **Top level:** `out/` keeps the finished engine-reel mp4s. `audio/` keeps only `sfx/` and the take .json files.
- **Index:** `docs/PROJECT_ARCHIVE.md` lists every project, its kept video(s), what procedure context is left, and how to rebuild a reel (re-fetch the assets from the manifest, re-voice, link `_shared`).
- **Result:** about 31 GB freed; C: went from 5.3 GB to 35 GB free.

**Why:** C: was 98% full, and the user wants only the finished videos plus the know-how.

**How to apply:**
- Never point a new reel at a pruned project's assets. Copy kit *code* from a pruned project's src/ (still there), but its audio and images are gone.
- Remove a node_modules junction with `cmd /c rmdir` (link only); never `rm -rf` through it.
- Python's os.walk follows Windows junctions: check `st_file_attributes & FILE_ATTRIBUTE_REPARSE_POINT`.

Related: [[render-cleanup]], [[chalk15]], [[bro-bhai-concept-format]], [[github-repo-upkeep]].
