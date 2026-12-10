# Brief: Anatomy of an AI Software Factory: one ticket down the line

Created 2026-12-07 from the motion-studio reel template (`new_reel.py ai-factory-line`).
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

## NEW REEL BRIEF
```yaml
project_title: "Anatomy of an AI Software Factory: one ticket down the line"
subject_and_angle: >
  Akshay Pachaar's X article (6 Dec 2026): top engineers do not run a smarter agent, they run a process around
  ordinary agents. We follow ONE real ticket (T-002, the search box) down his open-source factory, using the run
  records his factory committed (factory/runs/*.json, 2 Dec 2026), and show the third ticket (T-006) that the line
  stopped on its own.
primary_source_urls:
  - https://x.com/akshay_pachaar/status/2129640314420052121          # the post + the article (fetched via api.fxtwitter.com)
  - https://github.com/patchy631/ai-software-factory                  # MIT; cloned to projects/_dl_ai-software-factory @ e7a7b67
secondary_reference_urls:
  - "Lauren Tan, 'All Code Is Slop (Except Mine)', AI Engineer Code Summit (her slide, as published in the article)"
mode: EXPLAINER       # with SOURCE receipts on every station
idea: "#9 'the tool is the set' + #15 'one object through the pipeline' (guide/ideas.md): the ticket rides the line"
runtime_seconds: 62
runtime_max_seconds: 75
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"  # Devanagari TTS, Roman captions
voiceover: "ElevenLabs Liam, eleven_turbo_v2_5, language hi (channel default; the user chose it over v3)"
soundtrack: "ORIGINAL: NumPy/teardown-sfx score, 112 BPM, press-and-conveyor kit; SFX from picture events"
hook: "Ek engineer ne sirf October mein 3,127 pull requests ship kiye, aur wo teen hazaar diffs padhti bhi nahi."
core_reveal: "A factory is not a smarter agent: it is a process around ordinary agents (spec, own worktree, read-only inspector, hard rules, one-at-a-time merge, a record)."
scene_count: 12 beats (one per VO line)
featured_source_videos: []        # the article's 3 screen recordings are not used (we show the repo's own files instead)
visual_style: "Paper-craft factory in the article's own drawing grammar: warm ivory card, ink outlines, the article's pastel station colours, Claude terracotta for 'an agent is working'"
actor_reference_images: []
mascot_or_character_reference_images: []   # no mascot: the hero is the ticket file itself, the performers are the station machines
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "Comment FACTORY (DM: repo link + Akshay's setup prompt + the article link) · follow Tech पे Trek"
post_caption: true
cover_image: true
budget: "FREE-FIRST (no paid generation; ElevenLabs voice only)"
licensing_requirements: "Repo files MIT (credited); article images and Lauren Tan's slide are quoted as commentary with credit; everything else built in code"
critical_constraints:
  - "Every number on screen comes from the article, the repo's run records/config/git, or her slide (docs/factcheck.md)"
  - "We did NOT run the factory or its tests (the permission system blocked executing the downloaded repo). Receipts are the repo's committed records, never 'our run'."
  - "No invented PR numbers, names or screens; abridged spec lines are labelled abridged"
  - "Ask before the full 1080 render"
```

## Logline
A developer who runs three Claude Code sessions and drowns in diffs follows one ticket down a real AI software factory,
and learns that the trick is the line, not the model.

## Block brief (motion-studio)
- **FILM:** 62 s, 9:16, 60 fps. One continuous factory hall; the camera rides with the ticket.
- **BRAND:**
  - HERO = the ticket file `factory/tickets/T-002.md` (a real Markdown sheet whose `status:` line restamps at every station).
  - APP = the factory plugin (agents/*.md, hooks/*.sh, scripts/cli.ts).
  - RESULT = T-002 merged to `main` in 9 min 12 s (20:49:28 → 20:58:40 UTC, 2 Dec 2026); T-006 escalated (539 > 400 lines).
  - SET = a sawtooth-roof paper factory (the article cover's own building) with 8 stations.
- **FACTS:** docs/factcheck.md (F1-F20), all before the voice.
- **FORMAT + RENDERER:** Three.js page (web/, Vite :54360), `window.seek(t)` pure, captured with headless Chrome
  (`--gpu`, ANGLE) to JPEG frames, ffmpeg H.264 High / yuv420p / BT.709. Not Remotion: the world is 3D and the teardown
  "one input drives everything" pattern needs one scene graph.
- **TIMELINE:** `web/public/timeline.json` is written by `scripts/audio/fit_timeline.py` from Liam's word times. The
  factory clock `τ(t)` (real UTC of the run) is a piecewise-linear map keyed to those words. The ledger, the sheets'
  `status:` lines, the wall clock and the other two tickets all read τ(t) and the real run records
  (web/public/runs.json), so the picture cannot disagree with the log.
- **BEATS:** see the table below.
- **LOOP:** no loop. It ends on the CTA, end hold ≤ 1.4 s.
- **CAMERA:**
  - a 3/4 tracking dolly beside the belt (the ticket is ~40 % of the width at the stations);
  - a crane-up reveal for the title;
  - whip pans at the section changes, cut on motion;
  - one rewind (the wall clock spins back to 20:55:47) for T-006, because it really escalated before T-002 merged.
- **LOOK:**
  - ivory card #F4EEE3 ground, ink #2B2A28 outlines (inverted hull);
  - station housings in the article's diagram colours: spec blue #CFE3F7, build green #D5EDD2, inspect orange #F8D9B8,
    approve purple #E3D7F3, merge rose #F6CFCB;
  - accent terracotta #D97757 = "an agent is working right now";
  - signals: andon amber #F2B33D, pass green #3FA66B;
  - type: Kalam Bold (the article's hand-lettered labels), JetBrains Mono (files), Archivo (captions);
  - warm skylight shafts from the sawtooth roof, soft shadows, low bloom.
- **SOUND:**
  - a 112 BPM bed: press-thud kick, conveyor-clack hats, e-piano chords in D minor;
  - SFX on picture events: 6 stamps on the 6 criteria, booth doors, key taps, a camera shutter + flash, the gate clunk,
    the andon two-tone + beacon, the merge lock, the receipt printer, CTA pops;
  - a 150 ms ducked stop before "ruk gaya"; mastered to -14 LUFS, TP ≤ -2 dBTP.
- **CHECKS:**
  - analysis/reel_qa.py;
  - motionmaxxing look.py (G0/G2/G3, plus G1/G4 by eye);
  - measure.py quarters/strobe;
  - Scribe + faster-whisper on every line;
  - verify_assets.py;
  - the Benchmark gate in review_log.md.

## Beat table (each beat buys one belief)
| # | role | VO (Roman) | picture | buys |
|---|---|---|---|---|
| 1 | hook | "Ek engineer ne sirf October mein 3,127 pull requests ship kiye, aur wo teen hazaar diffs padhti bhi nahi." | macro on a PR sheet → pull back: 8 paper stacks at her real monthly values (68 … 3,127), her slide on an easel; a magnifier is set down unused | the viewer believes it's real and wants to know how |
| 2 | problem | "Aur idhar hum teen Claude Code sessions kholte hain, toh do ek hi file pe lad padte hain, aur har session bolta hai, done." | one shared bench, `styles.css`: three terracotta arms grab one sheet, two collide, one overwrites, three "done!" tags | "that's me" |
| 3 | turn | "Model wahi hai. Fark hai ek process ka, jise kehte hain AI software factory." | crane up: the stacks sit on a factory floor; the line powers on station by station; the `factory/` sign lands | it's a process, not a model |
| 4 | source | "Akshay Pachaar ne ye factory open source banayi hai. Chalo, ek ticket ke saath chalte hain." | the hopper drops T-011, T-002, T-006 (real titles); the ledger board lights | this is a real, runnable thing |
| 5 | proof | "Ticket bas ek Markdown file hai. Code se pehle spec-writer likhta hai ki done ka matlab kya hai: chhe criteria, aur har ek ka saboot." | close on the real T-002.md; the spec press stamps 6 criteria (abridged), each with its check badge | done is defined first |
| 6 | proof | "Har builder apne alag git worktree mein kaam karta hai, toh koi kisi ka adhoora kaam nahi chhoota." | three glass booths with the real branch names; the builder writes the real file list; check-edit.sh blinks after each edit | no collisions |
| 7 | proof (hero) | "Phir ek alag evaluator check karta hai, jiske paas edit tools hi nahi hain. Wo khud tests chalata hai, khud screenshots leta hai." | the inspector arm has a camera and NO hand; its tag reads the real `disallowedTools: Edit, Write`; flash; the real verdict PASS 20/20 · 35/35 | the grader is independent |
| 8 | proof | "Pass hua, toh merge queue ek-ek karke merge karti hai. Spec se main tak, sirf nau minute." | airlock, one branch at a time; T-011 is already on main; T-002 lands (90c27f9); clock 20:49:28 → 20:58:40 | it is fast AND safe |
| 9 | turn | "Lekin teesra ticket sab pass karke bhi ruk gaya, kyunki diff 539 lines ka tha, aur rule kehta hai, 400 se upar, insaan dekhega." | the clock rewinds to 20:55:47; T-006 at the gate: ESCALATE; the andon cord pulls, amber beacons; the sheet drops to needs-human | the line knows when to stop |
| 10 | proof | "Har run ka record bachta hai, taaki line khud behtar hoti rahe." | the receipt printer prints T-002.json events; kaizen.md board | it gets better by itself |
| 11 | thesis | "Toh factory koi smarter agent nahi hai. Ye agents ke around ek process hai." | the whole line running, three tickets in their real final states | the one thing to remember |
| 12 | cta | "Repo aur setup prompt chahiye? Comment karo FACTORY, aur Tech पे Trek ko follow karo." | end of the line: the repo page + comment FACTORY + follow/like/share/save | act now |

## Ideas considered
1. **(chosen) One ticket down the real line.** The hero is the ticket file. The factory is literally the article's
   cover building, and the stations are plain files.
   - Cover-the-logo test: an andon cord, a read-only inspector and a one-lane merge airlock belong to this article's
     thesis, not to any "AI agents" reel.
2. Typographic essay: the article's four takeaways as kinetic type over a desk of terminals. A deck in motion; rejected.
3. A real-output montage of us running the factory on the paper tracker. The most real, but running the downloaded
   repo was blocked by the permission system, and agent runs spend the user's Claude plan. It's parked, and the user
   can allow it later.

## Assumptions made
- **Length:** ~62 s (the user gave no length; recent explainers ran 60-80 s).
- **No mascot:** an explainer of someone else's article. The machines perform, and the ticket is the carrier.
- **CTA DM:** the repo link, Akshay's setup prompt and the article link (public, his). Same as the CLIP/REPOS DMs. No
  PDF and no "free resources" promise (the roadmap reel rule).
