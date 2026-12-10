# Review log: LLM Rate Limiting (llm-rate-limit)

Each round (master studio §17, motion-studio follow-up format) records:
- a score per category;
- the three worst problems, with their timestamps;
- the fix for each, with numbers.

Facts and rights pass or fail on their own.

## Rounds 1-5: look-dev stills (2026-12-07)
Five still rounds over every beat (s1-s5). Fixed by eye:
- the hook label under the captions;
- "fits ✓" clipped;
- the gate hidden behind the frame (moved back and up);
- the race view cropped or sideways (now a pan across the stacked gateways to the quota store);
- the bucket readout clipped;
- the thesis stamps under the credit and caption bands;
- the CTA buttons under the credit (the URL moved onto the board, no DOM credit in the thesis or CTA);
- the card jumping where two moves overlapped (client → apigw and apigw → identity re-timed);
- two camera keys out of order (keys are now sorted, with a console check).

## Round 6: 540x960 motion check (2026-12-07)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 8 |
| Composition, camera continuity, depth | 7 |
| Motion quality, easing | 7 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 7 |
| Actor/mascot/product consistency | 9 |
| Media rights and attribution | PASS |
| Overall polish | 7 |

Three worst problems:
1. `34.58 s`: a one-frame strobe. The camera's fly from the limit panels to the bucket passed through the bucket readout
   plane, so a giant blurred "0" filled the frame. Fix: a hard cut on "token" (hold key at b_token − 0.03, new view at
   +0.001, starting at h 6.4 and pushing in to 6.0), added to CUTS. Re-captured frames 2058-2124 only. Strobe 1 → 0.
2. `4.80 s`: 100 ms of digital silence right after "Kyun?" (reel_qa: 2 silent 50 ms windows). The hook's held low A
   ended at 0.95 bar. Fix: ring it to 1.04 bar. 0 silent windows.
3. `cuts`: the flicks were buried under the bed. Fix: flicks on the hits bus at 0.5, with a 70 ms micro-stop before
   each cut. Cut sync went from 4 of 7 to 5 of 7 (71 %).

Numbers (preview after the fixes):
- **look.py:**
  - G0 PASS (74.87 s, audio);
  - G2 PASS;
  - G3 PASS (end hold 0.43 s, final shot 5.98 s = 8 %);
  - motion 2.6/255.
- **measure.py:** strobe 0.
- **reel_qa.py** (`--max-dur 76`): duration, silences and loudness PASS. The size fails only because this is the 540
  preview.
- **STT:** Scribe (`scripts/audio/scribe_check.py`, 2026-12-07) hears all 13 lines as written, every number included.
  The brand came back as "tech पे Trek".

## Round 7: 1080 final (2026-12-07)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 8 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 8 |
| Actor/mascot/product consistency | 9 |
| Media rights and attribution | PASS |
| Overall polish | 8 |

Three worst problems:
1. `38.16 s`: the true peak hit −0.5 dBTP after the AAC encode (the wav was −2.6). Cause: a loud ~10 kHz sibilant in
   the voice, not a click. Fix: a de-esser on the voice (4.5-11 kHz above its p90, up to −9 dB). Final: −2.6 dBTP.
2. `24.75 s`: "teen hazaar reserve" tied with the drop for the loudest quarter (−13.4 vs −13.6). Fix: stamp sfx gain
   0.7 → 0.5 and hero hits ×1.15. It is still a tie (−13.3 vs −13.4), and I left it: the limiter levels them, and
   crushing the voice would cost clarity.
3. `motion 2.7/255`: calm, below the human band. Kept: one continuous desk with a gliding camera; the energy is in the
   card moves and the 4 hard cuts.

Numbers (final `_ig`):
- **reel_qa.py:** 7/7.
- **look.py:**
  - G0 PASS (74.87 s, audio);
  - G2 PASS;
  - G3 PASS (end hold 0.43 s, final shot 8 %);
  - cut sync 5 of 7 (71 %).
- **measure.py:** strobe 0.
- **Loudness:** −14.0 LUFS, TP −2.6 dBTP, LRA 1.4 LU.
- **STT:** Scribe 13/13 lines as written.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] One real object carried through the whole film (the request card), never pinned
- [x] Receipts are the source's own drawings (sheet crops), each fact in docs/factcheck.md, "illustrative" on screen
- [x] Hook moves on frame 0; value by line 2 ("do alag cheezein")
- [x] Measured numbers: G0/G2/G3 pass, 0 strobe, −14.0 LUFS, cuts on onsets 71 % (≥ 40 %)
- [x] Original score, with a stop before the drop
- [x] CTA ≤ 25 % of the film (8 %)

## Retro: rules for the next reel
- Fly-throughs: check every long camera move with 8 frames across it. Make it a hard cut on a word when a prop crosses
  the lens.
- Measure the true peak on the ENCODED file, not the wav. AAC overshoots on loud sibilants; de-ess the voice.
