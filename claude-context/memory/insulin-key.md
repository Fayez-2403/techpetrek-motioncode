---
name: insulin-key
description: Insulin explainer reel built with the anatomy skill (isometric SVG marble machine); facts from ADA 2026/NIDDK/WHO/ICMR-INDIAB; DM SUGAR
metadata:
  type: project
---
Built 2026-12-01 in projects/insulin-key. The user asked to "leverage the anatomy skill" (tools/repos17/anatomy, MIT) for an insulin/diabetes reel and picked the Hero scope (one machine, ~60-80 s) over the Epic.

**The machine:** anatomy/build.mjs writes web/index.html. Glucose marbles circulate as blood, a pancreas press stamps insulin keys, and the muscle, liver and fat cabinets open when a key turns their lock. Model in web/model.js; director in web/direction.js, fitted to Liam's words (beats.json). Served by `python -m http.server 54280` in web/. Capture with `--gpu` in 3 parallel ranges: software SVG rendering ran ~1 fps.

**Facts:**
- The research agent's notes are in docs/research_facts.md.
- The liver doesn't need insulin for uptake: insulin there means store as glycogen + less glucose output. Don't draw GLUT4 "doors" on the liver.
- India "10 crore se zyada" = ICMR-INDIAB 101 million, confirmed from the NMJI editorial table capture.
- Prediabetes fasting range is 100-125 (ADA/ICMR); WHO uses 110.

**Status:** preview made; the full 1080 render awaits the user's OK.

**Related:** [[reel-pipeline]], [[dm-folder]], [[benchmark-repo-studio]].

**Full 1080 render done 2026-12-01** (user: "render insulin reel in good resolution"): out/insulin-key_1080x1920_60fps.mp4, CRF 15, 71 MB, one file (the capped upload copy came out the same). reel_qa 6/7, the fail being the 82 s length. **Watch the disk:** three 1080 SVG Chrome workers grew pagefile.sys to ~14 GB (−6 GB on C:) mid-capture. The user OK'd deleting render frame folders once their mp4 is verified.
