---
name: studio10-teardown
description: "Teardown reel of @anstapnever's '10 open-source tools' post (all Scenario's): light Three.js teardown bench, picture fitted to voice words, scratch edge-tts voice until Liam; DM STUDIO"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-30T07:31:28.165Z
---

The teardown reel (user asked 2026-11-30). The source is the X post 2127145582527644157, fetched via api.fxtwitter.com. The user said "fetch every detail… teardown".

**What the research found**
- **One company:** all 10 links are Scenario's, and every scenario.com link carries a creator-campaign UTM. We say "ek hi company", NOT "sponsored".
- **Licences:** the code is open (skills MIT, Blender GPL-3.0, Photoshop MIT, 3D dataset CC BY 4.0), but generation costs Scenario credits (CU).
- **Wrong numbers in the post:** "500 AI models" is not in the Blender README; the skills video says 64 where the repo has 86; INSTALL.md lists 10 roles (the post says 9); the Photoshop guide names 19 actions (the post says "20+").
- **Motion Loops:** treated as FREE LOOPS · CANVAS, not the paid engine.

**Build**
- **Scene:** `projects/studio10-teardown/web` (Vite :54260).
- **Fitting:** `scripts/audio/fit_timeline.py` derives every beat from the word times and writes timeline + captions. Spelled-out numbers spanning several tokens need a `spans` hint in vo_lines.json (e.g. 1,342 = 3 tokens).
- **Light studio:** keep the lights low (hemi 0.55, key 1.55, env 0.3) and bloom at a 1.35 threshold, or everything washes out.
- **Camera:** station moves look first (whip pan), then dolly. Stations 5.5 apart, so no move shows an empty bench.

**Voice**
- edge-tts is deterministic: the same text gives the same word times.
- Scratch TTS spellings: क्लॉड, एम-आई-टी, कैनवस, थ्री-डी, फ़ोर-के.
- faster-whisper medium confirms numbers where small mishears (it heard "680" for 86).

**Status:** preview 65.5 s, scratch voice. Liam goes in after the 13 Dec ElevenLabs reset. The full 1080 render needs the user's OK. See [[repo17-flex]], [[dm-folder]], [[source-embeds-not-mascot]].

**Liam (2026-11-30):** all 14 lines via `scripts/audio/vo_liam.py` (937 characters), STT-checked; 59.7 s; `out/studio10-teardown_liam_preview_540x960_60fps.mp4`. The crate's front panel must not fly across the lens (it caused a one-frame strobe).
