---
name: grok-bot-reel
description: Grok Bot 58 s reel (2026-10-19): six-bot 3D studio built in the engine as variant grokbot; decisions, render gotchas, where everything is
metadata:
  type: project
---

On 2026-10-19 the user pasted a long brief, the "Grok Bot 58-second master prompt". It was built as engine variant `grokbot` (and `grokbot_sheet` for the character sheet). Everything lives in projects/grok-bot-reel/; start with SESSION-RESUME.md.

User decisions:
- Voice: Liam (eleven_v3) with Indian-English direction.
- Music: an original 120 BPM score synthesized in Python.
- Branding: "GROK BOT" in our own type, no logos (x.ai pages return 403 to automated fetches).

Gotchas:
- Scenes get the logical W/H (1920x1080). Real pixels = PH (exported by engine/gl), so a scene that sizes its own render targets or viewports must use PH. Using ctx.H rendered the 3D black at --scale 2.
- On this Windows PC, renders need 10 s segments (scratchpad render_win60.sh pattern). VS Code and Chrome fill RAM and Chrome crashes with WS 1006. A 1006 can also hang a segment until the PC wakes from sleep.
- Final master: 3480 frames / 60 fps, 14/14 automated QA checks pass (analysis/grokbot_qa.py).

- v2 (same day, user feedback): narration in Hinglish (Devanagari for the voice, Roman Hinglish captions); music quieter; a bright WHITE office instead of the dark neon-cyan studio; CUTE bots (big heads, pastel shells, face screens with big eyes and a smile). In the bright scene keep lights low (hemisphere 0.42, sun 1.15, env 0.32): the engine doesn't tone-map, so white clips easily.

**Why:** a large multi-checkpoint build the user may iterate on.
**How to apply:** iterate via data/grokbot/cues.json + stills. Rebuild audio with grokbot_mix.py. Ask before the full render. See [[reel-preferences]] and [[motion-flex]].
