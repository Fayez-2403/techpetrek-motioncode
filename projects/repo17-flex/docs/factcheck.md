# Fact check: 17 Repos Flex

Every on-screen claim traces to a row here (master studio §2). The reel is music-only, so there is no spoken claim.

**Sources:**
- **S1:** the GitHub REST API, `GET /repos/{owner}/{repo}`, fetched 2026-11-29 11:21 UTC. Saved in `docs/repos.json`. Gives stars and licence.
- **S2:** the list post by @flxrnc on X (2126420834629845490, 27 Nov 2026). Its text is in `projects/_refs/flxrnc_17/post.json`: the repo list and a one-liner per repo.
- **S3:** each repo's README. Eight are shallow-cloned in `tools/repos17/`; tldraw, Rough.js, Three.js, Tweakpane, Remotion and HyperFrames are from npm/GitHub; ComfyUI is installed in `tools/ComfyUI`.

## Plaques: name, line, repo path and stars
The stars are S1 at fetch time. They will drift upward, so the caption dates them.

| # | Plaque | Line on the plaque | Line source | Stars (S1) | Status |
|---|---|---|---|---|---|
| F1 | tldraw · tldraw/tldraw | An infinite canvas to plan every shot | S2 "a canvas with no edges for planning every scene" | 51,656 | verified |
| F2 | Rough.js · rough-stuff/rough | A hand-drawn sketch look, from code | S2 "a sketchbook look for any shape"; S3 README (hand-drawn, sketchy graphics) | 21,519 | verified |
| F3 | anatomy · wheresryan22/anatomy | Real machines, drawn part by part | S2 "machines drawn part by part, like a pro manual" | 29,702 | verified |
| F4 | 3d-model-anything · wesbos/3d-model-anything | Walk around a room, get it in 3D | S2, same words | 3,176 | verified (line changed from "Scan a room, edit it in Three.js") |
| F5 | Blender MCP · ahujasid/mcp-for-blender | Claude drives Blender for you | S2 "Claude sets up the 3D, you call the shots" | 36,210 | verified |
| F6 | Three.js · mrdoob/three.js | Real 3D in any browser (this whole studio) | S2 "3D that opens on any screen". "This whole studio" is true: web/ is a Three.js scene | 119,706 | verified |
| F7 | vork · voyager-so/vork | A 3D + VFX engine built for agents | S2 "3D, VFX and motion your agent runs behind the scenes"; S3 README | 1,779 | verified |
| F8 | DESIGN.md · google-labs-code/design.md | Your visual identity, in one file | S2 "one file that tells your agent your style" | 29,205 | verified |
| F9 | Hallmark · Nutlope/hallmark | Design that refuses the AI look | S2 "your visuals, minus the AI look" | 62,696 | verified |
| F10 | Impeccable · pbakaus/impeccable | A senior designer's critique, on tap | S2 "the feedback a senior designer would give" | 118,726 | verified |
| F11 | Lemo-Opuscar · lemomo-ai/lemo-opuscar | 99 film styles, one for every mood | S2, same words | 22,617 | verified (line changed from "made in code") |
| F12 | ComfyUI · Comfy-Org/ComfyUI | Node graphs that make AI images | S3 README (node/graph interface for diffusion models) | 149,143 | verified |
| F13 | Tweakpane · cocopon/tweakpane | Live sliders to tune every value | S2 "live sliders to dial in every detail" | 4,801 | verified |
| F14 | Remotion · remotion-dev/remotion | Videos written as React code | S2, same words | 76,474 | verified |
| F15 | HyperFrames · heygen-com/hyperframes | Make and remake video with Claude | S2 "remake any video just by asking Claude" | 92,353 | verified |
| F16 | video-use · browser-use/video-use | A coding agent that edits your video | S2 "coding agents that cut your video for you" | 31,725 | verified |
| F17 | cinetic · Leonxlnx/cinetic | Launch films, directed by your coding agent | S3 README "Cinematic launch films … directed by your coding agent" | 1,421 | verified |
| F18 | Title card: "★ 852,909 stars milake" | the sum of F1-F17 | S1 | 852,909 | verified (dated in the caption) |

## Voice lines (v2)
| # | Spoken (Roman) | Kind | Basis | Status |
|---|---|---|---|---|
| V1 | "Ye poora 3D motion studio... sirf 17 GitHub repos se bana hai." | framing of the picture | The studio shown is the 17 stations, one per repo; it is the post's own thesis (S2: "these 17 GitHub repos are why my animations look like this"). The reel itself was also made with FFmpeg, NumPy/SciPy, Puppeteer, Vite and Chrome (credited in NOTE.md), so the line describes the studio on screen, not our build | approved as framing |
| V2 | "Pehle har shot ka sketch aur plan banta hai." | our framing | tldraw (plan) + Rough.js (sketch), F1-F2 | verified |
| V3 | "Phir asli 3D aata hai: scan, Blender aur Three.js." | summary | F4 (walk a room, get it in 3D), F5, F6 | verified |
| V4 | "Ab style, tumhare brand ka, bina AI look ke." | summary | F8 (DESIGN.md), F9 (Hallmark) | verified |
| V5 | "Phir motion, sliders se lekar code se bani video tak." | summary | F13 (Tweakpane), F14 (Remotion: videos as React code), F15 | verified |
| V6 | "Aur aakhir mein... premiere!" | our framing | the post's "sketch → scan → style → animate → premiere"; cinetic (F17) | verified |
| V7 | "Sab milkar banta hai, ek poora studio." | framing | as V1 | approved as framing |
| V8 | "Follow, like, share, save karo... aur comment karo REPOS, saare 17 links DM mein milenge." | CTA | DM/REPOS__repo17-flex.txt holds all 17 links | verified |

## What each screen shows (real output vs illustration)
| Station | On the screen | Kind |
|---|---|---|
| tldraw | our storyboard, built in tldraw 3.15.6 (web/tldraw.html) and recorded by `record_tldraw.mjs` | our run |
| Rough.js | Rough.js 4.6.6 drawing live in the scene (seeded) | our run |
| anatomy | the repo's Raptor 2 example page, run locally and recorded (hover explode → ignite) | the repo's example |
| 3d-model-anything | Wes Bos's own example viewer (office room, wireframe → model), run locally. Its data terms allow showing the example viewer, credited | the repo's example, credited |
| Blender MCP | a lighthouse island built in Blender 5.3 by a bpy script Claude wrote (scripts/blender/lighthouse.py). Label: "Claude wrote it, Blender built it". The MCP server itself was not used: the same Claude → bpy path, run headless | our run (honest label) |
| Three.js | the whole studio; the station's torus knot | our run |
| vork | two renders from vork's own README gallery (black hole, birds lagoon). vork's renderer needs an NVIDIA RTX GPU, which this machine does not have | the repo's own renders (caption says so) |
| DESIGN.md | our real Tech pe Trek DESIGN.md, written to the spec | our run |
| Hallmark | a generic "AI look" card (our illustration of the before) → a real Hallmark theme screenshot | illustration → the repo's example |
| Impeccable | the "without / with" images from Impeccable's README; the /critique /bolder /polish chip names its commands | the repo's example |
| Lemo-Opuscar | 9 of its style posters from the repo | the repo's example |
| ComfyUI | ComfyUI installed here (CPU), its default node graph UI. No model weights downloaded; the crop hides the missing-model notice | our run |
| Tweakpane | Tweakpane 4.0.5, live DOM in the 3D scene (CSS3D), driving the orb's light | our run |
| Remotion | our Remotion 4.0.547 composition (a stars bar race from S1) | our run |
| HyperFrames | our HyperFrames title (TECH / PE / TREK), linted and rendered by its CLI | our run |
| video-use | video-use's `timeline_view.py` helper run on our own feed-muqabla reel | our run |
| cinetic | a premiere stage with curtains: our illustration (no cinetic render) | our illustration (caption says so) |

## Disclaimers
- Stars drift. The caption says "GitHub API, 29 Nov 2026".
- vork and cinetic: the caption says what is the repo's own render and what is our illustration.
- No repo logos are drawn. Only real captures show their UI.
