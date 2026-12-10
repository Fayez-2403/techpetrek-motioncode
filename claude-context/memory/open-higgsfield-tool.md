---
name: open-higgsfield-tool
description: "Open Higgsfield AI cloned to tools/open-higgsfield-ai (2026-11-01, commit d32d022); code bills a kie.ai key, NOT Muapi as its README/PDF say; npm ci was blocked by the auto-mode classifier"
metadata:
  node_type: memory
  type: reference
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-01T08:38:33.321Z
---

On 2026-11-01 the user asked to incorporate github.com/Autom8AI/Open-Higgsfield-AI (MIT, from an @krish.exploits setup PDF).
- Cloned (depth 1, commit d32d022) to `tools/open-higgsfield-ai/`, kept as its own repo and git-ignored; setup in `docs/OPEN-HIGGSFIELD.md`;
  listed in the README "separate repositories" and as an optional paid tool in reel-pipeline SKILL.md.
- **Key mismatch:** README/PDF say Muapi.ai, but `packages/studio/src/kie.js` calls https://api.kie.ai (Bearer key, localStorage `kie_key`).
  The key popup's "Muapi" label is stale. The user needs a kie.ai key.
- `npm ci` was denied by the auto-mode classifier (third-party install scripts), so the user ran the install themselves
  (ELECTRON_SKIP_BINARY_DOWNLOAD=1, npm ci, npm run build:studio). Run: `npm run dev -- -p 54230`.

**Standing request (2026-11-01): use it for every reel.** The user runs the studio at http://localhost:54230; Claude uses
`tools/open_higgsfield.py` (same kie.ai endpoints/slugs, key from KIE_API_KEY env or HKCU registry, `--dry`, .json sidecars).
Per reel: dry-run, give the shot list + kie.ai prices, get OK for the batch, then generate.

Costs seen (2026-11-01): Nano Banana 2 at 1K = 8 credits, at 2K = 12 credits. Uploads go to https://kieai.redpandaai.co/api/file-stream-upload
(data.downloadUrl); the studio's /api/v1/file-stream-upload 404s (fixed in the CLI). Pasted chat images are NOT files: ask the user to save them first.

Same rules as [[genjutsu-tool]]: ask before spending credits, no real people's faces, label AI shots. See [[reel-pipeline]].
