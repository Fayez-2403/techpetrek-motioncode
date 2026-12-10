# Review log: Mera AI, ek chalk: 15 repos

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: first look-dev stills, 22 frames (2026-12-08)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 4 |
| Product/source accuracy | 8 |
| Mobile readability (360 px phone test) | 4 |
| Composition, camera continuity, depth | 4 |
| Motion quality, easing | 5 |
| Scene variety, retention | 7 |
| Music/voice/SFX sync | — (no sound yet) |
| Actor/mascot/product consistency | 6 |
| Media rights and attribution | PASS |
| Overall polish | 4 |

Three biggest problems:
1. **`7.8 s` and every station:** the label row (name + owner/repo + ★) was wider than the frame and sat at 86 % of the frame
   height, under Instagram's bottom overlay.
   - Fix: camera distance 4.3 → 4.85 and look point 0.65 nearer the camera, so the label row now sits at about 70 % height.
     Measured on the stills: the whole board fits at x ±1.0.
2. **`13.75`, `49.6`, `52.2`:** the camera left each board 0.52 s before the end of its line, so it left before the payoff word
   (the rangoli completes on "rangoli", the tile plays on "pao"). 49.6 was an empty floor.
   - Fix: each board is left only after its payoff word plus 0.12-0.35 s (table `PAY` in `main.js`), clamped to N − 0.1.
   - Every glide lasts at least 0.45 s.
3. **Whole film:** a sepia, muddy picture.
   - The floor #948f86 under a warm hemisphere light went brown, and a parapet shadow cut the west boards in half.
   - The dust puffs read as cotton balls: 36 discs at alpha 0.5, with a reversed smoothstep that is unsafe on ANGLE.
   - Fix:
     - floor #6a6863 (charcoal cement, like the reference's asphalt);
     - cool sky fill #cbd9f4 against the warm sun;
     - parapets cast no shadow;
     - puffs are 2.2 × n fine specks plus a faint haze layer, with a gaussian falloff.

## Round 2: stills after the camera / light pass (2026-12-08)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 5 |
| Product/source accuracy | 8 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 7 |
| Motion quality, easing | 6 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | — |
| Actor/mascot/product consistency | 6 |
| Media rights and attribution | PASS |
| Overall polish | 6 |

Three biggest problems:
1. **`0.3-2.0 s`, the hook:** a giant grey box-chair filled the frame and the chalk was cut off at the bottom.
   - Fix:
     - The chalk now lies on the parapet beside the steaming cutting-chai. It lands back on the same spot on "kiya", so the
       film loops.
     - The chair is rebuilt as a white monobloc (rounded seat, curved back shell with three slots, tube arms, flared legs).
     - It faces the sunset and the chai, seen from behind, over-the-shoulder.
2. **`34.9-35.2`:** the awesome-design-md sign backs read mirrored ("ANARIK").
   - Fix: the `repeat.x = −1` on the back texture is removed. A box's −z face already reads correctly once the panel has turned 180°.
3. **`55.5`, "sab AI ne kiya":** the last frame was a jumble of buildings.
   - Fix:
     - The final camera P2 is projected numerically, with the chai at (0.26, 0.65) of the frame.
     - The swoop settles on P2 at kiya − 0.1 s, then drifts 7 % toward the chai until the cut, so the cut lands on motion.
     - The second tulsi pot moves out of the sightline.
     - The night sea gets a faint blue base and a warm shimmer, so it is no longer a black hole.

## Round 3: full second-half stills (2026-12-08)
Three biggest problems:
1. **The carrier line, everywhere:** it was never drawn. Its winding gave a downward normal, so it was back-face culled.
   - Fix: `side: DoubleSide` and a half-width of 0.022. It now snakes under all 15 boards and reads in the overview.
2. **`52.8-54.4`:** on "Draw, build, animate" the camera was still on Remotion. The ease-in-out over 3 s started too slowly.
   - Fix: a monotone Hermite time map through four keys (depart → P1 by "draw" + 0.3, P1b by "post" + 0.12, P2 by kiya − 0.1)
     on a centripetal Catmull-Rom path. The overview holds through all five wrap words.
3. **`47.2`:** the HyperFrames code card sat blank for 0.7 s before "HTML".
   - Fix: it types from S + 0.5, with a line-number gutter and a caret.

## Round 4: fact pass on the VO, and the anatomy board (2026-12-08)
1. **r07 said "cutaway".** The anatomy README never shows a cutaway: its examples come apart into assemblies ("hover to take it
   apart into 11 assemblies").
   - Fix: re-voiced as "anatomy asli machines ko parts mein khol deta hai" (Scribe reads it back exactly).
   - The cooker now:
     - blows its whistle on "machines";
     - comes apart on "parts": lid +0.42, gasket +0.24, vessel +0.26, whistle +0.62, handles out 0.2;
     - shows four labels during "khol".
   - The timeline re-fits from the words: the reel is now 59.58 s (it was 59.99 s).
2. **`40.0-40.8`, DHAMAKA:** the letters started slamming on "punch", 0.45 s before the word.
   - Fix: the D lands on "DHAMAKA", the other letters 44 ms apart across the spoken word.
   - A 130 ms stop sits in the voice gap before it. The hit is not ducked, and the score gets +4 dB for 0.4 s.
   - Measured: the stop is 22.3 dB under the lead-in, and 40.25-40.50 s is the loudest quarter-second (−12.8 dB).
3. **`58.7-59.2`, "Tech pe Trek":** the chalk roll and tray tap landed on "pe", and Scribe heard "Tech with Rek".
   - Fix: the resolve chord, the roll and the tap move to after "Trek." (cta_end).
   - On the CTA clip, faster-whisper hears "Tech पे Trek". The bare take is clean.

## Round 5: 540×960 motion checks v1 and v2 with sound; fixes shipped in v3 (2026-12-08)
Scores for v2, the state this round judged:

| Category | Score |
|---|---|
| Opening hook clarity and strength | 6 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6 |
| Composition, camera continuity, depth | 5 |
| Motion quality, easing | 7 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (verify_assets 38/38) |
| Overall polish | 6 |

Three biggest problems:
1. **`14.02`, `17.0-18.47`, `26.67`, `54.75`: wires, bulbs and a bamboo pole crossed the lens.**
   - The string lights hung at about 4 m, which is camera height. The 16-tile sheet missed them, and so did v1 and v2.
   - At 54.75 the descent passed 0.4 m from pole 0 at (−6.0, 6.9), which read as a black slab.
   - Fix: strings at 5.0 m on 5.1 m bamboo, pole 0 at (2.0, 7.05).
   - A per-frame clearance check rebuilds the catenaries and poles in Node from `window.CAMAT(t)`. It flags any point
     within 1.5 m that is inside the frustum. Result: CLEAR on all 3575 frames.
   - Two pole positions were rejected along the way: (−6.0, 5.9) stood in the hook and the final frame, and (−2.0, 7.0)
     put string 0 across board 3 at 11-14 s.
2. **`4.6-4.9`, the hook payoff:** the camera left the "15" at 4.6 s, so "15 GitHub repos." landed on an empty floor.
   - Fix: the hook key holds until 4.92 s, then the first glide starts (`prevDep = 4.92`).
3. **Labels clipped and code too small:**
   - Manim board (`14.1-16.9`): the label was cut at the right edge.
   - Anatomy board (`26.6-28.7`): the star sat on the frame edge.
   - HyperFrames board (`46.3-49.3`): the code card was unreadable at 360 px, and the MP4 tile sat under the caption.
   - Remotion board (`49.5-52.0`): the water tank cut into the board.
   - (Board ranges are from docs/shotlist.md, frames ÷ 60.)
   - Fix:
     - Manim: lx 0.05, dist 1.06.
     - Anatomy: dist 0.98, lx 0.06. A dist of 1.04 or 1.08 put the lens behind string 2's wire.
     - HyperFrames: the card is 1.45× (font 50 px on its canvas), and the frames and tile are 1.3×. The tile moved to z −0.55.
     - The tank moved to (5.3, −20.65), and the Remotion camera got yaw 0.12, lx −0.1.

Also fixed in v3: reel_qa found 0.24 s of silence at the start. The first Rhodes chord now plays on frame 0 and the steam
hiss fades in over 0.02 s. Result: 0 silent windows, and the mix starts at −26 dB.

## Round 6: v3 motion check, 360 px phone test, and the v4 label fix (2026-12-08)
Scores for v4:

| Category | Score |
|---|---|
| Opening hook clarity and strength | 7 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 7 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (verify_assets 40/40, including the owned cover) |
| Overall polish | 8 |

Three biggest problems:
1. **Every board: the owner/repo line was too small on a phone.**
   - On the 360 px strip it was about 8 px tall, measured at 0.0146 H on the 540 frame.
   - Fix: 0.066 → 0.086 board units, capped at 1.32 wide, and the stars 0.084 → 0.092.
   - Measured on v4: 0.0177 H. The longest path, kaankiziltug/logo-design-skill, sits at the cap. Every star keeps its gap.
2. **No cover yet, and every overview still carried a caption.**
   - Fix: a `--query nocap=1` capture flag. It is for cover stills only; the film always has captions.
   - `post/cover.png`: the 1080×1920 night overview at 53.2 s with three title pills from y 300. It fits inside the 3:4
     profile-grid crop (y 240-1680), checked in `out/qa/cover_3x4.png`.
3. **The project README was the Remotion template.**
   - Fix: it is rewritten with the real build (Three.js page, `frames.mjs`, `encode.sh`, the audio chain). The template is
     kept as `README_v0-template.md.txt`.

Still open, and not fixed:
- The floor names measure 0.023-0.031 H, under motionmaxxing's 0.04 H line. The caption repeats each name at 0.038 H.
- The 31.7 s floor is nearly bare for a moment.
- The brand is heard as "Trek/Track" in STT.
(All three are in NOTE.md.)

## Benchmark gate (ONE BOT, 16 REPOS), answered for v4
- [x] **Original concept, hero performs it physically.**
  - One chalk stick, "my AI", gets up from beside the chai and draws all 15 by itself while the light runs into night.
  - It lands back by the cold chai, so the film loops.
  - Each depiction is an Indian everyday object doing the repo's real job: a gullak, a 1BHK plan, a cooker that comes
    apart, carrom, kirana signs, a chai app.
- [x] **Every claim is real evidence, shown in-world.**
  - Stars come from the GitHub API on 8 Dec 2026, rounded as GitHub shows them.
  - Each repo's real page capture lands on the floor as a polaroid.
  - The one-line claims are README quotes (`docs/factcheck.md`).
- [x] **At least 5 parallel layers per beat, no action repeated back to back.** Each board runs:
  1. the camera glide;
  2. the chalk drawing;
  3. the depiction's own payoff (the whistle, the break, the flip);
  4. the label and polaroid;
  5. the time-of-day light, steam and dust;
  6. the captions;
  7. VO + score + SFX.
  The 15 payoffs are all different.
- [x] **The voice is the timeline.**
  - Every board's arrival and departure come from Liam's word times (the PAY table).
  - There are no hard cuts by design. The one planned cut, 55.20 s into the end card, lands on its knock.
- [x] **Sound from the picture's own events:** 253 events from `frames.mjs --events`, plus a marimba note per board that
  climbs 1/15 → 15/15.
- [~] **Measured numbers.**
  - G0/G2/G3 PASS, 0 strobe, −14.0 LUFS, G5 PASS.
  - Cut sync prints 1/3 (33 %), under the 40 % line. Two of those three detected "cuts" are not edits (a caption swap at
    31.75 and the carrom rising at 41.05). The only real cut lands on its onset.
  - Reported as measured, not argued away.
- [x] **Beyond ONE BOT, 16 REPOS:**
  - a Three.js world that runs from golden hour into night in one continuous camera;
  - real libraries running in the picture (the carrom break is simulated by matter-js 0.20, the rangoli drawn by p5.js 1.11);
  - a loop story;
  - a per-frame lens-clearance QA (every frame's camera against every wire, bulb and pole), a new check type for this
    channel.
