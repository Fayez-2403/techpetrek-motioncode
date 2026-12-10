# Review log: What does an AI Engineer do?

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 0: stills (30 frames, out/wip/s1 + s2, 2026-12-04)
Fixed before the first preview:
1. **chat 7.9 s, the typed prompt was cut at the panel's left edge ("ume imp").** The camera centred on the heading
   (x 1260), and the input box (x 545-1975) did not fit. Fix: a `focus` box on `Grab` (x 545-1525, y 1060-1300) at s = 0.98, so the prompt sits fully in ChatGPT's own box.
2. **fresher 50.0 s and share 75.5 s, the pins missed the faces.** m41651 shows his face for only 1.5 s, and m41645 dollies off the face at 1.6 s.
   Fix: the clips were swapped so each face is on screen while its pin is up, and the pins follow a face track read off the 1 fps sheets.
3. **roadmap 64.1 s, "EngineeringRoadmap" collided, and the doc receipts were too small** (900 wide, max 1.15x). Fix: the title is two flex lines; the receipts are 1000 wide with zoom up to 1.6x and fit 0.96.
   Also fixed: the comment thread was rebuilt top to bottom (guide, your comment, the reply, the field), and the recap row moved down to y 470.

## Round 1: 540x960 motion check with sound (out/ai-engineer-role_v1_preview_540x960_60fps_r1.mp4, 2026-12-04)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8: the real LinkedIn board counts 25 → 2 and locks on the spoken "AI" (3.76 s); the receipt is up by 4.4 s |
| Product/source accuracy | 9: 16 claims sourced; #1 Prompt Engineer stays visible; no salary; the 6 months are labelled ours |
| Mobile readability (360 px phone test) | 6: names, titles and captions read; the doc-page sentences are ~0.015 H (under motionmaxxing G1's 0.04 H) |
| Composition, camera continuity, depth | 8: the assistant system and his grid strip carry across 9 cuts; one hero cell per frame in the layer scenes |
| Motion quality, easing | 7: entries land in 0.3-0.45 s with a long tail; mean luma change is 1.8/255, below the human band (dark graphite ground) |
| Scene variety, retention | 8: 23 shots, mean 3.55 s; footage, captures, his video, diagrams and type alternate |
| Music/voice/SFX sync | 7: every picture event is on a word; only 4 of 22 cuts land within ±80 ms of a sound onset |
| Actor/mascot/product consistency | 8: one world (graphite, lime, his three row colours) |
| Media rights and attribution | PASS: Mixkit Free only (checked per clip page), captures with URL bars, creators credited on screen |
| Overall polish | 7.5 |

Three biggest problems:
1. **Throughout (e.g. 43.3 s, 58.6 s): caption words ran together** ("Yahidifferencehai"). The spoken word scaled 1.08 over the spaces.
   Fix: scale 1.03 and a 0.12 em margin per word.
2. **63.6 s: the roadmap title words still overlapped while arriving** (each one scaled 2.4x about its own centre). Fix: each word grows away from its neighbour (origin 100 % / 0 %), from 1.8x.
3. **Sound:** reel_qa found 2 silent 50 ms windows (3.65 s and 20.1 s). These were the planned stops, muted to digital zero.
   Fix: the stop is now a -18 dB duck with 15 ms ramps. A soft click was added on 5 hard cuts (chat, layers, demo, fresher, steps), and the roadmap flash peaks at 0.65 white, not 1.0 (it was the one strobe frame at 60.00 s).

Numbers:
- `reel_qa.py`: 4/7. The 540x960 size and the 81.6 s length fail by design for a preview; "2 silent windows" is fixed above. -14.1 LUFS, 0 flat frames.
- `look.py`: G0 PASS (81.60 s, audio), G2 PASS (no flat run > 3 f), G3 PASS (end hold 0.60 s, final shot 6 %); 22 cuts; longest static stretch 0.75 s (77.6 s, the tagline breath).
- `measure.py strobe`: 1 frame, 60.00 s, the planned flash on the roadmap cut (softened in round 2).
- STT: Scribe clean after the RAG fix; faster-whisper agrees (docs/voiceover.md).

## Round 2: after the round-1 fixes (out/ai-engineer-role_v1_preview_540x960_60fps_r2.mp4)
- Fixed: the caption spacing, the roadmap title overlap, the silences (reel_qa now 0 silent windows) and the strobe (0 frames).
- Not fixed: cut sync was still 4 of 22 (18 %). The near misses show every scene cut landing 100-167 ms BEFORE the voice onset.
  The scene began `lead` 0.07 s before the line; the line wav has its own 0.05 s lead-in, plus the attack.
  The 0.25-gain clicks sat under the bed and are not 8 dB onsets.
- Fix: `timing.py` gets `cutDelay: 0.12`. Every scene after the first starts 0.12 s later, ON the first spoken word, and the previous scene keeps those frames.
  The narration does not move, so the caption word times are identical (diffed) and the total stays 81.6 s.
  The strip pans in the layer scenes now land on the spoken name (cue - 0.16 .. cue + 0.12), and the first strip move is 0.32 s, so it clears the layer word.

## Round 3: cuts on the voice (out/ai-engineer-role_v1_preview_540x960_60fps.mp4, 2026-12-04)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 6: unchanged. The doc sentences are receipts at ~0.015 H; the claim is carried by the voice and the 78-92 px concept names |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 7: mean luma change 1.7/255, below the human band; a dark world with panels, alive through his looping cells, the drift and the pushes |
| Scene variety, retention | 8: 17 shots, mean 4.8 s, plus the in-scene cuts (company x3, fresher x2) and the pans |
| Music/voice/SFX sync | 9: 14 of 16 cuts within ±80 ms of a sound onset (88 %); one near miss at 26.83 s (-123 ms, the Embeddings→RAG pan) |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS |
| Overall polish | 8 |

Numbers:
- `look.py`: G0 PASS (81.60 s, audio), G2 PASS, G3 PASS (end hold 0.37 s, ends in motion on the logo's light sweep; final shot 4.53 s = 6 %).
- `measure.py strobe`: 0 frames.
- `reel_qa.py`: 5/7 (the fails are the 540 preview size and the planned 81.6 s length); 0 silent windows; -14.1 LUFS; 0 flat frames.
- G1 by eye: the hero text passes (concept names 78-92 px, layer words 136-160 px, captions 56 px); the doc-page sentences are ~26 px, under G1's 0.04 H.
  They are the receipts, not the read.
- G4 by eye: one hero per frame, except the layer scenes. There the hero cell (640x640) and its receipt (1000x320) are 1.3:1, not 2:1.
  The receipt sits lower, dimmer and smaller in type, so the eye goes to the cell first.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] **Original concept, performed:** a company's assistant system drawn on the words, then @undefinedKi's own grid video used as the physical set.
  It splits into rows, pans cell to cell and stacks into DEMO/PRODUCT. Typing happens in ChatGPT's real input box.
- [x] **Every claim is real evidence in-world:** LinkedIn's ranking and definition, 9 doc pages (sentence boxes from the DOM), his quote, Avi's post and roadmap. The 6 months are labelled ours.
- [~] **5 parallel layers per beat:** yes. Ground and light, footage or his video, the moving diagram or strip, the type, the receipt, captions, the camera push and grain.
  The same pan-and-receipt move repeats in 3 scenes back to back, on purpose: it is the list's grammar. Each repeat changes colour, entry side and recap (reliability lights on its words).
- [x] **The voice is the timeline:** every event comes from `cue.ts`; cuts land on onsets for 88 %.
- [x] **Sound from the picture's own events:** 78 cues keyed to the same words (`src/audio/cues.json`), a stop before both AI ENGINEER hits, one note per stack tile.
- [x] **Numbers:** G0/G2/G3 pass, 0 strobe, -14.1 LUFS, cuts on onsets 88 % (target ≥ 40 %).
- [x] **New vs ONE BOT, 16 REPOS:**
  1. A creator's own video as a live, cut-up spatial set, phased to its 8 s loop across cuts (`ukSync`).
  2. A camera that lands on a DOM-measured sentence on 12 real doc pages.
  3. Face-tracked pins on stock footage.
  4. Cuts placed on the voice's onsets by `cutDelay`.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
1. **Cut on the voice, not before it:** measure cut→onset on the first preview. A scene `lead` plus the line's lead-in puts cuts ~0.13 s early; fix it with `cutDelay`, never by moving the voice.
2. **Planned stops are a -18 dB duck,** never digital silence (reel_qa counts 50 ms silent windows).
3. **Never scale a caption word by more than ~3 % without per-word margins;** an 8 % lift swallows the spaces.
4. **Words that arrive from oversize next to another word** grow away from it (outer transform origin).
5. **Stock with a face:** read the face position off a 1 fps sheet before pinning. Faces leave frame fast (m41645 at 1.6 s).
6. **Before encoding captured frames,** check the frame count = round(duration x fps) and the free disk space (two previews were written corrupt with C: full).
