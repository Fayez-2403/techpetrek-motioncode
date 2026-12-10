---
name: ai30-model
description: "ONE MODEL, 30 LECTURES reel (projects/ai30-model) from the user's \"comment AI\" DM Google Doc; preview v3 68.2 s done, full 1080 render awaits OK; doc link #04 broken"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-02T07:08:04.718Z
---

**The brief (2026-12-01).** The user shared their "comment AI" DM doc (Google Doc 13QTeDO7…, 30 free AI lectures/courses) and asked for a reel that flexes the courses and shows their real material. They picked "One model, 30 lectures" and allowed up to 70 s ("can put even for 1 min 10 sec").

**Build:** a Three.js transformer tower (web/, Vite :54290) built floor by floor on Liam's words. Each lecture's real clip is cut at its YouTube "Most replayed" peak (yt-dlp heatmap) and docks into its floor. YouTube numbers are on every card; the totals are 126 unique videos and 151.7 h. CTA keyword AI; the DM is in DM/AI__ai30-model.txt.
- A shared Google Doc reads without login via `/export?format=html`. The hrefs carry the hyperlinked items that the txt export drops.
- The doc's #04 CS336 link lost a trailing "_". The working link is in the DM; the user should fix the doc.

**Gotchas found:**
- Chrome blanks 2D canvases in long captures. Call `renderer.initTexture` on all static textures at load.
- Replacing screens must cut in at full opacity, or `measure.py strobe` flags a dip.

**Status:** FULL 1080 RENDER DONE (2026-12-02): out/ai30-model_1080x1920_60fps_ig.mp4 (upload copy, 28 Mb/s) + CRF 15 master. Clips re-packed at 1120 px. Seq cache cut 30 → 8 (three 1080 workers grew the page file by ~6 GB).

Related: [[gamedev10-flex]], [[dm-folder]], [[benchmark-repo-studio]], [[render-cleanup]]
