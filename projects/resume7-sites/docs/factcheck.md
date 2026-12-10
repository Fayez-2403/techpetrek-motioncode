# Fact check: Sirf resume? 7 sites, zero AI slop

Checked 2026-12-07, before any voice work. Every on-screen and spoken claim traces to a row here.

**Sources:**
- **P1:** the X post, 7 Dec 2026 06:07 UTC. Fetched via api.fxtwitter.com; saved at `projects/_dl_landing-posts/post_2129820133178896551.json`. It names four ThreeUI pages and links github.com/MengTo/Skills.
- **P2:** the X post, 5 Dec 2026 16:20 UTC (fxtwitter, `post_2129249626889048406.json`). It lists scrolltide.co, land-book.com, 21st.dev, ui.aceternity.com and magicui.design.
- **P3:** the X post, 2 Dec 2026 15:07 UTC (fxtwitter, `post_2128144151061639516.json`). It covers image-to-code with three MengTo/Skills links and the post's page rules ("minimum font size of 11px", "Avoid Inter and Instrument Serif", oversized headings…).
- **G:**
  - GitHub REST API, 7 Dec 2026: `/repos/MengTo/Skills`, `/repos/magicuidesign/magicui`, `/repos/serafimcloud/21st`, `/repos/21st-dev/magic-mcp` (saved as `gh_*.json`).
  - The MengTo/Skills tree at commit ce62413 (7 Dec 2026), and its README.
- **S:** each tool's own homepage, fetched 7 Dec 2026 (`site_*.html`).

The post owners are not named in the VO or on screen. MengTo/Skills is named because it is the tool (the repo's own name).

| # | Claim | Kind | Source | Excerpt / location | Status | Approved wording |
|---|---|---|---|---|---|---|
| F1 | MengTo/Skills holds 274 agent skills | official (repo) | G: README line 385 + tree | "This snapshot contains **274 skills** across twelve categories."; 274 SKILL.md files at ce62413 | ✅ verified 7 Dec 2026 | "MengTo ki Skills repo, 274 skills" |
| F2 | MengTo/Skills is MIT licensed, 9,567 stars | official (GitHub API) | G | license MIT; stargazers_count 9567 | ✅ (stars as of 7 Dec 2026) | screen/caption only: "MIT · 9.5k★ (7 Dec 2026)" |
| F3 | The skills we built with exist in that repo | official (repo) | G tree | ui/no-ai-design-slop, web-design/animate-ink-landscapes, reveal-ink-on-hover, design-neoclassical-pages, neoclassical-ledger-ui, rain-on-controls, refract-rain-glass, 3d/endless-riding-parallax, scroll-fisheye-dolly-zoom, hover-particle-dissolve … | ✅ | skill names on screen as real file paths |
| F4 | Magic UI: 150+ free, open-source animated components | marketing claim (own site) | S magicui.design | "150+ free and open-source animated components and effects built with React, Typescript, Tailwind CSS, and Motion" | ✅ | "Magic UI, 150 se zyada open-source components" |
| F5 | Magic UI is MIT, 24,066 stars | official (GitHub API) | G | license MIT; stargazers 24066 | ✅ (7 Dec 2026) | caption only |
| F6 | Aceternity UI: 118+ free components | marketing claim (own site) | S ui.aceternity.com | "Components 118+ free … Free for any React or Next.js project." Templates are paid ($79 each, or All-Access from $169) | ✅ | "Aceternity UI ke free components" |
| F7 | 21st.dev: 12,000+ components; the free tier allows 2 copies or installs a day | marketing claim (own site) | S 21st.dev | "12,000+ hand-crafted React and Tailwind CSS components"; "copy two prompts or install commands a day" | ✅ | DM/caption only |
| F8 | 21st.dev registry installs need a signed-in account | our test | `npx shadcn add https://21st.dev/r/...` on 7 Dec 2026 → "Authentication required" (HTTP 403) | — | ✅ | not used in the build (it needs the user's own free login); listed in DM |
| F9 | Scrolltide: 180 templates, 146 components, 177 shaders; components + shaders are in the paid Yearly/Lifetime plans | marketing claim (own site) | S scrolltide.co (+/components, /shaders) | "180 templates", "146 components … included with Yearly and Lifetime", "177 shaders"; "$39 $29/month" regional price | ✅ | DM only, marked paid |
| F10 | Land-book: a hand-picked website design gallery updated daily, with a free Basic plan | marketing claim (own site) | S land-book.com | "curated website design gallery for Creatives, updated daily"; "Basic Free … Limited access" | ✅ | DM only |
| F11 | The seven pages are our own demos with fictional brands | our illustrative build | this repo, `sites/src/sites/*` | built 7 Dec 2026 with the tools above | ✅ | small print: "demo sites, fictional brands, built by Tech pe Trek" |
| F12 | Image-to-code / anti-slop page rules (no Inter / Instrument Serif, 11 px min, oversized headings, word-by-word animation, Solar icons) | community advice | P3 | quoted list | ✅ | applied in the build; not claimed as ours |
| F13 | Each page's real-world facts inside the demos: ride's highway length 428 km and pass altitudes (Tanglang La 5,328 m, Baralacha La 4,850 m, Lachulung La 5,059 m…), folio's Mumbai locality coordinates and Western line station order, relay's "flight recorders are bright orange", chai's 1914 Port of Bombay chart | encyclopedic / archival | each site's ASSETS.md: English Wikipedia articles and infoboxes (read 7 Dec 2026), Natural Earth, Commons | ride ASSETS.md logs where Wikipedia disagrees with itself (Lachulung La 5,059 vs 5,065 m; table 430 vs stated 428 km) and shows the stated values | ✅ checked 7 Dec 2026 | on the demo pages only; never spoken |

## Disclaimers needed on screen
- **"demo sites, fictional brands"**: in the small print on every site beat. The brands, people and products are invented.
- **"AI slop (our example)"**: the "before" pages are our own deliberate parody, not anyone's real site.
