# NOTE: LLM Rate Limiting, one request, the whole pipeline (llm-rate-limit)

**Source:** Akshay Shinde's X post "LLM Rate Limiting - System Design Architecture" (@ConsciousRide, 6 Dec 2026), which
has 3 hand-drawn sheets (4096x2560), saved in `projects/_dl_llm-rate-limit/`. The user: "make a sexy reel on this one,
reel no 2", without asking anything, rendered at 1080.

**The one idea:** his diagram IS the world. Sheet 1 is the floor of a wooden desk, and its boxes rise as paper blocks
wearing their own drawing. ONE request card ("POST /v1/chat/completions", max_tokens 1000) travels his path and changes
state on Liam's words: identity chips dock, estimate rows fill, the 429 and ADMIT stamps land. The hook is the paradox in
one image: the card sits in a wooden "context window" frame marked "fits ✓", and a 429 stamp still lands on it.

## Beats and what each buys
| # | Line | Buys: the viewer believes... |
|---|---|---|
| 1 | hook (0.12-4.95) | ...my request fit, so why 429? |
| 2 | turn (5.20-8.50) | ...context window ≠ rate limit (a gate arm drops) |
| 3 | source (8.70-11.72) | ...this is a real diagram: drop on "diagram", the boxes pop in path order |
| 4 | identity (11.92-18.60) | ...identity is server-derived: org/project/principal dock; "never trust the client" note peels up |
| 5 | estimate (18.80-25.82) | ...tokens are reserved before inference: 2,000 + 1,000 = 3,000 |
| 6 | limits (26.02-34.14) | ...RPM ≠ TPM ≠ concurrency: Q1's pop-up panels; a 10-token and a 10k call both make one tally |
| 7 | bucket (34.34-40.70) | ...the bucket math: 7,000 → 4,000, refill 2,000/s (hard cut on "token") |
| 8 | race (40.95-48.85) | ...why atomic: two gateways both read 3,000, both admit, 6,000 over-admit; the green clamp |
| 9 | decision (49.10-54.07) | ...admit / queue / 429 + Retry-After: 20 |
| 10 | slot (54.27-58.40) | ...a concurrency slot is held until the stream ends (19/20 → 20/20) |
| 11 | reconcile (58.65-63.62) | ...actual 2,600, the 400 unused go back |
| 12 | thesis (63.92-68.66) | ...rate limiting is a pipeline: ① estimate ② reserve ③ admit ④ reconcile drawn across sheet 1 |
| 13 | cta (68.96-74.1) | ...comment LIMIT for the 3 diagrams, follow Tech pe Trek |

## What is real and what is ours
- **Real:** the 3 sheets and crops of their own boxes (the block tops, the Q1/Q5/Q7 panels, the red note); every number is
  the sheet's own illustrative example (docs/factcheck.md F1-F18), and the credit line says "illustrative" on every
  diagram beat. 429 per RFC 6585.
- **Ours:** the desk, the blocks, the request card, the bucket, the rack, the reconcile panel, the camera, the score, the
  CTA board (all drawn in code from the sheets' text). No provider is named or said to work this way. No AI images.

## Final render (2026-12-07)
- **Upload copy:** `out/llm-rate-limit_1080x1920_60fps_ig.mp4` (74.87 s, 4492 frames, 132 MB, 14.1 Mb/s).
- **Master:** `out/llm-rate-limit_1080x1920_60fps.mp4` (196 MB, 21.0 Mb/s, CRF 14).
- **Preview:** `out/llm-rate-limit_preview_540x960_60fps.mp4` (same cut, final mix).

## QA numbers (final _ig)
- **reel_qa.py 7/7** (`--max-dur 76`): 1080x1920, h264 yuv420p, AAC, 74.867 s / 4492 frames, 0 silent windows, −14.0 LUFS,
  0 flat frames.
- **look.py:**
  - G0 PASS (74.87 s, audio);
  - G2 PASS;
  - G3 PASS (end hold 0.43 s, ending mid-press by design; final shot 5.98 s = 8 %).
  - 7 detected cuts, 5 on a sound onset (71 %).
  - LRA 1.4 LU, true peak −2.6 dBTP.
  - Motion 2.7/255, below the human band (4.4-9.8). The camera glides over one continuous desk; what stays alive between
    beats is the card in flight, the counters and the camera drift.
- **measure.py:**
  - strobe 0 (the 540 check had 1 at 34.58 s; fixed);
  - quarters: the drop on "diagram" (9.50-9.75 s, −13.4 dB RMS) and "teen hazaar reserve" (24.75-25.00 s, −13.3) are tied
    within 0.1 dB at the top, with the 429 stamp next (−13.5). The master limiter levels them; I did not crush the voice
    to force a winner.
- **STT:** Scribe hears all 13 lines as written, every number included.
- **G1 / G4 by eye (look1080/sheet.jpg):**
  - every number is read close on the card, the readout, the quota store or the reconcile bars;
  - one hero per frame (the card, or the object acting on it);
  - the "Saare" tile is the blurred first frame after the decision cut (cut blur, by design).

## Fixes after the motion check (numbers)
1. **34.58 s strobe:** the camera flew through the bucket's readout plane. Fixed with a hard cut on "token" and
   frames 2058-2124 re-captured.
2. **4.80 s, 100 ms of digital silence after "Kyun?":** fixed by ringing the hook bass to 1.04 bar.
3. **Cut flicks inaudible:** moved to the hits bus, with a 70 ms micro-stop before each cut. Cut sync 4/7 → 5/7.
4. **True peak −0.5 dBTP after AAC:** a loud ~10 kHz sibilant at 38.16 s made the encoder overshoot. Fixed with a
   de-esser on the voice (4.5-11 kHz above its p90, up to −9 dB): −2.6 dBTP in the final.

## What I'd still improve
- Motion is calm (2.7/255): a little more travel on the long dock-to-dock glides would bring it towards the band.
