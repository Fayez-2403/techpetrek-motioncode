---
name: genie-4
description: Google DeepMind Genie 4 reel (projects/genie-4, Remotion, 59.1 s), Bollywood-poster style, Deewar "mere paas ek prompt hai" hook, DeepMind's own demo clips
metadata:
  type: project
---

Built 2026-10-28 from the master prompt for Genie 4. The user asked for a brand-new Bollywood-dialogue hook and a completely different style, plus real demo footage and complex diagrams.

**Hook and close**
- Deewar flip: "Aaj mere paas game engine hai… tumhare paas kya hai?" / "Mere paas… ek prompt hai!"
- Close: "Picture abhi baaki hai, mere dost!" (Om Shanti Om).

**Style:** light cream poster paper with a turning saffron sunburst, filmi Archivo lettering (width 72 %, 3D extrude), a gold marquee screen with chasing bulbs, and clap / film-strip / flash / whip transitions. The code is in src/genie/.

**Footage**
- 15 clips come from the post's `<video>` sources on storage.googleapis.com. The lazy slides keep theirs in `data-src`, so they were read with Playwright, not WebFetch.
- Clips are re-encoded to public/clips (`-g 24 -bf 0`). Their audio is in audio-src/clips/*.wav, and score.py has a cue kind "clip" that places Genie's real sound.
- The train demo has Genie's own dialogue, "Mind the platform edge, please" (clip 2.3 s). It plays in a 1.3 s gap after the audio line (the l06 min).
- In the watermelon demo, the bust hits at about 4.1 s (t0 2.85 lands it on "phat").

**Voice:** Liam at speed 1.2, seed 5; the CTA line is from seed 8 (`--line-seed l11:8`).
- Seed 5 ad-libbed words in the CTA, and seed 6 paused 1.4 s.
- "Game-dev" was heard as "Game Day", so the script says "Game development".

**Repo:** frames extracted from the clips are git-ignored (projects/genie-4/SOURCE/public/frames/).

Related: [[reel-pipeline]], [[cloudflare-kv-cache]], [[gpt61-terra]], [[github-repo-upkeep]]
