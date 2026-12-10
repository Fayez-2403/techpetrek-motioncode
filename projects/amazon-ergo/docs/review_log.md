# Review log: Amazon Ergo

## Round 1: stills r1-r3 (2026-12-02)
Three biggest problems:
1. `0.0 s`: frame 0 black (the chess tile faded up from opacity 0) → it stands in place from t = −1.
2. `7-11 s`: the "stepped" history poked in at the right edge and a hero-image corner sat over the tile → older demos stand in a row on the floor under the main tile; page panels leave instead of stepping.
3. `10.2 s`: Fourier unreadable (thin lines in a big dark frame) → cropped to the drawing, 1.74×.
Also: floor pills mirror-wrote in the reflection → overlays on layer 1 (not reflected).

## Round 2: preview v1 (540×960 with sound)
| Category | Score |
|---|---|
| Opening hook | 7 |
| Source accuracy | 9 |
| Mobile readability | 6 |
| Composition / depth | 7 |
| Motion / easing | 6 |
| Variety / retention | 5 |
| Music / voice / SFX sync | 7 |
| Rights and attribution | PASS |
| Overall polish | 6 |

Three biggest problems:
1. `0-39 s`: 0 cuts (one continuous camera), motion 2.0/255 → a shot list of 22 shots cut on Liam's words.
2. `26.6-35.8 s`: the CTA grid held 9 s with only lighting changes → a close-up cut to each way card (its receipt readable).
3. `12-26 s`: page text too small at full width → close shots on each measured highlight box.

## Round 3: preview v2 → v3
v2: strobe 1 frame at 33.23 s (a 40 ms gap between two CTA shots = a camera sweep); end hold 0.42 s; cut sync 39 %.
Fix: contiguous shots; the final drift ends at "ERGO" + 0.7 s and the shimmer/grain freeze (resolved hold); a soft
transient on every cut from the scene's own cut list. Re-captured 28.3-35.8 s and 36.5-39 s → **v3**.

| Category | Score |
|---|---|
| Opening hook | 8 |
| Source accuracy | 9 |
| Mobile readability | 8 |
| Composition / depth | 8 |
| Motion / easing | 8 |
| Variety / retention | 8 |
| Music / voice / SFX sync | 8 |
| Rights and attribution | PASS |
| Overall polish | 8 |

Numbers (v3): G0/G2/G3 PASS (end hold 0.77 s, final shot 8 %), 18 cuts, 44 % on onsets, strobe 0, −14.0 LUFS, TP −2.2.

## Carousel round 1
Problems: the brand plate on pages 1-3; page 2 a wall of 4 unreadable panels; page 4 said "Tech pe Trek" twice; headline
and buttons mirrored in the floor. Fixes: brand only on page 4; page 2 one panel at a time (1.5 s each, its own ring);
page 4 headline "Follow for daily AI drops"; layer 1. All four pages: strobe 0.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md)
- [x] Original concept performed physically: the prompt tile flips into the product it produced.
- [x] Every claim is real evidence in-world: the page's own demo files running, the page's panels with DOM-measured rings.
- [x] ≥ 5 layers per beat: tile flip/landing + the real file playing + typed prompt and live word counter + ring draw-on with spotlight dim + camera cut/drift + captions + the floor reflection + the history row.
- [x] The voice is the timeline: every cut, flip and ring lands on its word.
- [x] Sound from the picture's events: a typing tick per word at its real time, flip whooshes, ring clicks, cut transients.
- [x] Numbers: G0/G2/G3 pass, 0 strobe, −14 LUFS, cuts on onsets 44 %.
- [x] New capability: the launch page's OWN interactive demos decoded from its data and run unchanged, stepped frame-exact by a virtual clock.
