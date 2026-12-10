---
name: bro-bhai-series
description: "Bro & Bhai recurring tech reel (projects/bro-bhai): two cartoon replicas of the user + a friend, Bro bottom-left, Bhai bottom-right, Hinglish; user writes hooks, Claude researches; docs/FORMAT.md"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-01T12:56:06.356Z
---

Started 2026-11-01. A recurring Hinglish tech-explainer reel modelled on @itsflxkzy's "REEL KIT" reel. That reel is a code-built printed-paper look
(cream/ink/red accent), a word-by-word caption top-left, one hero card per line, and a cartoon host who changes pose on the beat (no lip-sync).
Ours has two hosts: **Bro** at bottom-left and **Bhai** at bottom-right (names fixed). They're cartoon replicas made from the user's photos of two real people
(the user and a friend), via Open Higgsfield / kie.ai. The user gives the hooks and must-say lines; Claude does the research, the full dialogue and the build.
Gates: the user approves the script, then the look (episode 1), then the 540x960 check; full render only on "render". Spec: projects/bro-bhai/docs/FORMAT.md.

**Why:** the user wants a signature, repeatable format for news, repos, upgrades and awareness, "the most interesting way in Hinglish".
**How to apply:** keep the names and sides constant; ping-pong dialogue (≤2 lines in a row per host); every fact in factcheck.md;
Liam = Bro's voice unless the user says otherwise. See [[open-higgsfield-tool]], [[reel-pipeline]].

**Ep01 v5 (2026-11-02):**
- **Intro:** the user's long intro hook, read by a loud "thud" voice (Pawan 1.2× + atempo 1.1 + an EQ/compressor chain) over a fast, scrolling game level. The level's beats come from the intro's word times (src/ep01/hook_events.json, written by mix_ep01.py).
- **Length:** the hook is 11 s, then 17 × 3 s slots = 62 s.
- **Hosts (v6, 2026-11-02):** redesigned at about 20 % resemblance. Bhai has curly forehead hair. Bro has long hair and **no tika** (the user rejected the tika).
  - The source is one combined kie.ai sheet (the last 8 credits; kie.ai is now at 0).
  - Bro's hair was added in code (scripts/bro_hair_v3.py). The v1 and v2 host PNGs are kept in public/hosts_v1 and public/hosts_v2.

**Ep01 v7 (2026-11-02):**
- **Hosts:** 4K kie.ai sheets, 12 poses each (8 gestures + talk_m/e/a/o lip-sync mouths), cut by scripts/cut_poses_v4.py.
- **Lip sync:** driven by scripts/audio/visemes.py, which reads each line's audio. The user asked to keep it "well under the limits"; kie.ai has 26 credits left.
- **For future episodes:** pass the good sheet as a layout-only reference; a plain prompt once returned full-body figures with text labels.

- **Ep01 video carousel v1 (2026-11-02):** user asked for a "different level" video carousel. Slide 1 = a gameplay mashup (platformer, arcade shooter, team battle, puzzle) under their hook "You don't need a full team to make a game now". Then 6 info slides.
  - Built as Remotion CarS1..CarS7 at 1080x1350. Sources: src/carousel/{events.json, sim.ts, games.tsx, Slide1.tsx, Info.tsx}; audio from scripts/audio/mix_carousel.py.
  - Previews in out/carousel_v1_preview/; full render awaits "render".
  - Keep the game sprites original: the first shooter enemies read like Space Invaders and were redrawn as saucers.
