---
name: motion-studio-20-repos
description: "User's standing rule (2026-10-29): every reel loads the motion-studio skill (the \"Motion Studio in 20 Repos\" PDF stack: 16 tools, 4 articles, studio method, 20 ideas); PDF kept forever in the skill"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-28T19:02:17.373Z
---

Every reel prompt must pick up the whole "Motion Studio in 20 Repos" stack. That means all 16 tools, the 4 articles, the studio method and the 20 reel ideas. Reels are the sole purpose of this repo.

**The pack:** @0xwhrrari's PDF (Opus 5.5 prompt pack) and his "Motion Engineering" article.

**Where it lives:** `.claude/skills/motion-studio/`
- `SKILL.md`: the 20-card table mapped to this repo, the method and the gates.
- `guide/brief.md`: the block brief.
- `guide/ideas.md`: the 20 ideas.
- `scripts/`: check_tools, measure (quarters/dip/seam/colour/strobe), master (Pedalboard), captions (faster-whisper), motion (quintic/spring), sim_erosion (Numba), pack_pdf (ReportLab).
- `blender/scene_template.py`: the Blender hero-shot template.
- `references/source/`: the PDF, its transcription and the X post + article. Git-ignored; the user said keep it forever.
- `tools/motion-studio/`: Puppeteer render_html.mjs + gsap/three/tone.

**Wiring:** reel-pipeline SKILL.md, CLAUDE.md and the UserPromptSubmit hook all name it.

**Why:** the user gave the PDF and asked to keep it forever and use all of it for every next reel.

**How to apply:**
- At reel start, run `check_tools.py`, write the block brief, and pick an idea when only a topic is given.
- Look-dev stills, then a 540x960 motion check with sound.
- Write follow-ups with numbers, quote measure.py numbers in NOTE.md, and end with a retro into motionmaxxing taste/verdicts.md.

**Constraints:**
- No NVIDIA GPU here: Blender runs on the CPU (EEVEE, or Cycles at low samples).
- faster-whisper is weak on Hinglish, so Scribe stays the main STT check.

Related: [[reel-pipeline]], [[motionmaxxing]], [[github-repo-upkeep]].
