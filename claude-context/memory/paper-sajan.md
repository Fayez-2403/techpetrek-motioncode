---
name: paper-sajan
description: "SAJAN developer-aura reel (projects/paper-sajan, 2026-11-08): 25 s, real stock traced to hand-drawn line animation + lime aura, NO generated images (user's order); song 105.18-130.20"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-08T05:16:11.998Z
---

**Where it came from:** this reel followed the rejected dev-life film. The user's references were i.iz.jae anime lyric reels. The user rejected a generated bride/origami version: "the story has to be the developer… don't create any picture".

**The rule from that:** for this user's developer story, use NO generated images. Real footage is traced into anime line art with `scripts/sketch_video.py`:
- XDoG ink;
- CLAHE, plus a `--soft` bilateral filter for textured shots;
- the figure cel-shaded from MediaPipe tasks segmentation (`tools/selfie_segmenter.tflite`; the old `mp.solutions` API is gone);
- a lime rim aura;
- drawings held on twos.

**Look:** dark paper #0d1014, cream ink, lime #c8ff3a for the aura. Lyrics are handwritten in Kalam (OFL).

**Song window (105.18–130.20 s):**
- 109.94–112.84 is the breath;
- the bass returns at 112.845, which is where the aura ignites;
- the lyric words: Sajan 111.98, sajan 113.38, teri 114.12, dulhan 114.6, tujhko 115.38, pukare 116.22, aaja 117.2;
- the last kick is at 128.62, where the laptop lid closes;
- the song decays to silence around 130, which carries "log off.".

**Status:** the preview is done; the full 1080 render awaits the user's OK.

See [[rejected-dev-life-film]], [[dev-life-aura]].
