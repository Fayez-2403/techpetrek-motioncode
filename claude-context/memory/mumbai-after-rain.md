---
name: mumbai-after-rain
description: "Mumbai After Rain (projects/mumbai-after-rain, moved from astra-nightshift 2026-11-23): the user's GPT-6.2 Astra-built Three.js driving game + 56 s reel; v2 = Liam voice, rewritten Hinglish lines, true 1080x1920 capture (resize hook); handoff in docs/mumbai-claude-handoff.md"
metadata:
  type: project
---

The user built this playable Mumbai monsoon drive with GPT-6.2 Astra (a city, a coupe, taxis, the "Aakhri Local" poster, replay cameras). The 56 s reel is captured from the game itself.

**v2 (2026-11-23), the user's ask:**
- better vocabulary and a better voice script;
- Liam or a crazy, young, energetic voice;
- a sharp preview rendered on the laptop.

**What changed:**
- `src/config/mumbai-drive.json` has the new lines and a `"tts"` block (Liam, turbo v2.5, speed 1.2).
- `scripts/cutting_dialogue.py` reads that block and the key from HKCU.
- `mumbai-game/scripts/capture.mjs` calls `driveCapture.resize` so the capture is really 1080x1920 (the game caps live play at 1440 px).

**Pipeline:** `cutting_dialogue.py --mumbai-drive`, then `v3_mix.py --mumbai-drive`, then `npm --prefix mumbai-game run build`, then `test`, then `capture.mjs stills 1080`, then `record 1080 30`.

**Kept:** the requested close ("…Please comment 'story'") and a logo in every frame. The DM is `post/mumbai-drive-dm.txt`.

Related: [[gpt62-astra-sol]]

**2026-11-23, moved:** everything for this reel now lives in `projects/mumbai-after-rain/`, with the same internal layout so every relative path still works: the game, the voice config, the takes and audio, `out/`, `post/`, `docs/` and `index.html`, plus copies of `cutting_dialogue.py` and `v3_mix.py` and the logo and font. The npm scripts there are voice, mix, build, test, stills and preview. `astra-nightshift` keeps only the earlier cuts.
