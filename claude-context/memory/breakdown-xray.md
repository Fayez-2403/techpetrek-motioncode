---
name: breakdown-xray
description: "BREAKDOWN X-RAY reel (projects/breakdown-xray): full teardown of the posts-design/mcp \"breakdown\" kit (via @baseddesigner), run for real on our 18-repos reel; Liam, 44.6 s; kit in tools/posts-design-mcp"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-21T09:48:32.842Z
---

**The brief (2026-11-21).** The user linked @baseddesigner's post about the free posts-design/mcp breakdown kit (MIT) and asked for a high-level reel with a better idea, a full teardown, and Liam.

**Idea:** X-ray our own [[repo18-copy-studio]] reel with the real kit. Its upgrading score makes the breakdown's lanes visibly fill up, and it carries no rights risk.

**Kit setup on Windows** (`tools/posts-design-mcp/breakdown`):
- `npm install` for sharp.
- A `.venv` with numpy: the kit runs Python with `-I`, so user-installed numpy is invisible to it.
- Inter goes in `tools/posts-design-mcp/fonts` with `FONTCONFIG_FILE=fonts/fonts.conf`, so no system font install is needed.
- `--stems elevenlabs`: Demucs is impossible here, because torch 2.14 has no matching torchaudio (max 2.11).
- The ElevenLabs stems + Scribe run did not change the character quota.

**Measured by prep:** 6 stems, 29 boundaries, tempo 120.0 BPM (matches our score), 152 words.

**Naming:** done from ground truth by `scripts/name_spec.py`.

**Picture and sound:** our reel (Remotion) uses the kit's real stills, `stems.png` and `shots.jpg`. The bed is the real separated stems in sync, through `scripts/audio/mix_xray.py`.

**Status:**
- Preview v2 is done.
- The kit's own full `render.mjs` (breakdown.mp4) was blocked by auto mode as a full render, so it needs the user's OK.

Related: [[source-embeds-not-mascot]], [[reel-pipeline]]
