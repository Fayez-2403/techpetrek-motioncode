# To whom belongs the earth? Al-Muʾminūn 23:84–89 (Journals of Sunnah)

A 25.40 s Journals of Sunnah reel, a remake of instagram.com/reel/C6Je6YtvE2Z with our own backgrounds.
- **Audio:** the reference's recitation, added in Instagram. The post file is silent.
- **Opener:** a built 3D Earth from NASA maps (night side, Milky Way, sunrise over the limb), which match-dissolves into
  Apollo 8's Earthrise.
- **Photos:** real NASA / ESA images of Saturn, the Pillars of Creation, M51 and Webb's First Deep Field.
- **Loop:** a return to the opening orbit.
- **Type:** the Arabic lights word by word, with Saheeh International and Tafsir Ibn Kathir under it, all verbatim.

Facts and sources: docs/factcheck.md. Credits: docs/credits.md. Notes and QA numbers: NOTE.md.

## Folder
| Path | What |
|---|---|
| `web/` | the reel page: index.html, src/main.js (Three.js scene, plates, grade, DOM type), src/style.css, serve.py, public/ (tex, img, fonts, logo, timeline.json) |
| `scripts/data.py` | the one timeline: verses, Scribe word times, English pieces, tafsir, scenes, cuts (asserts every text verbatim) |
| `scripts/prep_assets.py`, `scripts/exr_zip.py` | NASA / ESA downloads → web/public/tex and img (EXR reader for the SVS star maps) |
| `scripts/capture/` | Puppeteer + Chrome: frames.mjs (stills or the full frame sequence, resumable), debug.mjs |
| `scripts/encode.sh` | frames → post mp4 (silent track) + `_REVIEW_refaudio` copy |
| `docs/` | brief, factcheck, asset manifest, style guide, shot list, edit decisions, review log, credits |
| `post/` | caption, posting steps, cover |
| `out/` | renders and QA sheets (git-ignored) |

## Commands
```sh
python -I scripts/prep_assets.py                     # once: textures and plates (reads projects/_dl_space_mominun)
python -I scripts/data.py                            # timeline.json, SCENE_TIMINGS.json, out/cut_events.json
python -X utf8 -I web/serve.py 54350                 # serve the page (open http://127.0.0.1:54350/?w=540&h=960)
node scripts/capture/frames.mjs --stills 1,4.3,10.3 --out out/wip/rN        # look-dev stills
node scripts/capture/frames.mjs --stills 8.5 --query cover=1 --w 1080 --h 1920 --out post/_cover   # cover
node scripts/capture/frames.mjs --out out/frames_540 --from 0 --to 25.4 --w 540 --h 960 --fps 60   # preview
bash scripts/encode.sh out/frames_540 out/jos-mominun_v2_preview_540x960_60fps.mp4
node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 25.4 --w 1080 --h 1920 --fps 60  # final: ASK FIRST
python -I scripts/verify_assets.py
```
The page imports three from `web/node_modules`, which is a junction to `projects/gta6-clipper/node_modules`.
