# Brief: Sarvam AI, 47 roles: sirf ML engineers nahi

Created 2026-12-07 from the motion-studio reel template (`new_reel.py sarvam-47-roles`). Contract:
`docs/TECHPETREK_MASTER_REEL_STUDIO.md`. Facts: `docs/factcheck.md` (F1-F20).

## NEW REEL BRIEF
```yaml
project_title: "Sarvam AI: 47 roles, sirf ML engineers nahi"
subject_and_angle: >
  An X post the user linked (7 Dec 2026) said Sarvam AI is hiring for 47 roles (its owner is not named anywhere: user). We open the careers page ourselves, count every role and
  play the surprise: an AI company hiring a Motion Designer and a Technical Writer, with 22 of the 47 outside the
  engineering teams. Then the role families, the cities (35 / 9 / 3), "on-site", one real requirement, and the CTA.
primary_source_urls:
  - the X post the user linked, 7 Dec 2026 (the lead only; not shown or named in the reel)
  - https://www.sarvam.ai/careers                                 # 47 Open Positions, role list (fetched 2026-12-07)
  - https://api.ashbyhq.com/posting-api/job-board/sarvam          # postings, departments, locations, requirements
mode: NEWS_LAUNCH          # job news, with the careers page as the receipt
idea: "a station departure board: 47 departures, three platforms (BLR / DEL / BOM); apply before it leaves"
runtime_seconds: 62.6          # Liam's 9 lines as fitted (fit_timeline.py); planned 50, the beat list needed the room
runtime_max_seconds: 64
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"       # Devanagari TTS, Roman captions
voiceover: "ElevenLabs Liam, eleven_turbo_v2_5, language hi"
soundtrack: "ORIGINAL numpy score, 116 BPM, split-flap clacks as the hi-hat, a station chime (our own 3 notes), stop before '47'"
hook: "Sochte ho AI company mein job sirf coders ko milti hai? Sarvam AI ko abhi Motion Designer chahiye, aur Technical Writer bhi."
core_reveal: "47 roles abhi khule hain, aur 22 engineering teams ke bahar hain."
scene_count: 9 beats (one per VO line)
visual_style: "a sunlit Indian station concourse: cream stone arches, a big black split-flap departure board, white letters, amber 'OPEN' status; the careers page on the station's enquiry screen"
logo_file: "web/public/brand/techpe-trek.jpg (ours); Sarvam's mark appears only inside the real page captures"
preferred_cta: "Comment SARVAM (DM: careers link + all 47 roles by department) · follow Tech पे Trek"
post_caption: true
cover_image: true
budget: "FREE (ElevenLabs voice only)"
licensing_requirements: "careers page + Ashby captures quoted as news with credit; everything else built in code"
critical_constraints:
  - "Every count is the careers page's as of 7 Dec 2026, labelled on screen"
  - "No salary, no interview claims, no 'no coding needed'"
  - "Not affiliated with Sarvam AI (small print), and no Sarvam brand art redrawn"
```

## Beat table (motionmaxxing: each beat buys one belief)
| # | Beat | Buys: the viewer believes... | Picture |
|---|---|---|---|
| 1 | hook | ...wait, an AI company wants a motion designer? | the board's top row flips fast and lands on MOTION DESIGNER · BLR, then TECHNICAL WRITER |
| 2 | reveal | ...47 real openings, and 22 aren't engineering | 150 ms stop, the big counter flaps to 47; a second counter lands on 22 |
| 3 | source | ...this is checked, not a rumour | the enquiry screen shows the real careers page, ringed on "47 Open Positions" |
| 4 | engineering | ...there's a lot for engineers | the board pages through the Engineering rows (14) |
| 5 | infra + security | ...deep systems roles too | Inference / Kernels / SRE-HPC rows, then Security (DevSecOps … GRC) |
| 6 | beyond eng | ...my non-coding skill counts | Marketing 7 (Motion Designer, Technical Writer, Growth), Sales/GTM 6, Partnership 3, Product 2 |
| 7 | cities | ...where, and that it's on-site | three platform signs: BLR 35, DEL 9, BOM 3; "ON-SITE" stamps across the status column |
| 8 | tip | ...what they actually ask for | the real Motion Designer posting: "3+ years … a reel", ringed, then "We will notice your easing curves" |
| 9 | cta | ...comment SARVAM | the board's last row flips to COMMENT "SARVAM"; follow Tech pe Trek |

## Block brief (motion-studio)
- **FILM:** 62.6 s, 9:16, 60 fps. One continuous concourse; the camera moves along the board, cutting to the enquiry screen for the receipt.
- **BRAND:**
  - HERO = the departure board (our build);
  - APP = sarvam.ai/careers + Ashby postings (real captures);
  - RESULT = 47 roles, 22 beyond engineering, 35/9/3;
  - SET = a sunlit station concourse.
- **FACTS:** docs/factcheck.md; the date label on every count.
- **TIMELINE:** Liam's word times → web/public/timeline.json (fit_timeline.py); every flip lands on its word.
- **CAMERA:** a slow track along the board, push-ins on the row being read, hard cuts to the enquiry screen.
- **LOOK:** cream stone #efe6d6, board black #15161a, flap white #f4f1e8, amber #f2a93b for OPEN and the counters, one accent: amber = "open now".
- **SOUND:** each flap a clack (the list is the rhythm), a chime before each new department, the stop before 47.
- **CHECKS:** reel_qa, look.py G0/G2/G3, measure strobe/quarters, Scribe on every line, the 360 px phone test on the board text.
