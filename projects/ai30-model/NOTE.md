# NOTE: One model, 30 lectures (ai30-model)

**Source:** the user's "comment AI" DM doc (Google Doc, exported 2026-12-01 → docs/source_doc.txt): 30 free AI videos and
courses. The user asked for a reel that flexes the courses and shows their real material; concept picked by the user:
"One model, 30 lectures"; length up to 70 s.

**The one idea:** the 30 lectures are the 30 parts of one model. A transformer tower is built floor by floor on Liam's
words (neurons → tokens → attention → GPT block → training → using LLMs → agents → big picture), and every lecture is
its own real footage on a screen that flies in while it is named and docks into the floor it teaches, where it keeps
playing. When all 30 are in, a forward pass runs up the tower and the finished model "writes" the CTA: Comment, AI.
Cover the logo and it still only works for this list.

## What is real and what is ours
**Real:**
- 29 clips, each the video's own 4 s at **YouTube's "Most replayed" peak** (yt-dlp `heatmap`, highest point outside the
  first 60 s / last 90 s), 1.0x, channel named on every card. #29 (Ilya) is the exception: the peak frame shows the
  interviewer, so the clip is Ilya on camera at the "We are squarely an age of research company" chapter; its card has no
  "most replayed" label. #01 has no unique video (its 3 videos are singles on the list), so it docks as its playlist card
  (3 real thumbnails + the playlist's own description line).
- Every number from YouTube's metadata, fetched 2026-12-01 (docs/lectures.json): titles, channels, durations, views,
  playlist sizes, the heatmap curve drawn under each clip, the totals: **126 unique videos, 151.7 hours** (deduped by video
  id). The odometer on the plinth adds each lecture's own new hours as it docks and lands on 151.7.
- The tokens floor is GPT-2's real split of our phrase (tiktoken `gpt2`): " GPT" really becomes " G" + "PT".
- Every spoken claim is a row in docs/factcheck.md.

**Ours:** the tower, the world and every floor mechanism (illustrations: the neuron pulses, the attention arcs, the
growing block stack, the loss curve shape, the generation bubble, the agent ring, the beacon), the curriculum order
("floor map is ours" on screen), the score.

**Doc problem found:** item #04's link in the doc returns HTTP 400 (a trailing `_` was lost). Working link:
`https://www.youtube.com/playlist?list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT_` (in the DM; the user should fix the doc).

## Beats (each buys one belief)
| t (s) | Beat | Buys: the viewer… |
|---|---|---|
| 0.0-3.0 | flash-forward: whip down the finished, lit tower; "151.7 hours" lands, "₹0 · bilkul free" | …this is huge and free (hook, value in line 1) |
| 3.0-6.6 | hard cuts on the names: Stanford, MIT, Karpathy, Ilya (their real footage) | …these are the best teachers there are |
| 6.8-9.6 | pull back to the whole tower on "model" | …the 30 make one thing |
| 9.6-11.5 | VHS rewind un-builds it to the empty plinth, 0.0 h | …let's build it from zero |
| 11.5-55 | 8 floors slam in; 30 lectures dock on their words; the odometer climbs | …each lecture is one real part of the model |
| 60.9-63.7 | pull back: 126 videos, 151.7 h, ₹0; a forward pass runs up the tower on "model" | …it is one complete path |
| 63.7-68.2 | the roof's output panel types Comment → AI; "saare 30 links DM mein" | …comment AI (CTA) |

## QA numbers (540×960 preview v3, 2026-12-02)
File: `out/preview/ai30-model_preview_v3_540x960.mp4` (68.217 s, 4,093 frames at 60 fps). Rounds in docs/review_log.md.
- **look.py:** G0 PASS (68.22 s vs 68.2 planned, audio present); G2 PASS; G3 PASS (end hold 0.67 s, final shot 12.15 s =
  18 %). 29 cuts, mean shot 2.27 s, 13 of 29 on a sound onset (45 %). Motion 4.0/255, just under the human band (4.4-9.8).
- **G1 / G4 by eye** (look_v3/sheet.jpg): clips readable at 0.27 H, card titles ≈ 0.025 H (under the 0.04 H rule; they
  read on a phone); one hero per frame (an outgoing screen is ≥ 2× smaller). **G5:** no HTML chrome (canvas + captions).
- **measure.py:** strobe 0 frames (v2 had 1 at 35.80 s, fixed); −14.0 LUFS, true peak −2.6 dBTP, LRA 1.5 LU.
- **reel_qa.py 4/7:** the fails are the preview size (540), 68.2 s > 60 s (the user allowed up to 70 s) and the planned
  150 ms stop before the flex hit (60.75 s).
- **Voice:** Scribe hears all 12 lines as written (2 retakes: LLaMA → लामा; "saare 30" was heard "30.5" → "sabhi 30").
- **Not fixed:** a soft bloom flare on the GPT-block stack; card titles could be bigger.

Earlier cuts kept: v1 (blank late textures), v2 (one strobe frame).

## Final render: 1080×1920, 60 fps (2026-12-02)
- **Files:** `out/ai30-model_1080x1920_60fps_ig.mp4` (upload copy: CRF 16 capped 28 Mb/s, 242 MB) and the master
  `out/ai30-model_1080x1920_60fps.mp4` (CRF 15, preset slow, tune film, 487 MB, 57 Mb/s: the film grain is expensive).
  SSIM upload vs master 0.968 (the grain). H.264 High yuv420p, BT.709, AAC 320k.
- **Sharp:** the lecture clips re-packed at 1120 px (2× the preview, never above the 1080p source); frames JPEG q97.
- **reel_qa 5/7:** the fails are the planned 68.2 s length and the planned 150 ms stop before the flex hit. G0/G2/G3 PASS
  (end hold 0.67 s, final shot 18 %), 29 cuts (45 % on onsets), strobe 0, −14.0 LUFS, true peak −2.8 dBTP.
- **Memory lesson:** each of the 29 clip sequences cached 30 decoded 1120-px frames; three 1080 workers grew the page file
  by ~6 GB. Cache 8 per sequence + one worker. A guard stopped the workers at 2.48 GB free once; the capture resumed safely.

## Follow-ups that became rules
1. **Upload every static canvas texture at load (`renderer.initTexture`).** In a long Puppeteer capture Chrome discards
   2D canvas contents under memory pressure; textures first shown late came up blank (cards, flex type, CTA chips).
2. **Video planes sit under the bloom threshold** (colour ×0.84): white slides and notebooks otherwise glare.
3. **A lecture named on the last word of a line gets no hold time** before the camera moves on: dock it a word earlier.
4. **Dedupe totals in docking order and let singles count where they dock**, or the counter stalls on a famous video.
5. **A screen that replaces another cuts in at full opacity** (it can still land from oversize). A 4-frame opacity ramp
   over a bright screen reads as a one-frame dark dip: `measure.py strobe` caught it. The outgoing card clears in real
   time (0.1 s), not on the eased dock curve, or both cards sit on screen together.
