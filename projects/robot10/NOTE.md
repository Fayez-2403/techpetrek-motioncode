# NOTE: Robot kholo, 10 repos (v1 preview, 9 Dec 2026)

**Idea:** a teardown of one rover and of the viral list together. Each part opens on its repo, with the repo's real GitHub page
(phone-width capture, 9 Dec 2026) sliding in above it. Four claims in the list turned out to be out of date, and each is shown on
camera with its own page receipt. The parts snap back into a grid of the 10 cards, with the 6 Google/DeepMind ones edged orange,
then the rover parks where it started (loop).

**What's real:**
- the GitHub pages and their numbers (API, 9 Dec 2026);
- the Menagerie preview images;
- MediaPipe 1.1.1 ObjectDetector on the robot's eye frame: cup 0.676, laptop 0.417 (docs/receipts.md).

**Illustrative:** the robot, the MuJoCo-style ghost twin (MuJoCo was not run), the ROS pulses, the lidar map and the ER points.

**Gates** (out/robot10_v1_preview_540x960_60fps.mp4):
- **G0:** PASS. 73.90 s matches the plan; audio present.
- **G2:** PASS. No run of more than 3 flat frames.
- **G3:** PASS. End hold 0.15 s (it ends mid-motion, on the rover); final shot 16.73 s = 23 %.
- **G1 (by eye):** each card fills about 0.88 W, but the page text measures about 0.012 H, under the 0.04 H guide. This is
  flagged, not fixed: the key line of each card is also spoken and captioned.
- **G4 (by eye):** one part and one card per frame. The wrap grid is the planned exception.
- **reel_qa:** 5/7. The two misses are the 540 px preview size and the 73.9 s length (over the 60 s rule).
- **Loudness:** −14.0 LUFS, true peak −2.8 dBTP; 0 strobe frames.
- **STT (Scribe):** every line is heard as written, after re-takes of r03 ("Menagerie" now written in English) and r05
  (rephrased twice: the hyphenated Devanagari "Arduino-ESP32 से इसे" stretched the take to 10 s).

**What I would still improve:**
- the 74 s length;
- larger page text, for example a 2x punch-in on the key line;
- a real MuJoCo run, if the user allows `pip install mujoco`.
