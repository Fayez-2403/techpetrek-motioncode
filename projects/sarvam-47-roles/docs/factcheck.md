# Factcheck: Sarvam AI, 47 roles (sarvam-47-roles)

Checked 2026-12-07, before any voice work.

**Sources:**
- **P:** the X post the user linked (7 Dec 2026 08:25 UTC): "🚨 Sarvam AI is hiring for 47 roles!" (the post has no media). It was
  only the lead: we did not repeat its number but counted the roles ourselves (C, A). v2: its owner is not named anywhere (user).
- **C:** https://www.sarvam.ai/careers, fetched 2026-12-07 (server-rendered HTML saved as `careers.html`; the role list is parsed to
  `roles.json`).
- **A:** Ashby public job board API, `api.ashbyhq.com/posting-api/job-board/sarvam`, fetched 2026-12-07 (`ashby.json`): 47 listed
  jobs with department, location, secondary locations, employment type, workplace type, publishedAt and the full description.

**Rule:** job lists change daily. Every count on screen is labelled "as of 7 Dec 2026", and the reel says "abhi" (right now). On
screen: "Tech pe Trek is not affiliated with Sarvam AI".

| # | Claim (VO or screen) | Source | Status |
|---|---|---|---|
| F1 | Sarvam AI has **47** open positions | C: "47 Open Positions"; A: 47 jobs, all `isListed`; P: "hiring for 47 roles" | ✅ three sources agree |
| F2 | By department: Engineering 14, Marketing 7, Sales/GTM 6, Infrastructure 5, Security Engineering 5, Partnership 3, Product 2, Business & Strategy 2, Business Development 1, HR 1, Deployment Engineering 1 | C (department headings with counts); A (same counts) | ✅ sums to 47 |
| F3 | **22** of the 47 are outside the engineering departments (Marketing, Sales/GTM, Partnership, Product, Business & Strategy, Business Development, HR) | A, by department | ✅ said as "engineering teams ke bahar" (by department, not by skill: e.g. Solution Architect sits in Sales/GTM) |
| F4 | Main city: Bengaluru 35, Delhi 9, Mumbai 3 | C (location per role); A (`location`) | ✅ "main city"; 7 roles list a second one (F5) |
| F5 | Second locations: 4 infrastructure roles also list Chennai; Solution Architect also Mumbai; Deployment Engineer and Deployment Strategist II also Delhi | A (`secondaryLocations`) | ✅ shown as small print only |
| F6 | All 47 are Full Time and On-Site | C ("Full Time · On-Site" on every row); A (FullTime 47, OnSite 47) | ✅ "remote nahi" |
| F7 | There is a **Motion Designer** role (Marketing, Bengaluru) | C; A (published 2026-08-25) | ✅ |
| F8 | Motion Designer asks for "3+ years in motion design … with a reel that shows both narrative work and work that shipped inside a product or website" | A, the posting's description | ✅ verbatim |
| F9 | There is a **Technical Writer** role (Marketing, Bengaluru) | C; A (published 2026-11-03) | ✅ |
| F10 | Product Designer asks for "4+ years designing digital products end to end" and "A portfolio that shows real craft" | A, the posting | ✅ verbatim |
| F11 | Engineering roles include Backend, Frontend, API Platform (SDE2, Staff), ML Ops, Data Scientists, Staff Engineers (Product Infrastructure, Systems, Telephony) | C role titles | ✅ titles verbatim |
| F12 | Infrastructure: Performance Engineer, Inference; Performance Engineer, Kernels; Infrastructure SRE - HPC; Platform Engineer - AI Infrastructure; Deployment Engineer | C | ✅ |
| F13 | Performance Engineer, Kernels asks for "5+ years in ML systems, with 2+ years authoring production CUDA kernels" | A | ✅ verbatim (screen only) |
| F14 | Security: SDE2 IT Security; SDE3 AI & Application Security; SDE3 GRC; SDE3 DevSecOps; Staff Engineer, Security Architecture | C | ✅ "DevSecOps se GRC tak" |
| F15 | Sarvam's own line: "Join us in building AI for India, from foundational models to enterprise-grade systems." | C (hero) | ✅ verbatim on screen |
| F16 | "The new Sarvam 105B checkpoint is live." | C (site banner, 7 Dec 2026) | ✅ screen only: the banner is part of the real careers capture (the "try their model" tip was dropped; the tip is now the posting, F8/F19) |
| F17 | Applications go through each role's page (jobs.ashbyhq.com/sarvam/…) | C (every role links to Ashby); A (`jobUrl`, `applyUrl`) | ✅ |
| F18 | Compensation is not published on any posting | A (`compensation` empty for all 47) | ✅ so the reel never mentions pay |
| F19 | Motion Designer posting: "Fundamentals over flourish. Timing, weight, staging, anticipation, and how type behaves in motion. We will notice your easing curves." | A, the posting's description (and the real capture, ringed on screen) | ✅ verbatim; the VO quotes the last sentence in English |
| F20 | Motion Designer posting: "Native fluency with AI tools in a professional motion workflow, and a point of view about it." | A, the posting | ✅ screen only, inside the real capture (not voiced) |
| F21 | v2 hook: "India ki leading AI company … Sarvam, India ki apni AI company" | the user's own hook wording (7 Dec 2026); "leading" is the creator's opinion, not a ranking we measured. "India ki apni" rests on C: "Join us in building AI for India" (F15) | ✅ voiced as the hook; on screen only "SARVAM AI / AI FOR INDIA" (F15's words) |

## Not claimed
- Nothing about salaries, interview rounds, team sizes, funding amounts or who will get hired.
- The descriptions' "About Sarvam" paragraph (investors, partner brands) is not repeated. It is the company's own promotional text,
  and the reel is about the roles.
- Not "coding nahi aati toh bhi job": F3 is by department, not by required skill.

## Depiction and rights
- Real captures of sarvam.ai/careers and of two Ashby postings, at phone width, credited on screen ("sarvam.ai/careers · as of
  7 Dec 2026"). They are quoted for news and commentary, and no Sarvam brand art is redrawn.
- The departure board, the station and the counters are ours, built in code. They are drawn with plain role titles, and no
  Sarvam logo appears on them.
- v2 shows no post and names no poster (user). Voice: Liam (ElevenLabs). No AI images.
