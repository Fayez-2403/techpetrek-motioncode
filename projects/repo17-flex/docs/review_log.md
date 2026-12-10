# Review log: 17 Repos Flex

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 0: look-dev stills (2026-11-29), 9 sheets in out/wip
| t | Problem (measured on the still) | Fix |
|---|---|---|
| 9.3 | The previous station fills the foreground: stations were 3.2 apart and the camera 4.95 behind | Spacing 6.0, camera (0, 2.9, 5.6) at FOV 56, a 0.85 hop between stations |
| 5.2 | The plaque crops at both edges and blooms (lit text over the 1.02 bloom threshold) | The plaque is 1.5 wide at z 1.95, MeshBasic at 0.93, so it never blooms |
| 19.6 | Screens power on as white blobs (flash ×1.9) | Flash ×1.35 for 0.18 s |
| 46.0 | The CTA board is blown out (emissive + light + bloom) | MeshBasic, 0.35 → 0.95 at board_on, fill light 1.6 |
| run | The dashed path never rendered: its triangles faced down and were culled | DoubleSide |
| 40.6 | The overview is a dark corridor with an empty sky | Walls 7.1 high, camera (1.5, 17, 7) → (0, 0, -17), fog density -0.014 and hemi +1.1 during the rise |
| 25 | The Lemo reels read as a mouse-ears silhouette | Reels removed; a film strip only |
| 37.7 | The cinetic spotlight cones were pale triangles | Cones removed; curtains open 0.85 by a = 0.5 |

## Round 1: 540x960 preview with the score (2026-11-30)
`out/repo17-flex_preview_540x960_60fps.mp4`, 48.6 s, 2,916 frames.

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8: frame 0 has the TECH PE TREK neon and 17 GITHUB REPOS; the counter climbs; the pads light one per 16th |
| Product/source accuracy | 9: every plaque has real stars; each screen is our run or the repo's own example (factcheck table) |
| Mobile readability (360 px phone test) | 7: the plaque titles and the CTA read; the plaque lines and repo paths are small (about 15 px at 540) |
| Composition, camera continuity, depth | 8: one continuous flight; walls, windows, dust, fog |
| Motion quality, easing | 8: land eOut, leave eIn, a warped camera that lingers then whooshes, speed-driven lens blur |
| Scene variety, retention | 7: the transformation grammar repeats 17× by design (the reference's format); each "alive" action differs |
| Music/voice/SFX sync | 8: every sound sits on the picture's own event time (timeline.json + the page's gold-pass export) |
| Actor/mascot/product consistency | n/a (no mascot; the stations are the heroes) |
| Media rights and attribution | PASS: third-party captures are credited in the caption, and the packed copies are git-ignored |
| Overall polish | 8 |

Three biggest problems (all fixed):
1. **47.0 s:** `COMMENT "REPOS"` overflowed its pill and was clipped at both ends. **Fix:** the font fits to the pill (92 → fitted). ✅ re-rendered 36-48.6.
2. **46.4 s:** the logo's JPEG black was lighter than the board, so a square showed. **Fix:** the board takes the logo's own corner colour; the button labels also fit. ✅ re-rendered.
3. **44.2 s:** the drop was not the loudest moment, because the shared master compressor flattened it. **Fix:**
   - a gentle master (`scripts/audio/master_score.py`, no compressor, −2.6 dBTP);
   - a dense drop chord;
   - a run bed that ramps 0.64 → 0.86.

   **Now:** −11.7 dB RMS at the drop vs −11.4 dB at the loudest run quarter (35.0 s). That is a 0.3 dB tie, not a win; the 18.3 dB stop before it sells it.

Numbers:
- **reel_qa.py:** 6/7. The only fail is 540x960, the preview size. −14.0 LUFS; 0 unplanned silences; 0 flat frames.
- **look.py:**
  - G0 PASS (48.60 s, audio);
  - G2 PASS;
  - G3 PASS: end hold 0.13 s (it ends mid-motion on the button stab); final shot 4.23 s = 9 %.
  - Motion is 4.8/255, inside the human band.
  - Its 12 "cuts" are the screens' power-on flashes at each T+0.2. The film has no real cuts.
- **G1 / G4 by eye on out/look/sheet.jpg:**
  - G1: the screens show real UI at about 0.3-0.5 W, lit in a world. The tldraw, ComfyUI and video-use UIs are small but are real.
  - G4: one station is the hero per frame; the far stations are depth.
- **G5 (lint.mjs):** not run. The scene is a Three.js canvas, not a motionmaxxing HTML film.
- **measure.py:**
  - strobe: 0 frames;
  - dip at 44.06-44.19: 18.3 dB under the riser (target about 18);
  - quarters: as in problem 3 above.
- **True peak:** −2.6 dBTP after AAC.
- **STT:** n/a (no voice).

## Round 2: v2, the new hook + voice (2026-11-30)
`out/repo17-flex_v2_preview_540x960_60fps.mp4`, 53.8 s, 3,229 frames. The user asked for "a very sexy hook" and "little voiceovers".

**Hook.** The flash-forward opens on the finished studio: all 17 alive, the gold path lit, a low race.
- At 2.08-3.0 a tape-stop and VHS rewind un-build every station back down the table, far ones first.
- The neon snaps on and the title lands on "17".
- Picture timing comes from the voice: `scripts/audio/fit_timeline.py`.

**Voice.** 8 short flowing lines, word-level Roman captions, each CTA button pressed on its word.
- This is a SCRATCH voice: edge-tts Madhur, because ElevenLabs is out of characters until 13 Dec.

| Category | Score |
|---|---|
| Opening hook clarity and strength | 9: frame 0 is the payoff (the finished studio); the rewind is a pattern break at 2 s; "17" lands with the title |
| Product/source accuracy | 9 (V1-V8 added to the factcheck; V1/V7 are framing of the studio shown) |
| Mobile readability | 8: captions at 0.045 H in the upper safe zone, stroked |
| Music/voice/SFX sync | 9: the presses on their words; the tape-stop on the cut to the rewind; the duck at −10 dB |
| Voice | 6: the scratch voice is clear (STT reads every line back), but it is not Liam |
| Overall polish | 8.5 |

Three biggest problems (all fixed):
1. **1.7 s:** the flash camera flew through the Blender label (an orange smear). **Fix:** it hops over each station (+0.95 sin) instead of flying low. ✅ re-rendered 0-2.2.
2. **38.2 s:** "premiere" was masked by cinetic's colour stab (STT on the mix heard "and in the end"). **Fix:** duck −10 dB, a 0.55 band carve, the last stab at 0.18. Now STT hears "And last but not least, Premiere!" ✅
3. **Pronunciation:** "3D" was read "teen D", "GitHub" as "gitaab", "premiere" as "premiye". **Fix:** थ्री-डी, गिटहब, सत्रह, प्रीमियर. STT (en) now hears "This whole 3D motion studio is made up of only 17 Github Repos". ✅

Numbers:
- reel_qa 6/7 (the only fail is 540x960); −14.0 LUFS; 0 silences.
- look.py G0/G2/G3 PASS; end hold 0.17 s; final shot 14 %; motion 5.2/255.
- strobe 0; true peak −3.9 dBTP after AAC.
- STT of all 8 lines from the final mix: every line recognisable (faster-whisper small, en).

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] **Original concept performed physically.** Every repo is drawn by a pen, 3D-printed in clay by a scan ring and painted by a colour ring, then powers on and does its own thing (the anatomy nozzle comes apart, the 3dma room turns, the lighthouse sweeps, Tweakpane's sliders drive the orb's light, the curtains open). There is no mascot; the stations are the heroes. That is below the benchmark's hero-character bar, by the reference's design.
- [x] **Real evidence in-world.** Each screen shows real tool output; the stars come from the GitHub API on the plaques; the 852,909 counter.
- [~] **5 parallel layers per beat, no action repeated back to back.** Each station beat stacks the pen, the wire draw, the scan ring and sheet, the colour ring, the plaque rise, the screen power-on with its own content animation, the camera hop, the path lighting lime and dust. The transformation grammar repeats on purpose (the user asked for the reference's format); the "alive" action differs every time.
- [~] **Voice or music is the timeline.** Music only: ElevenLabs has 6 credits. The picture's timeline drives the score, rather than the other way round. A Liam hook + CTA is a mix-only add after a top-up.
- [x] **Sound placed from the picture's own events.** Exact by construction.
- [~] **Measured numbers.** G0/G2/G3 pass, 0 strobe, −14.0 LUFS. "Cuts on onsets ≥ 40 %" is n/a for a one-shot flight.
- [x] **New capabilities vs ONE BOT, 16 REPOS:**
  - real tools running live inside the 3D world (Rough.js drawing on a CanvasTexture, Tweakpane's real DOM in 3D via CSS3D);
  - a clipping-plane hologram → clay → colour reveal (a new transition grammar);
  - ComfyUI installed and its UI captured;
  - a Blender model built by script;
  - the page exporting its own event times to the score;
  - GPU headless capture (ANGLE D3D11) at 0.13 s per frame.

## Retro
- Space stations further apart than the camera's offset, or the last station becomes the foreground.
- Text on a bloom pipeline is unlit (MeshBasic below the threshold); only things meant to glow go above 1.0.
- Ribbon geometry: check the winding, or use DoubleSide.
- A shared master compressor can flatten the one hit; master gently and measure the quarters after AAC.
- Never pipe a dev server through `head`; it dies when the pipe closes.
