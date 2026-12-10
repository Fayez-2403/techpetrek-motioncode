# NOTE: Anatomy of an AI Software Factory, one ticket down the line (ai-factory-line)

**Source:** Akshay Pachaar's X article "Anatomy of an AI Software Factory" (6 Dec 2026) and his MIT repo
github.com/patchy631/ai-software-factory (cloned read-only to `projects/_dl_ai-software-factory` @ e7a7b67).
The user asked for "a director level very fine build sexy animation top notch reel", with a CTA, using every skill.

**The one idea:** a factory is a line, not a smarter worker. So the reel is a 3D paper-craft factory hall in the repo's
own README-banner grammar: warm ink and watercolour, wooden roller lines, folder-tab station plates. The camera rides ONE
real ticket (T-002, "Search papers by title or author") down it. Every ticket position, status chip, stamp, lamp, door
and clock is read from the repo's committed run records (`factory/runs/T-002/T-006/T-011.json`, 2 Dec 2026) against a
factory clock keyed to Liam's words. The third ticket (T-006) passes inspection and is stopped by a hard rule
(539 > 400 lines): the andon is the turn.

## Beats and what each buys
| # | Line | Buys: the viewer believes... |
|---|---|---|
| 1 | hook (0.12-6.39) | ...this is real: Lauren Tan's actual monthly PR bars (68 → 3,127) rise as paper stacks |
| 2 | pain (6.69-12.36) | ...my own setup is the problem: three sessions on one checkout, two fight over one file, all say "done" |
| 3 | turn (12.71-17.91) | ...the model is not the fix: the hall powers on station by station, drop on "factory" |
| 4 | source (18.21-22.11) | ...it's open source: the README banner and the ticket board |
| 5 | spec (22.39-29.26) | ...done is defined first: the press stamps 6 criteria, each with its proof |
| 6 | worktree (29.54-34.28) | ...no one breaks anyone: three booths, three real worktree branch names |
| 7 | inspect (34.56-41.85) | ...the checker can't cheat: a magnifier with no hands, the verdict "check 20/20, e2e 35/35" |
| 8 | merge (42.13-47.38) | ...one at a time: the airlock, spec → main in 9 min 11 s |
| 9 | andon (47.83-55.44) | ...rules beat vibes: T-006 passes everything and still stops, 539 > 400, the cord, needs-human |
| 10 | kaizen (55.74-59.50) | ...the line learns: runs/ and kaizen.md |
| 11 | thesis (59.82-63.26) | ...the takeaway: a ribbon lights the whole process |
| 12 | cta (63.66-68.40) | ...what to do: comment FACTORY, follow Tech pe Trek |

## What is real and what is ours
- **Real:** the run records, branch names, verdict text, the diff stat (8 files, +163/−8), `maxDiffLines: 400` and
  the cli.ts rule (docs/factcheck.md F1-F23); the README banner and repo page capture; Lauren Tan's slide (as published
  in the article, credited); the app's before/after screenshots from the repo.
- **Not run by us:** the factory and its tests were NOT executed. The permission system denied running the downloaded
  repo's code (npm ci / tests), and that was respected. Every receipt is the repo's own committed record, never "our run".
  A live run needs the user's permission.
- **Ours:** the hall, the machines, the camera, the captions, the score (numpy), the CTA wall. Abridged spec lines are
  labelled "abridged".

## Final render (2026-12-07)
- **Upload copy:** `out/ai-factory-line_1080x1920_60fps_ig.mp4` (69.15 s, 4149 frames, 144 MB, 16.7 Mb/s).
- **Master:** `out/ai-factory-line_1080x1920_60fps.mp4` (234 MB, 27.1 Mb/s, CRF 14).
- **Earlier versions kept:** `*_v1-old.mp4` (camera fly-through strobes at 55.7 s / 59.7 s, the cut flicks buried) and
  the 540 previews.

## QA numbers (final _ig)
- **reel_qa.py 7/7** (`--max-dur 70`): 1080x1920, h264 yuv420p, AAC, 69.150 s / 4149 frames, 0 silent windows, −14.0 LUFS,
  0 flat frames.
- **look.py:**
  - G0 PASS (69.15 s, audio present);
  - G2 PASS;
  - G3 PASS (end hold 0.43 s, ends mid-motion on the cursor press, by design; final shot 63.58-69.15 = 5.57 s, 8 %).
  - Cut sync 8 of 11 (73 %), up from 4 of 11 (36 %) before the micro-stop fix.
  - LRA 1.9 LU, TP −2.3 dBFS.
  - Motion 4.3/255, just under the human band (4.4-9.8): a camera that rides, not one that whips.
- **measure.py:** strobe 0 (v1 had 2: frames 3340 and 3584); quarters: the loudest 0.25 s is 17.25-17.50 s, the drop on
  "factory" (−12.3 dB RMS); the stop before it is the quietest (13.5-14.0 s, −45 dB, room tone).
- **G1 / G4 by eye (look1080c/sheet.jpg):** every receipt is shot close (verdict, branch names, 539 > 400, the clock);
  one hero per frame (the ticket, or the station acting on it).

## Fixes in the last round (numbers)
1. **Strobe at 55.70 s and 59.78 s.** The camera lerped through the hall in the 1 ms before a J-cut key. Fix: a hold key
   before each J-cut (wt, insp, kaizen, thesis, cta). Strobe 2 → 0.
2. **Cut sync 36 %.** The cut flicks sat in the ducked sfx stem, about +2 dB over the bed, under the 8 dB onset threshold.
   Fix: the flicks moved to the hits stem at 0.5, plus a 70 ms micro-stop before every cut (music and sfx −14 dB, 8 ms
   ramps; `mix_vo.py dip()`). Result: 73 %.
3. **70 ms of digital silence at frame 0.** Fix: room tone (lowpassed noise plus 73 Hz) under the first 0.22 s. reel_qa
   now reports 0 silent windows.

## What I'd still improve
- Motion sits just under the human band: a little more travel in the kaizen and thesis holds.
- A live run of the factory on the demo app, with the user's permission, would turn the receipts into our own footage.
