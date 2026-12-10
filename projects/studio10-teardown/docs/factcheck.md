# Fact check: 10 Tools, 1 Studio (teardown)

Every on-screen and spoken claim traces to a row here. Pages captured 2026-11-30 by `scripts/capture/pages.mjs`. Their text is in `docs/pages/*.json`, the raw READMEs in `docs/pages/raw/`, and the screenshots in `assets/screenshots/`.

**Sources:**
- **S0:** the post, @anstapnever on X, 2127145582527644157, 29 Nov 2026 21:00 UTC, via the fxtwitter API (`projects/_refs/anstapnever/post.json`). It says: "These 10 open-source tools turn Fable 5.2 into a whole creative studio". It has a 27 s video, which shows "GameDev OS · 9 studio specialists, **64** skills"; the text says **86**.
- **S1:** the GitHub REST API, fetched 2026-11-30: stars, licence, description.
- **S2:** the Hugging Face API + the dataset card.
- **S3:** each linked page itself.

**Every link in S0 belongs to one company: Scenario.** Five go to scenario.com/explorations, three to github.com/scenario-labs, one to huggingface.co/datasets/scenario-labs, and one to learn.scenario.com. Every scenario.com link carries `utm_campaign=2026-11-26-creator-list-post&utm_content=creators`. We say "ek hi company ke"; we do NOT say "sponsored", because we can't verify payment.

| # | Tool (post's name) | Claim in S0 | What the source says (S1-S3) | Licence / cost | On screen / spoken |
|---|---|---|---|---|---|
| F01 | Content Engine | "give it a viral video and get the same format rebuilt around your idea" | "Make viral short videos in Claude with Scenario MCP. Pick a format, add your idea…"; "Fifteen 30-second vertical videos… the scenario-remake skill maps a reference video's hook, climbing number, turn and ending onto your idea" | the skill is in the MIT skills repo; runs on the Scenario MCP (sign-up) | "viral format do, Claude wahi format tumhare idea pe bana deta hai" ✓ · "15 formats" |
| F02 | Blender AI plugin | "500 AI models inside one Blender tab" | README: "AI images, video, 3D and PBR materials in the viewport, plus a local MCP server for agents"; needs "a Scenario account with API access"; "generations… consume Creative Units (CU)". **"500" appears nowhere** in the README or user guide | GPL-3.0-or-later · 1,093★ | "code open hai, GPL. Par har generation pe credits" ✓ · on screen: "'500 models': README mein nahi" |
| F03 | ALTER | "change the actor, outfit, product or location and keep the performance" | "Change anything in a video. Keep the performance."; "One eight-second take… changed eleven ways with a free Claude skill and the Scenario MCP"; "ONE TAKE. TWELVE VERSIONS." | free skill + Scenario MCP | "actor ya outfit badlo, performance wahi" ✓ |
| F04 | Kinetic Film | "a brief goes in, a 4K launch film comes out, every frame written in code" | "Just code is a 52-second 4K kinetic-type film where every frame is code"; "from the brief to a checked 4K file"; "LENGTH 51.8 s · 3,108 frames"; "Scenario makes… the music and the sound effects" | skill (MIT repo); sound from Scenario | "brief se 4K launch film, har frame code" ✓ |
| F05 | Re-shoot | "one take becomes 13 camera angles in a single generation" | "One continuous video, seamlessly reimagined through 13 camera angles"; "rephotograph the take in one Seedance 2.5 generation" | skill + Scenario | "ek take se 13 camera angles, ek hi generation mein" ✓ |
| F06 | GameDev OS | "9 game-studio specialists and 86 skills" | The repo tree has **86** SKILL.md directly in `skills/`, plus 87 "expert tools" (dcc 35, game-engines 52). INSTALL.md groups the skills **by role: 10 roles** (2D Artist … Game Developer). The video in S0 said 64 | MIT · 4,272★ | "MIT license, aur 86 skills" ✓ · on screen: "unke video mein 64" · "9 specialists" NOT used (10 roles) |
| F07 | Motion Loops | "80 seamless loops your agent recolours to match your brand" | "80 SEAMLESS LOOPS FOR AI VIDEO… Every loop is a few dozen lines of Canvas code: open one, copy it as a single HTML file, change the colours" | free on the page; skill in the MIT repo; no Scenario engine named for the loops | "80 seamless loops, har ek bas Canvas code" ✓ · tag "FREE LOOPS · CANVAS" (not "engine") |
| F08 | Photoshop AI plugin | "20+ AI edits in one panel, each priced before you click" | The user guide names **19** actions (Create image, Replace inside, Remove, Cut out subject … Extend canvas, Place from Library); "Every action button carries its price in Scenario credits (CU), checked for free before you click"; needs "a plan with API access (Starter or above)" | MIT · 6★ · agent helper "in development" | "har action ka price, click se pehle" ✓ · on screen: "19 actions (guide)" |
| F09 | 3D Collection | "1,300+ 3D models, 39 GB, free to download" | "1,342 selected AI-generated 3D examples… About 39 GB including previews and available source inputs"; "License CC BY 4.0. Credit 'Scenario'. All assets are AI-generated." | CC BY 4.0 · 35,205 downloads · 469 likes | "1,342 models, 39 GB, bilkul free" ✓ · our 4 models labelled "AI-generated · Scenario · CC BY 4.0" |
| F10 | Academy | "17 courses and 90 free lessons" | "Learn with Scenario · 17 courses · 90 lessons" | "free" not stated on the page | "17 courses, 90 lessons" ✓ (we do not say "free") |
| F11 | Verdict | "open-source" for all 10 | open code: the skills repo (MIT), Blender (GPL-3.0), Photoshop (MIT); open data: the 3D Collection (CC BY 4.0); the other 6 are showcase / course pages; the plugins and skills need a Scenario account, and generations cost credits (CU) | — | "code open hai, engine Scenario ka. Skills aur plugins free mein lo, par generation pe credits lagenge" ✓ |

## Media rights (docs/asset_manifest.csv)
- Scenario's showcase media (ALTER film, Kinetic Film, Re-shoot shots, Content Engine formats, Academy) is credited "Scenario". It is shown as commentary in a teardown review, at 1.0x, never regenerated.
- The README images: Blender (GPL-3.0 repo) and Photoshop (MIT repo).
- The 3D models: CC BY 4.0, credit "Scenario", AI-generated.
- No Scenario logo is drawn by us. It appears only inside real page captures.
