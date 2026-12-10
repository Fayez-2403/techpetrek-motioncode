# Review log: Feed ka Muqabla

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 1: stills, contact sheet and the 540x960 motion check with sound (2026-11-28)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 (frame 0 = Twitter's own page, already pushed in on "31 million followers", ringed by 1.6 s) |
| Product/source accuracy | 9 (every number on screen is on the captured page; the hybrid is said as a "plan") |
| Mobile readability (360 px phone test) | 8 (grabs at 2.45-2.5x inside a 964 px jharokha; taraazu labels 76 px with stroke) |
| Composition, camera continuity, depth | 8 (one stage world; whip pans = jawab; blurred-mehfil backdrops behind every diagram) |
| Motion quality, easing | 7 (land eout, springs on gestures; drawings on twos keep the mean motion low) |
| Scene variety, retention | 8 (27 shots: grabs, stage, inbox wall, storm, avalanche, 500-wall run, lattoo, taraazu, milan, merge, moon-logo) |
| Music/voice/SFX sync | 8 (lines on the 100 BPM grid; cut sync 49 %; claps kept off first consonants) |
| Actor/mascot/product consistency | 8 (Bhejo always left/saffron, Maango right/emerald, colours mean push/pull everywhere) |
| Media rights and attribution | PASS (real pages captured live, credited in the caption; no logos outside them; superstar fictional) |
| Overall polish | 8 |

Three biggest problems (all fixed in this round):
1. `0-1.3 s`: the hook opened on the page zoomed out (body text ~16 px at 1080) -> opens at 1.75x already centred on the key lines (v0 0.75, window 620 -> 482), punch to 2.5x by 1.7 s.
2. `27.1 s / 47.5 s / 53.4 s`: final-mix STT heard "dikhna" (likhna), "mila" (milan), and the usool line as unclear -> no clap within 70 ms of a line start, claps ducked 0.78 under voice, chorus copies fade in over 150 ms and sit at 0.38, the clasp moved to 150 ms after "milan", the unison partner at 0.55. Re-check: "likhna sasta", "dono ka milan", "gharana nahi, trade-off chuno" all heard right.
3. `40.6-46 s`: the taraazu was too big to show the beam tipping, and `39-40 s` Munni covered the lattoo -> taraazu at 0.82 with the whole beam in frame (PUSH pan drops on "likhna mehnga", beam levels on "padhna slow"); Munni moved clear of the lattoo.

Also fixed before the motion check: the voice. Line STT heard "But" for "par" (q3 -> "lekin"), and both voices said "ride" for "write" (j1/j1b -> likhna/padhna, with WRITE/READ as labels). The brand came back as "Take petrek" / "Tech par track", so the CTA now uses the full channel sign-off "टेक पे ट्रेक: complex tech, simple, और interesting!".

Numbers (out/feed-muqabla_v1_preview_540x960_60fps.mp4):
- reel_qa.py: 5/7. 0 silences, -14.2 LUFS, 0 flat frames. The fails are expected: 540x960 is the preview size, and 60.86 s is over the "under 60 s" line by 0.86 s.
- look.py: G0 PASS (60.86 s, audio). G2 PASS. G3 PASS (ends mid-motion, final shot 3.73 s = 6 %). 39 cuts detected, mean shot 1.52 s.
- G1 by eye: every grab is ringed and readable at 2.45-2.5x. G4 by eye: one hero per frame.
- Cut sync: 19/39 = 49 % (chance about 38 %).
- measure.py strobe: 0 frames. True peak after AAC: -3.4 dBTP.
- Motion: mean luma change 1.9/255 is below the human band (ink cels on twos, held sets). Noted, not hidden.
- STT (Scribe, encoded preview audio): every line right. Soft spots that vary between runs: "par likhna" once came back as "aur likhna", "Toh faisla" sometimes as "Do faisla", and the brand as "Tech pet Trek" / "Tech pe track".

Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md):
- [x] **Concept:** original (a qawwali muqabla IS the comparison), and the heroes perform it. Slips physically fly into inboxes or get pulled, the wall buries a party, and a scale tips under real weights.
- [x] **Evidence:** every claim is real (Twitter's own figures on the captured High Scalability page), shown in-world through a jharokha.
- [x] **Layers:** every beat has 5+ layers (sky/moon, wall + lanterns + garlands, stage + parties clapping, a hero prop, audience, captions). No action repeats back to back; push and pull alternate.
- [x] **Timeline:** the voice and the 100 BPM grid; cuts on beats and whips.
- [x] **Sound from the picture:** 92 events from film.shots.events().
- [x] **Measured:** G0/G2/G3 pass, 0 strobe, -14.2 LUFS, cut sync 49 % (>= 40 %).
- [x] **New vs ONE BOT, 16 REPOS:**
  - a two-voice battle format with a chorus synthesized from the leads' own takes;
  - a seated rig;
  - a computed cusped-arch mask (the jharokha);
  - a mechanical trade-off visual (the taraazu);
  - a qawwali score (keherwa, group claps, a crowd "waah").


## Round 2: v2 → v4, the song (2026-11-29)
The user asked for three things:
- a qawwali banter with a smooth song, in complete conversational sentences (v2, 72.4 s);
- the gharana explanations sung, not read (v3, 77.7 s);
- to learn from lj.techie's S3-vs-CDN reel. They chose "full song + diagram panel" (v4, 98.2 s).

| Category | v4 score |
|---|---|
| Opening hook clarity and strength | 8 (sung interview question + the title board at frame 0) |
| Product/source accuracy | 9 (every sung fact STT-heard in the mix; "Twitter ka plan" spoken; the board shows only the real page lines) |
| Mobile readability (360 px phone test) | 8 (near-full-width real-page crops, 40-60 px board text, pill captions) |
| Composition, camera continuity, depth | 7 (the split screen is new: the board is calm, the mehfil below carries the motion) |
| Motion quality, easing | 6 (mean luma change 0.8/255: the board is mostly still between reveals) |
| Scene variety, retention | 8 (10 board steps, the camera follows the singer, a repeated chorus hook) |
| Music/voice/SFX sync | 8 (the song IS the timeline; pieces joined on the beat; cut claps) |
| Actor/mascot/product consistency | 8 |
| Media rights and attribution | PASS (an original song made with ElevenLabs Music; real pages credited; the reference studied, not copied) |
| Overall polish | 8 |

Three biggest problems (fixed):
1. **The sung pieces missed or garbled lyrics.** A 4 s window made the model skip the vocals; English loanwords blurred ("inbox" became "in baat", "Twitter" became "Paper").
   - The fix: ~11 characters per sung second; pure-Hindi chorus words ("daak"); a must-hear + recall gate with up to 4 re-rolls; "Twitter ka plan" moved to a spoken aside.
2. **The song came to 124.8 s.** The beat tracker missed beats in the tails, so tails were left in.
   - The fix: a regular beat grid per piece, cuts half a beat before and a quarter beat after the singing, and the middle chorus dropped. Now 98.2 s.
3. **The real-page cards were unreadable** (a 520 px crop).
   - The fix: 880 px crops around the key lines; board text 40-60 px; "COMMENT: FEED" fits its badge.

Numbers (out/feed-muqabla_v4_preview_540x960_60fps.mp4):
- reel_qa: 5/7. 0 silences, -14.0 LUFS, 0 flat. The fails are the preview size and 98.2 s.
- look.py: G0, G2 and G3 pass; the final shot is 4 %, ending mid-motion.
- Cut sync: 4 of 8 detected cuts = 50 %. A split-screen cut changes half the frame, so the detector sees few cuts.
- Strobe: 0. True peak: -3.4 dBTP.
- STT (final mix):
  - every fact is heard (teen lakh reads, chhah hazaar writes, 31 million, paanch minute, 500, Twitter ka plan, trade-off chuno);
  - sung "feed" sometimes comes back as "bheed";
  - the chorus is softer than its lyric.
- Benchmark gate: [x] concept, [x] evidence, [x] layers, [x] the song as the timeline, [x] sound from events, [x] measured.
  - **New vs ONE BOT:** a sung duet assembled from STT-gated generated pieces, a split-screen teaching board synced to the lyrics, and karaoke captions with keyword pills.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
