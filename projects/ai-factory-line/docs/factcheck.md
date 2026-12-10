# Factcheck: Anatomy of an AI Software Factory (ai-factory-line)

Checked 2026-12-07, before any voice work.

**Sources:**
- **A:** the article, fetched as JSON from api.fxtwitter.com for X status 2129640314420052121.
  - Saved as `projects/_dl_ai-factory-article/post.json` and `article.md`.
  - Author: Akshay Pachaar (@akshay_pachaar), "Anatomy of an AI Software Factory", posted 2026-12-06 18:13 UTC.
  - Its 13 images and 3 videos are saved in the same folder.
- **R:** the repo `github.com/patchy631/ai-software-factory`, MIT, cloned at e7a7b67 to `projects/_dl_ai-software-factory`.
  We read its files and git history. **We did not run it:** executing the downloaded repo (npm ci, tests) was blocked by
  the permission system, so no "our run" claims are made.
- **S:** Lauren Tan's slide "i shipped 3,000 PRs to prod last month", as published in A (media 2129597200892358656,
  caption "Lauren Tan, 'All Code Is Slop (Except Mine)', AI Engineer Code Summit"). We read it at full resolution.

| # | Claim (VO or screen) | Source | Status |
|---|---|---|---|
| F1 | Lauren Tan shipped **3,127** PRs to production in **October** | A: "shipped 3,127 pull requests to production in October"; S: the oct bar reads 3,127 | ✅ both agree |
| F2 | Her monthly bars: mar 68, apr 254, may 352, jun 685, jul 1,113, aug 2,401, sep 2,732, oct 3,127 (total 10,732) | S, read from the image; the sum matches the slide's "10,732 total" | ✅ (the mar label is partly cut; 68 is confirmed by the total) |
| F3 | She is a principal engineer at SpaceX | A, and the slide's lower third "Lauren Tan / Principal Engineer SPACEX" | ✅ attributed |
| F4 | "wo teen hazaar diffs padhti bhi nahi" | A: "She doesn't read 3,000 diffs." | ✅ verbatim sense |
| F5 | Open a 2nd/3rd Claude Code session → two edit the same file, one overwrites; every session reports "done" | A, ¶4-5 | ✅ |
| F6 | Same models; the difference is a process around the agents | A: "use the same models you do. What they have is a process around the agents." | ✅ |
| F7 | The factory is open source, as a Claude Code plugin | R: LICENSE MIT; plugins/factory/.claude-plugin/plugin.json; README "packaged as one plugin" | ✅ |
| F8 | A ticket is a Markdown file in factory/tickets/ | A ("1. Intake"); R: factory/tickets/T-002.md (text quoted verbatim on screen) | ✅ |
| F9 | The spec-writer writes acceptance criteria, each naming the test or screenshot that proves it; T-002 has **6** | A ("3. The work order"); R: factory/specs/T-002.md, criteria 1-5 "(check: e2e test)", 6 "(check: screenshot)" | ✅ The screen lines are abridged and labelled "abridged" |
| F10 | Each builder works in its own git worktree | A ("4. Isolated stations"); R: builder.md `isolation: worktree`; run records give the branch names | ✅ |
| F11 | Real branches: T-002 `worktree-agent-ad561de7bc404e381`, T-011 `worktree-agent-ab01bdb8a399eae7c`, T-006 `worktree-agent-af9d8b35c10347fa4` | R: factory/runs/*.json | ✅ |
| F12 | T-002's change: 8 files, +163 / −8 (171 lines) | R: `git show --stat 6746f16`; A: "Eight files and 171 changed lines" | ✅ |
| F13 | The evaluator has no edit tools and collects its own evidence (reruns the tests, screenshots the app) | R: evaluator.md `tools: Read, Glob, Grep, Bash`, `disallowedTools: Edit, Write, NotebookEdit`; A ("6. Independent inspection") | ✅ |
| F14 | T-002's verdict: PASS, "All 6 criteria met; check 20/20, e2e 35/35; focus ring verified at both widths/themes" | R: factory/runs/T-002.json, evaluate round 1 | ✅ verbatim |
| F15 | The merge queue merges one branch at a time and reruns the checks on the combined code | A ("7. Gates…"); R: cli.ts `merge <id> <branch>  merge one approved branch (the merge queue)` | ✅ |
| F16 | T-002: spec → main in nine minutes: 20:49:28.782 → 20:58:40.398 UTC = 551.6 s, shown stopwatch-style as "9 min 11 s" on the clock card; merge commit 90c27f9 | R: T-002.json startedAt / finishedAt / commit; A: "From spec to merge took nine minutes" | ✅ |
| F17 | T-011 merged first: 20:52:32, commit 76e7710 | R: T-011.json | ✅ |
| F18 | T-006 passed inspection (all 6 criteria, check 24/24, e2e 34/34) but the approver escalated: "Diff is 539 lines, over the 400-line limit", at 20:55:47 → needs-human | R: T-006.json | ✅ verbatim. Note: this happened BEFORE T-002 merged, so the picture rewinds the clock to 20:55:47 |
| F19 | The 400-line rule is a hard rule in code: `maxDiffLines: 400`, `if (lines > config.maxDiffLines) reasons.push(...)` | R: factory/config.json; plugins/factory/scripts/cli.ts:303 | ✅ |
| F20 | After a person approved T-006 (21:09:18), the merge queue hit a conflict; round 2 rebuilt it, it passed (28/28, 39/39), and it was escalated again (539 lines) | R: T-006.json; git log cf4697c / 373bd6a | ✅ shown only as small print on the needs-human sheet, not spoken |
| F21 | Every ticket leaves a run record (factory/runs/) and factory problems go into factory/kaizen.md | A ("8. Measurement…"); R: the files exist | ✅ |
| F22 | "A factory is not a smarter agent… a process around ordinary agents" | A ("The key takeaway") | ✅ verbatim sense |
| F23 | The three tickets ran in parallel on 2 Dec 2026 (`/factory:run 3` picked T-002 and two others) | A ("This run started with /factory:run 3"); R: run records overlap 20:48:54-21:12:36; git ef9e94a "specs for T-002 T-011 T-006" | ✅ |

## Not claimed (could not check or not true)
- No statement that we ran the factory, the tests or the app. The app picture on the inspector's monitor is the repo's own
  `docs/images/app-light.png` and the article's before/after screenshot, both credited.
- No GitHub star count (it changes daily; the CTA shows the page as captured, with its date).
- Stripe/Spotify numbers (A cites them) are not used: we could not open their sources here.
- Bob Bemer 1968 / Hitachi 1969 (A) is not used: it doesn't fit the 62 s cut.

## Depiction and rights
- The article's text and images and Lauren Tan's slide are quoted for commentary, with credit on screen and in the caption.
- The repo's files (MIT) are shown as text on in-world sheets. The banner/app images are MIT repo files, credited.
- Everything else (the factory, the machines, the camera, the score) is built in code. No AI-generated image or voice
  other than Liam (ElevenLabs).
