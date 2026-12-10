# NOTE: Sarvam AI, 47 roles, sirf coders nahi (sarvam-47-roles)

**Source:** an X post the user linked (7 Dec 2026): "🚨 Sarvam AI is hiring for 47 roles!". The user asked: "this is a job
hiring, make a reel on this ... full hook bazi and CTA". The post has no media, and (user, v2) its owner is never named. We did not repeat its number: we counted
the roles ourselves on sarvam.ai/careers and the Ashby job-board API on 7 Dec 2026. Every fact is in docs/factcheck.md
(F1-F20).

**The one idea:** the open roles are departures on a station's split-flap board. The hook lands MOTION DESIGNER and
TECHNICAL WRITER on an AI company's board. A 3D flap counter (the platform clock) drops 47, then 22 "outside engineering".
The proof is the real careers page and the real posting, on the station's enquiry kiosk. The CTA is the board itself
flipping to COMMENT SARVAM. Film grammar: NEWS_LAUNCH.

## v2 (2026-12-07): the user's intro, then the real page
The user: "India ke leading AI ... me khule 47 roles ... Sarvam India ki (5 seconds intro) ... after that real screen grabs
... young exciting voiceover", then "don't mention the owner of the post". So v2 opens on the user's line in 5.85 s, cuts to
the real careers page at 6.03 s, and has no post slip and no name anywhere. Liam reads brighter (speed 1.2, style 0.3,
speaker boost). v1 is kept: main_v1-old.js, vo_lines_v1-old.json, timeline/captions/events _v1-old, post/v1-old.

## Beats and what each buys (v2)
| # | Line (s) | Buys: the viewer believes... |
|---|---|---|
| 1 | hook (0.10-5.95) | ...India's AI company has 47 roles open right now (NOW HIRING board → counter drops 47 on "saintalees" → SARVAM AI / AI FOR INDIA) |
| 2 | source (6.13-11.10) | ...it's real: Sarvam's own careers page, 7 December, "47 Open Positions" ringed |
| 3 | reveal (11.28-17.27) | ...and not only coders: MOTION DESIGNER, TECHNICAL WRITER land on the board; counter 22 outside engineering |
| 4 | eng (17.45-24.70) | ...plenty for engineers: 14, the families lit as they are said |
| 5 | infra (24.88-31.93) | ...deep systems roles: counter 14 → 5, inference / kernels rows; security 5, DevSecOps to GRC |
| 6 | beyond (32.13-40.54) | ...the 22: Marketing 7, Sales/GTM 6, Partnership 3, Product 2, business + HR 4 |
| 7 | cities (40.72-46.48) | ...Bengaluru 35, Delhi 9, Mumbai 3, all full-time and on-site (real row, ringed) |
| 8 | tip (46.68-53.37) | ...what they ask: "3+ years", a reel, "We will notice your easing curves" (the real posting) |
| 9 | cta (53.59-60.88) | ...comment SARVAM for the list and the apply links; follow Tech pe Trek |

## What is real and what is ours
- **Real:**
  - phone-width captures of sarvam.ai/careers and of the Motion Designer posting (7 Dec 2026);
  - every role title, department, count and city, verbatim (the sums are checked in code);
  - the posting's own sentences, highlighted on screen.
  - (v1 also showed the post's text on a slip; v2 drops it.)
- **Ours:** the station, the board, the counter, the kiosk, the camera, the score and the CTA board. They are built in
  code (Three.js + numpy). No Sarvam logo is drawn on our board. No AI images, no people.
- **Opinion, not fact:** "leading" in the hook is the user's wording (factcheck F21).
- **Not claimed:** pay (no posting publishes it), interviews, "no coding needed". F3 counts by department, not by skill.

## Preview v2 (2026-12-07): the 540x960 motion check
- `out/sarvam-47-roles_preview_540x960_60fps_v2.mp4`: 62.028 s, 3,721 frames, H.264 + AAC, the final mix.
- v1 stays at `out/sarvam-47-roles_preview_540x960_60fps.mp4` (62.6 s). It names the post's owner: never post it.
- The full 1080 render **waits for the user's OK** (CLAUDE.md).
- Post kit: `post/caption.txt`, `post/cover.png` (the 47 counter, "SARVAM AI MEIN / KHULE 47 ROLES"), `post/captions.srt`
  (59 cues), `post/POSTING.md`. The v1 kit is in `post/v1-old/`.
- DM: `DM/SARVAM__sarvam-47-roles.txt`: 3 messages, 835 / 432 / 851 characters (unchanged; it never named anyone).

## QA numbers (preview v2)
- **reel_qa.py 6/7** (`--max-dur 64`): the only FAIL is the 540x960 size. Other results: H.264 yuv420p, AAC, 0 silent
  windows, −14.0 LUFS, 0 flat frames.
- **look.py** (`--expect 62.0 --expect-audio`):
  - G0 PASS (62.03 s);
  - G2 PASS;
  - G3 PASS (end hold 0.77 s; final shot 8.51 s = 14 %).
  - LRA 1.6 LU, true peak −3.0 dBTP on the encoded file.
  - 10 cuts detected, 8/10 on a sound onset (±80 ms). The two "misses" are in the hook: 1.73 s (+97 ms) and 3.28 s
    (+137 ms). Their flicks are placed on the cut, but they sit under the riser and Liam's words, so no 8 dB jump; the
    next onset is the word, which lands just after the picture by design.
  - Motion 2.1/255, below the human band (as in v1: the board is held between beats).
- **measure.py:**
  - strobe 0;
  - quarters: the drop on "saintalees" (2.25-2.50 s) is the loudest at −13.3 dB RMS, then 2.50-2.75 (−13.7);
  - dip: −0.5 dB over 2.03-2.17 s. The bed and SFX are gated to zero (mix_vo.py); Liam's "saintalees" starts at 2.08 s inside
    the gap, so the voice carries it.
- **STT:** Scribe hears all 9 v2 lines as written (the CTA needed seed 7: "Trek" had become "Track").
- **G5 (lint.mjs):** PASS on the DOM (the picture is a canvas).
- **G1 / G4, judged by eye** (out/look540_v2/sheet.jpg, 16 tiles): the real careers page fills the frame at 6-11 s ("47 Open
  Positions" ringed; the hero line underlined); one hero per frame (board, counter or kiosk screen).

## The v2 sheet, one sentence per frame (out/look540_v2/sheet.jpg)
1. The counter mid-flip into 47 under "company mein khule".
2. Wide: SARVAM AI / AI FOR INDIA tops the board.
3. The real careers page, "47 Open Positions" ringed, on "poori 47".
4. MOTION DESIGNER / TECHNICAL WRITER landing, the Technical Writer row lit.
5. The camera leaves the board for the engineering section (motion blur).
6. ENGINEERING 14, the API-platform rows lit.
7. The counter passing 34 on its way from 14 to 5.
8. The security page flipping in under 5 INFRASTRUCTURE.
9. The counter on 22, OUTSIDE ENG.
10. The board flipping to the partnerships page.
11. The counter on 4, BUSINESS + HR.
12. The real Motion Designer row, Full Time ringed.
13. The posting on the kiosk, mid-move.
14. The posting close: the highlighter on "We will notice".
15. CTA storm: 47 ALL ROLES / LIST + LINKS.
16. COMMENT SARVAM / TECH PE TREK, the department summary below.

## Still to improve
- Captions sit over the big line in the closest framings (e.g. 21 s), but the count stays visible.
- The hook's close framing crops the big lines at the right edge for the first second. This is intended (the frame edge
  crops a fragment), but a 360 px phone reads only "BACKEND E…".
- Overall motion is calm (2.1/255). If the user wants more energy: shorter holds on the counter, and a faster track in the
  beyond section.

## Retro rules (also in motionmaxxing taste/verdicts.md)
See docs/review_log.md § Retro:
- push and scroll need 0.7 s sharp between them;
- cap the scroll slide at one screen;
- use a Range's line rects for wrapped quotes;
- set the hero hit by loudness, not by sample peak;
- break runs of the same action.

## Re-make
```
cd projects/sarvam-47-roles/web && npx vite --port 54362 --strictPort --host 127.0.0.1     # the page
node scripts/capture/frames.mjs --events audio/events.json --gpu                              # sound events from the picture
python -I scripts/audio/score_sarvam.py && python -I scripts/audio/mix_vo.py
python scripts/audio/master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2.5
node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 62.028 --w 1080 --h 1920 --gpu   # ONLY after the user's OK
sh scripts/encode.sh out/frames_1080 out/sarvam-47-roles_1080x1920_60fps.mp4
```
