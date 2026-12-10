---
name: paperpilot-reel
description: "PaperPilot reel (2026-10-29) — 55 s PRODUCT_DEMO in projects/paperpilot-local-pdf, user's 8-scene storyboard, on-screen proof from our own MCP/browser/OCR test runs"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-29T05:29:00.954Z
---

**What it is:** `projects/paperpilot-local-pdf/`, a 55.00 s reel (3300 frames, 8 scenes) built with new_reel.py from the user's pasted master prompt "PAPERPILOT — YOUR PDFs. YOUR DEVICE."
- **Look:** dark ink-blue stage, paper sheets, cyan, rust orange (Rust/MCP), mint (local), coral (upload).
- **Fonts:** Space Grotesk, Inter, IBM Plex Mono.

**Facts:** KrushnaVardhanReddy/PaperPilot, Apache-2.0, v0.6.1 (2026-10-26).

**Receipts:** we ran the real binaries; logs are in docs/factcheck.md T1-T4.
- MCP over stdio: 76 tools.
- `claude -p` (Claude Code 2.1.312) with paperpilot-mcp did pdf_merge + pdf_compress → merged_compressed.pdf.
- usepaperpilot.com merge: only GET …wasm, 0 uploads.
- CLI OCR works only on a JPEG scan, with PAPERPILOT_OCR_MODELS_DIR set to a tier folder holding det.onnx, rec.onnx and dict.txt.

**Script changes made to the user's text:**
- "Indian developer" removed: the GitHub profile has no location and no source was found.
- The repo's demo.gif is a staged mock, so it isn't used.

**Voice:** Liam seed 5, speed 1.12. The plural PDFs is written पीडीएफ्स, after a user correction; see [[tts-acronym-plurals]].

**Hook timing:** the hook min is 6.5 s so every cut lands on the 120 BPM beat. A 6.25 s hook put the cuts on off-eighths (cut sync 1/10).

**Why:** the user asked for it to be implemented and rendered fully.

**How to apply:** for follow-ups, keep v1. The superseded master is `out/*_v1-offbeat_*`.

Related: [[master-reel-studio]], [[motion-studio-20-repos]].
