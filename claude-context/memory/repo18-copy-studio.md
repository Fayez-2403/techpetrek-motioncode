---
name: repo18-copy-studio
description: "\"ONE BALL, 18 UPGRADES\" reel (projects/repo18-copy-studio): @flxrnc's 18-repo list (via @ClaudeCode_love X post), Liam, a 62.9 s Remotion SVG ball stage"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-20T12:36:11.184Z
---

**The brief (2026-11-20).** The user linked @ClaudeCode_love's Japanese X post, which summarises @flxrnc's "I copy any animation I see now, these 18 GitHub repos" post. They asked for a reel better than flxrnc's, voiced by Liam.
- **Reading X:** `api.fxtwitter.com/<user>/status/<id>` returns the full text and the video URL without a login. The reference is broken down second by second in `docs/reference_analysis.md`: a modular-synth rack, music only, 29.6 s, 4:5.

**Concept: ONE BALL, 18 UPGRADES.** A bouncing ball starts as linear AI slop, and each repo adds a visible upgrade at levels 1-18 (`src/ball/Stage.tsx`). The soundtrack upgrades alongside it, from a metronome to a full track (`scripts/audio/mix_reel.py`).
- **Evidence:** each repo's real GitHub page (`public/repos`), and star counts from the GitHub REST API (`docs/repos.json`, total 193,783).
- **librosa:** run on our own score with hop 64 and start_bpm 120, it reads 120.2 BPM, and that number is shown on screen.

**Liam pronunciation fixes:**
- Manim → "Manim library"
- Remotion → "रीमोशन"
- motionmaxxing → "मोशन मैक्सिंग", with "सस्ती AI motion" in place of "slop"
- cinetic → "coding agent से" (Scribe hears "agency")

**Status:** preview v1 rendering. The full render waits for the user's OK.

Related: [[benchmark-repo-studio]], [[motionmaxxing]], [[reel-pipeline]]
