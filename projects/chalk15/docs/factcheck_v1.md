# Fact check: Mera AI, ek chalk: 15 repos

Checked 2026-12-08. Every repo was read through the GitHub REST API (repo JSON, README, LICENSE).
- **Saved files:** `projects/_dl_x_woodxbt_2130074973821669682/` (repo_*.json, readme/*.md, license_*.json).
- **Each VO line** is based on the repo's own README or description, never on the post's one-liners. Where the post overclaims,
  the note says so.
- **Stars** are the API's `stargazers_count` on 8 Dec 2026, shown rounded down to one decimal in k (13,363 → 13.3k).

| # | Repo | ★ (8 Dec 2026) | Licence | The repo's own words our line rests on | Our line (Roman) | Note |
|---|---|---|---|---|---|---|
| 1 | tldraw/tldraw | 51,771 | tldraw licence (own terms) | "Build infinite canvas apps in React with the tldraw SDK." "snapping to shapes" | "tldraw pe React ka infinite canvas, jahan shapes aur arrows snap hote hain" | The post says "draw an app and watch it work". The SDK builds canvas apps; we don't claim sketch → app. Production use needs a licence key (LICENSE.md). |
| 2 | lucasmarkes/hairline | 4,665 | MIT | "Thirty-three isometric line figures that answer the pointer. For React and for anything with a DOM." | "hairline ke isometric line figures pointer ki taraf mudte hain" | |
| 3 | processing/p5.js | 24,501 | LGPL-2.1 | "a free and open-source JavaScript library for accessible creative coding" | "p5.js: thode se code mein poori rangoli" | The rangoli on screen is drawn by real p5.js (our sketch, `web/src/rangoli.js`). |
| 4 | 3b1b/manim | 97,480 | MIT | "an engine for precise programmatic animations, designed for creating explanatory math videos"; it "began as a personal project by the author of 3Blue1Brown" | "Manim, 3Blue1Brown wala engine: math ko smooth animation mein samjhata hai" | The circle-unrolls-to-π scene is our depiction (Three.js), not a Manim render. |
| 5 | wrong-nebula/sculta | 13,363 | GPL-3.0 | "pure-Rust headless 3D polyhedral modeling engine built for AI agents — CLI, WASM, and MCP server"; "Chain primitives and ops cleanly (`box \| bevel \| shell \| cut`)" | "sculta: AI agents ke liye headless 3D modeling — box, bevel, shell, cut" | The gullak is our depiction of that pipe. |
| 6 | storytold/cadcraft | 8,864 | Apache-2.0 | "an open-source, modern 2D and 3D CAD application, built in pure Rust … object snaps, layers, dimensions, hatches, blocks and DXF" | "CADCraft: Rust mein poora CAD — dimensions, hatch, layers, sab" | The README's own example is an apartment plan. Our 1BHK plan is our drawing. |
| 7 | wheresryan22/anatomy | 30,820 | MIT | "creating detailed, interactive isometric illustrations of real-world machine[s]"; "isometric figures with many small precise parts" | "anatomy asli machines ko isometric cutaway mein khol deta hai" | The cooker is our depiction. Its parts (lid, gasket, whistle weight, safety valve) are standard parts of a pressure cooker. |
| 8 | kaankiziltug/logo-design-skill | 8,861 | MIT | "turns Claude — or any agent that supports Agent Skills — into a disciplined identity designer, from the first brief to production-ready SVG files and brand guidelines"; "word mapping" | "logo-design-skill tumhare AI ko logo designer bana deti hai — brief se SVG tak" | The chai-stall badge is ours, not a real brand. |
| 9 | VoltAgent/awesome-design-md | 137,159 | MIT | "DESIGN.md is a plain-text design system document that AI agents read to generate consistent UI." | "awesome-design-md: ek DESIGN.md file, aur poora UI ek jaisa" | It is a collection of DESIGN.md files. |
| 10 | oil-oil/oil-ui | 4,441 | MIT | "UI/UX design skill for AI coding agents … on-demand 3-direction comparison" | "oil-ui ek screen ki teen directions saath-saath dikhata hai" | |
| 11 | bangtutorial/bang-motion | 3,599 | MIT | "An agent skill that turns your AI coding agent into a motion designer. Openers, promos, product demos, kinetic typography, and explainers" | "bang-motion se text mein asli punch" | |
| 12 | liabru/matter-js | 18,741 | MIT | "a JavaScript 2D rigid body physics engine for the web" | "matter-js: web ke liye 2D physics — girna, takrana, uchhalna" | The carrom break is simulated by real matter-js (npm), precomputed in `web/src/carrom.js`. |
| 13 | storytold/filmcraft | 19,661 | Apache-2.0 | "an open-source, professional non-linear video editor, built in pure Rust" | "FilmCraft: Rust mein bana poora video editor" | |
| 14 | heygen-com/hyperframes | 97,324 | Apache-2.0 | "a free, open-source framework (Apache 2.0) for turning HTML, CSS, JavaScript, media and seekable animations into deterministic MP4 videos" | "HyperFrames: HTML likho, MP4 video pao" | |
| 15 | remotion-dev/remotion | 78,348 | Remotion licence (own terms) | "Make videos programmatically with React" | "aur Remotion: React code se videos" | It is free for individuals and small companies; a company licence is needed above a size (LICENSE.md). We never call it "free" on screen. |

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
