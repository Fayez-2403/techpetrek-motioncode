# 17 Repos Flex: "17 GitHub repos = ek poora motion studio"

A Tech पे Trek reel, started from the motion-studio reel template on 2026-11-29. It flexes the 17 repos from @flxrnc's list
(x.com/flxrnc/status/2126420834629845490) and aims to be better than that video.

- **The film:** one continuous camera flight over a blueprint table in a wood studio. Each of the 17 stations goes through the same steps:
  1. a pen draws it as a glowing hologram;
  2. a scan ring 3D-prints it in clay;
  3. a lime ring paints it;
  4. it powers on to show **that repo's real output**.
- **The finale:** the dashed path lights gold past every station into the Tech pe Trek board. A cursor presses Follow, Like, Share and Save, then COMMENT "REPOS".
- **Sound:** music only, an original NumPy/SciPy score at 120 BPM placed from the picture's own events.

**Status:**
- **v2 (current):** `out/repo17-flex_v2_preview_540x960_60fps.mp4`, 53.8 s.
  - A flash-forward → VHS-rewind hook.
  - 8 short Hinglish voice lines with word captions.
  - The CTA buttons pressed on their words.
  - The voice is a SCRATCH (edge-tts Madhur) until ElevenLabs resets on 13 Dec; then Liam goes in (docs/voiceover.md).
- **v1:** `out/repo17-flex_preview_540x960_60fps.mp4`, 48.6 s, music-only.

The full 1080x1920 render needs the user's OK.
DM keyword REPOS: `DM/REPOS__repo17-flex.txt`. Caption: `post/caption.txt`. Facts: `docs/factcheck.md`. QA: `docs/review_log.md`, `NOTE.md`.

## How it is built
| Part | Where | What |
|---|---|---|
| Scene | `web/` (Vite :54250) | Three.js 0.180 with bloom, a speed-driven radial blur + CA, grain. `window.seek(t)` is a pure function of t |
| Timeline | `web/public/timeline.json` | hook, station phases (sketch / scan / style / alive), finale; read by both picture and score |
| Stations | `web/src/stations.js` | 17 diorama builders; `parts` go through the clipping-plane rig in `main.js`, `screens` show the real output |
| Textures | `web/src/textures.js` | blueprint mat, plaques, DESIGN.md page, Rough.js sketchbook (the real lib), neon, title, CTA board (the real logo) |
| Tweakpane | in `main.js` | the real Tweakpane 4 panel, living in 3D via CSS3DRenderer, driving the orb's light |
| Captures | `scripts/capture/*.mjs` | anatomy page, Wes Bos's 3d-model-anything viewer, tldraw board, ComfyUI graph (puppeteer-core + Chrome) |
| Tool renders | `hf/` (HyperFrames), `rmt/` (Remotion), `scripts/blender/lighthouse.py` (Blender 5.3 headless), video-use `timeline_view.py` | the real outputs shown on the screens |
| Pack | `scripts/capture/pack_assets.py` | `assets/tools/*` → `web/public/{seq,img,models,brand,fonts}` |
| Voice | `scripts/audio/vo_lines.json` → `vo_scratch.py` (or Liam) → `fit_timeline.py` (the picture fits the words; writes timeline.json + captions.json) → `mix_vo.py` (duck −10 dB) | the hook, captions and presses all come from the word times |
| Score | `scripts/audio/score.py` → `scripts/audio/master_score.py` | 120 BPM synth from timeline.json + `audio/events.json` (gold passes exported by the page); −14 LUFS, −2.6 dBTP |
| Frames | `scripts/capture/frames.mjs` | seek + screenshot per frame, resumable; `--gpu` uses ANGLE D3D11 (0.13 s/frame at 540x960) |
| Encode | `scripts/encode.sh` | H.264 High yuv420p BT.709 + AAC 256k |

## Rebuild from a clean checkout
The tools are git-ignored. Re-create them:
- **Repo clones:** `git clone --depth 1` each into `tools/repos17/<name>`: anatomy, impeccable, hallmark, design.md, cinetic, vork, video-use, 3d-model-anything.
- **Blender 5.3:** unzip to `tools/blender/blender-5.3.0-windows-x64/`.
- **ComfyUI:** `git clone --depth 1 https://github.com/Comfy-Org/ComfyUI tools/ComfyUI`, then make a venv with `--system-site-packages` and `pip install -r requirements.txt`. Run with `--cpu --port 8188`.
- **Node modules:** `cd web && npm install`, and `cd rmt && npm install`.

The capture scripts rebuild `assets/tools/*`; then `python scripts/capture/pack_assets.py`.

```sh
cd web && npx vite --port 54250 --strictPort > ../out/vite.log 2>&1 &         # never pipe it through head
node scripts/capture/frames.mjs --stills 5.6,9.6,46.4 --out out/wip --gpu         # look-dev stills
node scripts/capture/frames.mjs --events audio/events.json --gpu                  # export the picture's event times
python scripts/audio/score.py && python scripts/audio/master_score.py --tp -2.6
node scripts/capture/frames.mjs --out out/frames_preview --from 0 --to 48.6 --gpu
sh scripts/encode.sh out/frames_preview out/repo17-flex_preview_540x960_60fps.mp4
# full render (ask first): --w 1080 --h 1920 --out out/frames_1080, then encode to out/repo17-flex_1080.mp4
```
