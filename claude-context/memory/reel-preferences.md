---
name: reel-preferences
description: "What the user wants for their 9:16 videos (Jev reel, Microsoft-Decision-1 Vox explainer): portrait, facts exact, ask before renders, preview on localhost:54173"
metadata:
  node_type: memory
  type: project
  originSessionId: a6201191-0aeb-4217-88c3-e385658ddccd
  modified: 2026-10-10T23:01:07.445Z
---

The user makes 9:16 Instagram reels in this repo, previewed with `bunx vite` on http://localhost:54173, not rendered unless they ask.

- **Jev reel** (`--variant reel`, `scenes/reel_*.ts`), as of 2026-10-09: no captions, no Hindi/Hinglish on screen (original English headlines), no voiceover (silent `audio/reel/voiceover.mp3`, Hindi voice parked as `voiceover_hindi.mp3`), original ink/graph-paper theme (they rejected a violet-blue gradient), crisp finish (heavy grain read as "blurred").
- **Microsoft-Decision-1 explainer** (`--variant decision`, the default variant since 2026-10-11): Vox template from the vox-explainer skill (`scenes/vox_*.ts`, shot list in timeline.ts), English text on screen, numbers exactly as Microsoft's 2026.10.09 post and its benchmark chart give them, score mixed into `audio/decision/mix.mp3`. The user writes the script themselves (Roman Hinglish; set in Devanagari for TTS) and wants a young, excited male voice: hi-IN-MadhurNeural at +55% rate, +8Hz pitch (edge-tts has no "excited" style; multilingual male voices read Hindi with a foreign accent, samples in out/voice_samples).
- **Brand:** the user's channel is **Techpe Trek**; logo at `Assets/Brand Logo.jpeg` (copied to `app/public/brand/techpe-trek.jpg`), shown on its own dark tile via `vox_logo`, never redrawn.

**Why:** they changed direction often, and a sharp render takes about 2 h, so stills and the localhost preview are the working loop.
**How to apply:** check stills, ask before any video render, keep every word inside the Reels safe zone (reel-export skill). Skills live in ~/.claude/skills (motion-graphics pack + HyperFrames).
