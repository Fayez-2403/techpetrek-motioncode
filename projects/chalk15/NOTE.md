# NOTE: Mera AI, ek chalk: 15 repos (motionmaxxing delivery note)

## The idea, and why
The user asked for the style of the 3D chalk film they shared, with different depictions and a different story.
- **Ours:** one chalk stick is "my AI". It gets up from beside a cutting-chai on a Mumbai parapet and draws all 15 repos
  across the rooftop by itself. The light runs from golden hour into night, and the chai goes cold.
- **The loop:** it lands back on the same spot by the chai on "sab AI ne kiya". The chai is the clock, and the loop is the joke.
- **Cover-the-logo test:** every depiction is an Indian everyday object doing that repo's real job (gullak, 1BHK plan,
  pressure cooker, carrom, kirana signs, a chai app). It would not work as anyone else's film.

## Beats (each buys one belief)
| Beat | Buys |
|---|---|
| hook 0-5.0 s | the viewer believes the AI works without me (the chalk stands up by itself) and that there are 15 tools |
| 15 boards 5.2-52.0 s | the viewer sees each repo do its real job (proof). Each board's payoff lands on its payoff word (see docs/shotlist.md) |
| DHAMAKA 40.0 s | the one hero hit: a stop, then the loudest quarter of the film |
| wrap 52.4-55.0 s | it was all done: the 15 boards lit at night, then the chalk is home by the cold chai |
| end card 55.2-59.6 s | the list to save, and the CHALK keyword |

## What is real, what is illustration
- **Real:**
  - the 15 repo names and owner/repo paths;
  - the star counts (GitHub API, 8 Dec 2026; rounded as GitHub shows them);
  - each repo's page capture on its polaroid;
  - each one-line claim (README quotes, docs/factcheck.md).
- **Real code in the picture:**
  - the carrom break is simulated by matter-js 0.20 in our page;
  - the rangoli is drawn by p5.js 1.11 (instance mode).
- **Illustration:** everything else (the chalk drawings, the gullak, the plan, the cooker, the logo, the signs, the A/B/C
  screens, the flipbook). We did not run any of the 15 repos' code.
- **Generated:** nothing. No AI images or video; the voice is ElevenLabs Liam.

## Gates (numbers from look.py, measure.py, reel_qa.py and lint.mjs on the v4 preview)
File: `out/chalk15_v4_preview_540x960_60fps.mp4`. It is 59.58 s, 540×960 at 60 fps, with 3574 frames (`-shortest` trims the
3575th capture frame, which falls after the mix ends). The audio is AAC.

| Gate | Result | Number |
|---|---|---|
| G0 render exists | PASS | 59.58 s matches `--expect 59.58`; audio present |
| G1 proof readable | by eye: the drawings (the proof) fill the board and read on the 360 px strip. FLAG: the floor text is under the skill's 0.04 H line. The polaroids are corroboration only. | Measured on the 48.0 s frame, ascender to descender: name "HyperFrames" 0.023-0.031 H; owner/repo "heygen-com/hyperframes" 0.0177 H in v4 (0.0146 H in v3, +21 %). Each name is also in the caption pill (font 0.038 H) on the word that says it. |
| G2 no empty frame | PASS | no run of more than 3 flat frames |
| G3 end card short | PASS | end hold 0.47 s (ends mid-motion, intended: the chalk rolls into the tray); final shot 4.38 s = 7 % of the film |
| G4 one hero per frame | by eye: PASS | one board per frame; the polaroid is under half the drawing's area; the 54 s overview is the designed wide shot, with the camera moving |
| G5 no page chrome | PASS | `lint.mjs` GATE G5: PASS (it cannot see text inside the WebGL canvas) |

- **reel_qa.py:** 6/7. The only FAIL is "1080 x 1920", expected for a 540 preview. It found 0 silent 50 ms windows,
  −14.0 LUFS and 0 flat frames of 119.
- **Audio (look.py):** −14.0 LUFS integrated, LRA 1.9 LU, true peak −3.5 dBFS. The lead silence is 0.00 s and the tail
  silence 0.12 s.
- **measure.py:**
  - `strobe`: 0 frames.
  - `dip`: the stop (39.91-40.035 s) is 22.2 dB under the lead-in (target about 18).
  - `quarters`: 40.25-40.50 s, DHAMAKA, is the loudest quarter-second at −12.8 dB RMS.
- **Cuts:** look.py detects 3, at 31.75, 41.05 and 55.20 s, with cut sync 1/3 (33 %).
  - The film is one continuous camera by design.
  - 31.75 is a caption swap ("hai." → "awesome-design-md:") and 41.05 is the carrom board rising. Neither is an edit.
  - The one real cut, 55.20 s into the end card, lands on its knock.
- **Motion:** mean luma change is 1.9/255, below the human band (median 6.8). It is a gliding-camera film on a dark floor.
  Between beats the chalk always draws, the camera always glides, and the steam, dust and lights are alive.
- **STT** (on the v2 audio, unchanged since):
  - Scribe reads every line right.
  - The spoken keyword "CHALK" is heard as चौक by both STT engines, so CHALK is written large on the end card.
  - The brand reads "TechPeTrack" in Scribe. faster-whisper on the CTA hears "टेख पेट्रैक". That is the Trek/Track vowel.
    It is the same Liam take the channel accepted before, and it is reported here, not hidden.

## Sheet (look_v4/sheet.jpg, 16 tiles about 3.7 s apart), one sentence each
1. 1.9 s: the white monobloc chair and the steaming chai on the parapet at golden hour, with the chalk standing by itself.
2. 5.6 s: the chalk starts tldraw's first box, and the label writes in.
3. 9.3 s: the hairline isometric figure in its frame.
4. 13.0 s: p5.js code chalked beside the rangoli flower.
5. 16.8 s: Manim's ring rolls to π along its number line.
6. 20.5 s: sculta's gullak box under "> make a gullak".
7. 24.2 s: the CADCraft 1BHK plan.
8. 27.9 s: the anatomy cooker steams, before it comes apart.
9. 31.7 s: almost bare floor; the chalk is on the carrier line just before awesome-design-md starts.
10. 35.4 s: oil-ui's first screen.
11. 39.1 s: bang-motion's "text" before it moves.
12. 42.8 s: the matter-js carrom break.
13. 46.5 s: the HyperFrames card arrives.
14. 50.3 s: Remotion's `<Ball>` is chalked.
15. 54.0 s: the night overview, all 15 boards under the string lights.
16. 57.7 s: the chalkboard end card: the 15 with stars, comment CHALK.

None of the tiles would pass as a slide: each is a lit floor in one world, with one drawing as the hero. Wires, poles and the
tank are out of every frame (the per-frame clearance check reports CLEAR on all 3575 frames).

## What I would still improve
- **The floor names (0.023-0.031 H):** they are under 0.04 H. Bigger names need a closer camera per board, which would
  cost the label row its place above Instagram's bottom overlay. They read on the phone strip, and the caption repeats each
  name at 0.038 H.
- **Tile 9 (31.7 s):** the floor is nearly bare for a moment between anatomy and awesome-design-md. The board could start
  0.2 s earlier.
- **The polaroids:** they read as a GitHub page, not as text. A 0.4 s push-in on one polaroid per act would make the
  evidence readable.
- **The brand vowel:** the brand reads "Trek/Track". A new CTA take with a stress hint could fix it, if the user wants one.

## Retro rules (also in motionmaxxing taste/verdicts.md)
- Run a per-frame lens clearance check for any prop near camera height. A 16-tile sheet misses wires.
- Moving a prop for one shot can break another. Re-check the whole film numerically.
- Fact-check each VO verb against the README ("cutaway" became "parts").
- Run the 360 px phone strip before the 1080 ask, and measure text heights in pixels; don't guess them. v4 raised the
  owner/repo line from 0.0146 H to 0.0177 H.
