# Review log: Sirf resume? 7 sites, zero AI slop

After every check (stills, motion check, final), log (master studio §17, motion-studio follow-up format):
1. a score from 1 to 10 per category;
2. the three biggest problems, with timestamps;
3. the fix for each, with numbers.

Then re-render only those sections. Facts and rights pass or fail on their own, regardless of the scores.

## Round 0: key stills, all 9 scenes (7 Dec 2026)
- **Deck stills:** folio showed its Monsoon section and relay its graph, so neither read as that site. Moved them to the
  filled name (2.4 s) and the hero + finished terminal (4.6 s).
- **CTA at 58.83 s:** the DM bubble sat over the entering avatar. Now the DM enters on "main" and leaves 0.22 s before
  "Aur", and the profile rises from y 860 (it was 1050, and the Follow button crossed the caption band).

## Round 1: 540 preview v1 (`out/resume7-sites_v1_preview_540x960_60fps_v1-old-words.mp4`, 7 Dec 2026)
| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 8 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 6 |
| Actor/mascot/product consistency | 9 |
| Media rights and attribution | PASS |
| Overall polish | 7 |

**Three biggest problems:**
1. **Word times were guessed inside each phrase** (an even split by characters). Every picture and sound cue keys off
   them, and they were off by up to 0.57 s (median 0.041 s over 171 words).
   - Worst: the CTA ending (karo −0.40, Tech −0.45, pe −0.57 s), because Liam pauses 0.65 s before "Trek". Also relay's
     "ek-ek tool tak" (+0.24 to +0.29 s) and "free components" (+0.18 to +0.20 s).
   - Fix: `vo.py` now takes each word's start and end from the take's own character times. A number spoken as several
     words ("150" = "one fifty") spans all of them.
   - Result: every rip word now sits within 70 ms of where it was, and the brand lands on the real "Tech pe… Trek".
2. **Digital silence** at 1.45-1.92 s (the dry open before "Banao") and 37.60-37.75 s (the stop before "Ye"): 12 silent
   50 ms windows (reel_qa FAIL). Fix: a room-tone floor under the mix (seeded, 120-2200 Hz, RMS 0.004). The pauses now
   measure about −45 dBFS. 0 silent windows; −14.1 LUFS, TP −2.0.
3. **The cover was a placeholder.** The first build also wrapped "SIRF RESUME?" over its subline. Fix: the hook's own
   deck of the 7 demo stills, with the headline on one line (150 px, 66 % width) and "AI slop" struck in marker. All of
   it sits inside y 240-1680.

**Numbers (v1, before the fixes):**
- **reel_qa:** 4/7. The 540 size fail is expected for the preview; 61.75 s fails "under 60 s"; 12 silent windows.
  −14.2 LUFS.
- **look.py:**
  - G0, G2 and G3 PASS: end hold 0.18 s; the final shot is 11.43 s = 19 %.
  - Cut sync 13/17 = 76 % (pros ~35 %).
  - Near misses at 5.62, 5.93, 16.50 and 24.45 s (the sound 90-127 ms before the picture). I first read these as
    detector noise. They were the guessed word times of problem 1: after the fix, cut sync is 18/18.
  - Mean luma change 3.1/255, below the human band (6.8). The reel is a dark desk with slow camera pushes: a question
    to watch, not a gate.
- **measure.py:** strobe 0 frames. Quarters: the CTA's dip at 60.0-60.5 s was the voice's real pause, which exposed
  problem 1.
- **STT:**
  - Scribe v1 read back all 9 lines as written. "Aceternity" came back as "S Eternity".
  - faster-whisper (small, hi) heard "Aceternity UI" at 10.18 s. The rest of its Hinglish is unreliable, as expected.

## Round 2: 540 preview v1 (`out/resume7-sites_v1_preview_540x960_60fps.mp4`, 8 Dec 2026)
Re-rendered with the real word times, the room tone and the new cover. Then the CTA chunks were re-rendered once more
with a slow push on the profile (1 → 1.035 from "Aur" + 0.3 s to "Trek" + 0.2 s), so Liam's 0.65 s pause before "Trek"
is no longer a 0.8 s still frame.

| Category | Score |
|---|---|
| Opening hook clarity and strength | 8 |
| Product/source accuracy | 9 |
| Mobile readability (360 px phone test) | 8 |
| Composition, camera continuity, depth | 8 |
| Motion quality, easing | 8 |
| Scene variety, retention | 8 |
| Music/voice/SFX sync | 9 |
| Actor/mascot/product consistency | 9 |
| Media rights and attribution | PASS |
| Overall polish | 8 |

**Numbers:**
- **reel_qa:** 5/7. The fails are the 540 preview size (expected) and 61.75 s against "under 60 s". It has 0 silent
  windows, −14.1 LUFS and 0 flat frames.
- **look.py:**
  - G0, G2 and G3 PASS: the final shot is 11.42 s = 18 %, and the resolved hold after "Trek" is 0.97 s.
  - Cut sync 18/18 = 100 % (pros ~35 %).
  - Loudness −14.1 LUFS, LRA 1.9, TP −1.9 dBFS.
  - Mean luma change 3.1/255, below the human band. What is alive between cuts: each site's own animation, the
    camera pushes, the cursor, the tag's step-back. The dark desk keeps luma changes small.
- **measure.py:** strobe 0. Quarters: the loudest is 2.00-2.25 s, the rip on "Banao". The pauses sit at −45 dB of
  room tone, not zero.
- **ffprobe:** h264 yuv420p bt709, 540x960 at 60/1, AAC, 61.750 s.
- **STT:** see round 1. The voice is unchanged.

**Three biggest problems left:**
1. **Length:** 61.75 s is 1.75 s over the channel's "usually under 60 s" (Sarvam ran 62 s). Cutting would mean
   re-voicing a line; I'm keeping it unless the user wants it shorter.
2. **The slop pages share one purple gradient look.** That's deliberate (it is what AI slop looks like), but seven of
   them could feel samey. Each one's headline and cards follow its niche.
3. **The tool tag covers the top 20 % of the window for ~1.6 s per beat.** It steps back to 0.74× at +1.6 s and leaves
   at +2.8 s, so the site's own action is never covered at its payoff word.

## Benchmark gate (docs/BENCHMARK_REPO_STUDIO.md), against ONE BOT, 16 REPOS
- [x] **Original concept, performed physically:** the slop page tears on the tool's spoken name, and the real page plays
  underneath. The claim ("these tools make non-slop pages") is performed by 7 live pages, not illustrated.
- [x] **Every claim is real evidence, in-world:**
  - the tools' real pages are in the hook, as our grabs;
  - each tag names the real repo path or registry components (factcheck F1-F6);
  - the demos are labelled fictional in their own address bars.
- [x] **≥ 5 parallel layers per beat:** the blurred ground of the same clip with its key light; the window with the live
  site; the camera push; the cursor; the tool tag; the rip halves; captions; and sound (rip + a pluck that climbs per
  site + impact + the beat's own foley).
- [~] **No action back to back:** the rip joint repeats 7 times by design (the user's ONE BALL format). What happens
  after it is different every time: scroll and straighten, type and beams, ink drawing, a ledger sum, key presses and
  drips, a fisheye scroll, particle steam.
- [x] **The voice is the timeline:** every cue is `ws(line, word)` from the take's character times; 18/18 cuts land on
  onsets.
- [x] **Sound from the picture's own events:** a rip per tear, a slam per page landing, keytaps under the terminal, a
  data burst under the beams, a pop on send, a click on Follow.
- [x] **Numbers match or beat it:** G0/G2/G3 pass, 0 strobe, −14.1 LUFS, cuts on onsets 100 % (bar ≥ 40 %).
- [x] **New capability ONE BOT didn't have:**
  - seven real websites built for the reel and captured frame-exact through a virtual-time harness, so live web
    pages (WAAPI, Motion, Three.js) play as frame-locked footage;
  - a new transition grammar: the page rip on the spoken word.

## Retro (at the end)
Every follow-up becomes a rule for the next reel. Also add them to motionmaxxing taste/verdicts.md.
