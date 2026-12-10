# Claude session handoff (session e2ed3aae, last update 10 Dec 2026)

This is how to continue this Claude Code session's work on another laptop. Read this, then `CLAUDE.md`, then `memory/MEMORY.md`.
The raw transcript (1.5 GB) is not in git. If you want it, carry it with the local bundle (see RESTORE.md).

## Standing rules (from the user, all still active)
**Before starting**
- Every reel runs the `reel-pipeline`, `motion-studio` and `motionmaxxing` skills. It follows
  `docs/TECHPETREK_MASTER_REEL_STUDIO.md` and must pass the `docs/BENCHMARK_REPO_STUDIO.md` gate.

**Working style**
- Don't ask routine questions; pick the recommended option.
- Explain each change in 1–2 sentences before making it.
- Facts must be exact and sourced (docs/factcheck.md).
- Never name or credit the owner of an X post we rebuild.
- Keep token use low.

**Voice and media**
- Liam (ElevenLabs `TX3LPaxmHKxFdv7VOQHJ`, eleven_turbo_v2_5, hi, speed 1.2, seed 5), Hinglish. The brand is spoken "Tech पे Trek".
- Check every take with Scribe.
- Never bake in commercial songs.

**Renders**
- Never run a full 1080 or 4K render without asking.
- QA: `analysis/reel_qa.py`, `look.py --expect`, `measure.py strobe`, plus NOTE.md and docs/review_log.md.

**Repo upkeep after every change**
- Root README row and .gitignore.
- A DM file in `DM/` (each message under 1000 characters) and the DM README index.
- The memory note.

**Security**
- Downloaded files live in `projects/_dl_*`, and Python runs with `-P`/`-I`.
- Don't run a downloaded repo's own code.
- Don't work around blocked installs or App Control (OCP is blocked).
- Never print or commit API keys (ElevenLabs/KIE keys are in the Windows user environment / HKCU).

## Reels touched in this session, and where they stand
| Reel | Folder | State | Next step |
|---|---|---|---|
| Robot kholo: 10 repos | projects/robot10 | 540 preview v1 done (73.9 s; G0/G2/G3 pass; −14 LUFS); DM ROBOT; caption | Ask the user for the 1080 render OK. Optional: a 2x punch-in on each card's key line (the text is 0.012 H) |
| CAD.EXE | projects/cad-exe | v2 preview done; v3 capture was interrupted; DM CAD + DOCX guide | Re-capture frames_v3 into a NEW folder, encode, run QA, then the 1080 OK |
| Mera AI, ek chalk: 15 repos | projects/chalk15 | 540 preview v4 + cover | 1080 awaits OK |
| Late (yateem), resume7-sites, Sarvam 47 roles | projects/… | previews done | 1080 renders await OK |

## How a reel in this style is built (robot10 / cad-exe / chalk15 kit)
1. **Scaffold:** `python .claude/skills/motion-studio/scripts/new_reel.py <slug> --title "..."`. Copy
   `scripts/audio`, `scripts/capture`, `scripts/encode.sh` and `web/` from robot10.
2. **Facts:** GitHub API + READMEs → docs/factcheck.md. Pages: `node scripts/capture/grab_pages.mjs --mobile`, then
   `python -P scripts/prep_web.py` (cards).
3. **Voice:**
   - Write `scripts/audio/vo_lines.json` (text and roman, token for token).
   - `python -X utf8 -P scripts/audio/vo_liam.py`, then `scribe_check.py`, then `fit_timeline.py`.
4. **Picture:**
   - `web/src/*.js`, served by Vite (robot10 uses port 54300).
   - Stills: `node scripts/capture/frames.mjs --stills t1,t2 --out out/wip_x --gpu`.
5. **Sound:**
   - `frames.mjs --events audio/events.json`, then `score.py`, `mix_vo.py`, and
     `master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2`.
6. **Preview:**
   - `frames.mjs --out out/frames_v1 --from 0 --to <dur> --w 540 --h 960 --fps 60 --gpu`.
   - `sh scripts/encode.sh out/frames_v1 out/<slug>_v1_preview_540x960_60fps.mp4 audio/mix.wav`.
   - Delete the frames after QA.

Gotchas:
- `frames.mjs` skips frames that already exist: always capture into a fresh folder.
- Never edit web/ during a capture (Vite reloads the page).
- ElevenLabs garbles long hyphenated Devanagari names: write them in English.
