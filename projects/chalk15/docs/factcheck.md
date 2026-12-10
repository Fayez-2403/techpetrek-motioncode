# Fact check: Mera AI, ek chalk: 15 repos

Checked 2026-12-08. Every repo was read through the GitHub REST API (repo JSON, README, LICENSE).
- **Saved files:** `projects/_dl_x_woodxbt_2130074973821669682/` (repo_*.json, readme/*.md, license_*.json).
- **Each VO line** is based on the repo's own README or description, never on the post's one-liners. Where the post overclaims,
  the note says so.
- **Stars** are the API's `stargazers_count` read on 8 Dec 2026 (the same read as the page captures), shown the way GitHub
  shows them: one decimal in k, rounded to the nearest, under 100k (51,772 → 51.8k), whole k from 100k (137,177 → 137k).

| # | Repo | ★ (8 Dec 2026) / on screen | Licence | The repo's own words our line rests on | Our line (Roman) | Note |
|---|---|---|---|---|---|---|
| 1 | tldraw/tldraw | 51,772 / 51.8k | tldraw licence (own terms) | "Build infinite canvas apps in React with the tldraw SDK." "snapping to shapes" | "Pehle plan: tldraw ke canvas pe shapes khud snap hote hain." | The post says "draw an app and watch it work". The SDK builds canvas apps; we don't claim sketch → app. Production use needs a licence key (LICENSE.md). |
| 2 | lucasmarkes/hairline | 4,665 / 4.7k | MIT | "Thirty-three isometric line figures that answer the pointer. For React and for anything with a DOM." | "hairline ke isometric line figures pointer ki taraf mudte hain." | |
| 3 | processing/p5.js | 24,501 / 24.5k | LGPL-2.1 | "a free and open-source JavaScript library for accessible creative coding" | "p5.js: thode se code mein poori rangoli." | The rangoli on screen is drawn by real p5.js (our sketch, `web/src/rangoli.js`). |
| 4 | 3b1b/manim | 97,481 / 97.5k | MIT | "an engine for precise programmatic animations, designed for creating explanatory math videos"; it "began as a personal project by the author of 3Blue1Brown" | "Manim, 3Blue1Brown wala math animation engine." | The circle-unrolls-to-π scene is our depiction (Three.js), not a Manim render. |
| 5 | wrong-nebula/sculta | 13,386 / 13.4k | GPL-3.0 | "pure-Rust headless 3D polyhedral modeling engine built for AI agents — CLI, WASM, and MCP server"; "Chain primitives and ops cleanly (`box \| bevel \| shell \| cut`)" | "sculta: AI agents ke liye 3D modeling, box, bevel, shell, cut." | The gullak is our depiction of that pipe. |
| 6 | storytold/cadcraft | 8,866 / 8.9k | Apache-2.0 (API); the page shows "Apache-2.0, MIT licenses found" | "an open-source, modern 2D and 3D CAD application, built in pure Rust … object snaps, layers, dimensions, hatches, blocks and DXF" | "CADCraft: Rust mein bana poora CAD, dimensions se hatch tak." | The README's own example is an apartment plan. Our 1BHK plan is our drawing. |
| 7 | wheresryan22/anatomy | 30,823 / 30.8k | MIT | "A Claude skill that explains an idea by building it as a real, working object"; "isometric figures with many small precise parts"; its Raptor 2 example "comes apart into 11 assemblies" | "anatomy asli machines ko parts mein khol deta hai." | v1/v2 said "cutaway": the README never shows a cutaway, so v3 says "parts" (its examples come apart into assemblies). Our pressure cooker comes apart the same way: lid, gasket, vessel, whistle weight (standard cooker parts). The cooker is our depiction. |
| 8 | kaankiziltug/logo-design-skill | 8,866 / 8.9k | MIT | "turns Claude — or any agent that supports Agent Skills — into a disciplined identity designer, from the first brief to production-ready SVG files and brand guidelines"; "word mapping" | "logo-design-skill tumhare AI ko logo designer bana deti hai." | The chai-stall badge is ours, not a real brand. |
| 9 | VoltAgent/awesome-design-md | 137,177 / 137k | MIT | "DESIGN.md is a plain-text design system document that AI agents read to generate consistent UI." | "awesome-design-md: ek file, aur poora UI ek jaisa." | It is a collection of DESIGN.md files. |
| 10 | oil-oil/oil-ui | 4,443 / 4.4k | MIT | "UI/UX design skill for AI coding agents … on-demand 3-direction comparison" | "oil-ui ek screen ki teen directions dikhata hai." | |
| 11 | bangtutorial/bang-motion | 3,599 / 3.6k | MIT | "An agent skill that turns your AI coding agent into a motion designer. Openers, promos, product demos, kinetic typography, and explainers" | "bang-motion se text mein asli punch, DHAMAKA!" | |
| 12 | liabru/matter-js | 18,741 / 18.7k | MIT | "a JavaScript 2D rigid body physics engine for the web" | "matter-js: web ke liye 2D physics engine." | The carrom break is simulated by real matter-js (npm), precomputed in `web/src/carrom.js`. |
| 13 | storytold/filmcraft | 19,662 / 19.7k | Apache-2.0 | "an open-source, professional non-linear video editor, built in pure Rust" | "FilmCraft: Rust mein bana poora video editor." | |
| 14 | heygen-com/hyperframes | 97,331 / 97.3k | Apache-2.0 | "a free, open-source framework (Apache 2.0) for turning HTML, CSS, JavaScript, media and seekable animations into deterministic MP4 videos" | "HyperFrames: HTML likho, MP4 video pao." | |
| 15 | remotion-dev/remotion | 78,350 / 78.4k | Remotion licence (own terms) | "Make videos programmatically with React" | "Aakhir mein Remotion: React code se videos." | It is free for individuals and small companies; a company licence is needed above a size (LICENSE.md). We never call it "free" on screen. |

## Other claims
- **The hook,** "Mera AI ab mere bina kaam karta hai" ("my AI works without me now"), is the post's own hook, rephrased. It is an
  opinion line, not a fact.
- **"15 GitHub repos":** all 15 exist and are public (API 200 on 8 Dec 2026).
- **The chain "Draw → build → animate → cut → post"** is the post's own closing line. It is our story's structure, not a claim.
- **The CTA "Draw, build, animate, cut, post: sab AI ne kiya"** is true of this reel: it was made by an AI in code, here.

## What is real on screen, and what is illustrative
- **Real:**
  - the repo names, owner/repo paths and star counts (API);
  - the polaroid at each station: a real capture of that repo's GitHub page, taken on 2026-12-08 (`assets/screenshots/`);
  - the p5.js rangoli (drawn by p5.js);
  - the carrom physics (matter-js).
- **Illustrative (ours):** every chalk drawing and 3D object, the rooftop, the chai cup and the chalk stick. No repo logo is drawn.

## Disclaimers needed on screen
- None beyond the dated stars ("★ on 8 Dec 2026" on the end card). The caption says that licences differ (tldraw and Remotion have their own).

## Star reads (audit, 8 Dec 2026)
- **Read 1 (morning):** raw API JSON saved in `projects/_dl_x_woodxbt_2130074973821669682/repo_*.json`.
- **Read 2 (with the page captures, about 11:43 UTC):** the numbers in `web/public/repos.json`, which the film uses.
- The two reads differ by 0 to 23 stars per repo (for example cadcraft 8,864 → 8,866, logo-design-skill 8,861 → 8,866).
  Every rounded value on screen is the same from either read: 51.8k 4.7k 24.5k 97.5k 13.4k 8.9k 30.8k 8.9k 137k 4.4k 3.6k
  18.7k 19.7k 97.3k 78.4k.
- CADCraft and logo-design-skill both showing 8.9k is real: both read 8,866 at read 2.
- Each polaroid is the page capture, so GitHub's own star counter is in the picture.

## Page captures (the polaroid at each station)
Captured with puppeteer (light theme, 1280×800) on 2026-12-08 by `scripts/capture/grab_repos.mjs`; records in
`assets/screenshots/captures.json` (URL, page title, UTC time).

| Repo | File | Captured (UTC) |
|---|---|---|
| tldraw/tldraw | `assets/screenshots/tldraw__tldraw.png` | 2026-12-08 11:43:10 |
| lucasmarkes/hairline | `assets/screenshots/lucasmarkes__hairline.png` | 2026-12-08 11:43:17 |
| processing/p5.js | `assets/screenshots/processing__p5.js.png` | 2026-12-08 11:43:24 |
| 3b1b/manim | `assets/screenshots/3b1b__manim.png` | 2026-12-08 11:43:30 |
| wrong-nebula/sculta | `assets/screenshots/wrong-nebula__sculta.png` | 2026-12-08 11:43:36 |
| storytold/cadcraft | `assets/screenshots/storytold__cadcraft.png` | 2026-12-08 11:43:44 |
| wheresryan22/anatomy | `assets/screenshots/wheresryan22__anatomy.png` | 2026-12-08 11:43:50 |
| kaankiziltug/logo-design-skill | `assets/screenshots/kaankiziltug__logo-design-skill.png` | 2026-12-08 11:44:04 |
| VoltAgent/awesome-design-md | `assets/screenshots/VoltAgent__awesome-design-md.png` | 2026-12-08 11:44:12 |
| oil-oil/oil-ui | `assets/screenshots/oil-oil__oil-ui.png` | 2026-12-08 11:44:17 |
| bangtutorial/bang-motion | `assets/screenshots/bangtutorial__bang-motion.png` | 2026-12-08 11:44:24 |
| liabru/matter-js | `assets/screenshots/liabru__matter-js.png` | 2026-12-08 11:44:30 |
| storytold/filmcraft | `assets/screenshots/storytold__filmcraft.png` | 2026-12-08 11:44:41 |
| heygen-com/hyperframes | `assets/screenshots/heygen-com__hyperframes.png` | 2026-12-08 11:44:56 |
| remotion-dev/remotion | `assets/screenshots/remotion-dev__remotion.png` | 2026-12-08 11:45:01 |

## The VO lines as spoken (v2, Liam)
| id | Roman (captions) |
|---|---|
| hook | Mera AI ab mere bina kaam karta hai… aur wajah hain ye 15 GitHub repos. |
| r01 | Pehle plan: tldraw ke canvas pe shapes khud snap hote hain. |
| r02 | hairline ke isometric line figures pointer ki taraf mudte hain. |
| r03 | p5.js: thode se code mein poori rangoli. |
| r04 | Manim, 3Blue1Brown wala math animation engine. |
| r05 | sculta: AI agents ke liye 3D modeling, box, bevel, shell, cut. |
| r06 | CADCraft: Rust mein bana poora CAD, dimensions se hatch tak. |
| r07 | anatomy asli machines ko parts mein khol deta hai. |
| r08 | logo-design-skill tumhare AI ko logo designer bana deti hai. |
| r09 | awesome-design-md: ek file, aur poora UI ek jaisa. |
| r10 | oil-ui ek screen ki teen directions dikhata hai. |
| r11 | bang-motion se text mein asli punch, DHAMAKA! |
| r12 | matter-js: web ke liye 2D physics engine. |
| r13 | FilmCraft: Rust mein bana poora video editor. |
| r14 | HyperFrames: HTML likho, MP4 video pao. |
| r15 | Aakhir mein Remotion: React code se videos. |
| wrap | Draw, build, animate, cut, post, sab AI ne kiya. |
| cta | Links chahiye? Comment karo CHALK, aur follow karo Tech pe Trek. |
