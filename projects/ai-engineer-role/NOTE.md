# NOTE: What does an AI Engineer do? (v1, 2026-12-04)

**Preview:** `out/ai-engineer-role_v1_preview_540x960_60fps.mp4`, round 3. It is 81.60 s, 540x960, 60 fps, H.264 + AAC, with 0 decode errors.
- Earlier rounds are kept as `_r1` and `_r2`.
- The full 1080x1920 render awaits the user's OK: `node scripts/render.mjs`.

## The one idea
AI engineering is shown as the system you build around a model, not as typing into ChatGPT.
- The reel opens on the belief: ChatGPT's real start page, with a prompt typed into its own box.
- It then builds one company's assistant on the voice's words, and finds who builds it.
- @undefinedKi's own 9-concepts grid video then becomes the set. His three rows ARE the three layers, and the camera walks his cells while each concept's official documentation is the receipt.
- The fresher half turns the pile everyone names into a six-month path, and hands over to @_avichawla's real roadmap and our promise (the next reel + PDF).

## Beats and what each buys
See docs/shotlist.md: 21 scenes, each with its "buys", its cue words and its handoff.

## Real vs illustrative
**Real:**
- LinkedIn's list and its AI Engineer entry.
- The ChatGPT start page.
- 9 doc pages, with the sentence boxes measured from the DOM.
- @undefinedKi's video and quote (credited).
- @_avichawla's post and roadmap video (credited).
- 10 Mixkit Free clips (licence checked per page, list + sha256 in assets/licensed/sources.json).
- Simple Icons logos.

**Illustrative (ours):**
- The company-assistant diagram.
- The typed prompt "Mera resume improve karo".
- The six-month grouping (labelled on screen as "Our 6-month grouping · stages from @_avichawla's roadmap").
- The PDF cover, the comment field, the paper plane.

**Nothing generated:** no AI images or video.

## Gates (quoted from the scripts, round 3)
**Computed by scripts:**
- **G0 PASS:** 81.60 s matches the expected 81.60 s; audio present.
- **G2 PASS:** no run of more than 3 flat frames.
- **G3 PASS:** end hold 0.37 s (ends in motion: the light sweep on the logo); final shot 4.53 s = 6 %.
- **Strobe:** 0 frames (measure.py).
- **reel_qa.py:** 5/7. The fails are the 540 size and the planned 81.6 s length; 0 silent windows, -14.1 LUFS, 0 flat frames.
- **Cut sync:** 14 of 16 cuts within ±80 ms of a sound onset (88 %).

**By eye:**
- **G1:** passes for the hero text. The doc sentences are ~0.015 H receipts, under 0.04 H.
- **G4:** one hero per frame, except the layer scenes (cell 1.3:1 over its receipt).
- **G5:** lint.mjs is for HyperFrames HTML, so it was not run on this Remotion build. By eye: no corner labels, counters, timecodes or progress bars.
  The quiet source lines are channel-required credits.
- **Motion:** mean luma change 1.7/255, below the human band (median 6.8). The ground is dark graphite; the life comes from his looping cells, the drift, the pushes and the footage.

## Frame descriptions (look_v1_r3/sheet.jpg)
1. **Hook board:** India's fastest-growing jobs, mid-countdown.
2. **Chat:** ChatGPT's start page with "Mera resum|" typing in its box.
3. **Company:** city aerial, the AI-assistant orb lands.
4. **Company:** the full system (Documents, Answer, Actions ✓) over laptop hands.
5. **Layers:** his grid split into three rows.
6. **Knowledge recap:** the row and the word.
7. **Action:** the AI Agents cell with Anthropic's sentence marked.
8. **Reliability:** the pan from Evals to Observability, the openai/evals sentence marked.
9. **Demo:** the stack with his quote.
10. **Fresher:** "College graduate" pinned on a student.
11. **Stack:** Python and LLM APIs tiles around the stuck student.
12. **Six:** the six-month path.
13. **Roadmap:** Avi's roadmap with "6-month AI Engineering Roadmap".
14. **PDF:** the cover.
15. **Share:** the developer framed, the plane arriving.
16. **Follow:** the logo, @techpetrek, "Complex Tech,".

## What I would still improve
- **The layer receipts:** a two-beat camera (cell, then a full-width receipt) would give each doc sentence its own moment and lift G1/G4. It costs about 0.3 s per concept the voice doesn't have.
- **The three layer scenes share one move:** a stronger variation per layer (e.g. reliability as a live "test run" on his Evals cell) would cut the repetition.
- **Motion energy:** a brighter, moving light pass across the grid scenes would raise the luma change without adding clutter.
