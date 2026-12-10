---
name: repo17-flex
description: "17-repo flex reel (projects/repo17-flex) — Three.js studio flight, real tool output per station, gold path + CTA; v2 = flash-forward→VHS-rewind hook + 8 short VO lines (scratch edge-tts until Liam after the 13 Dec reset)"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-29T18:10:24.461Z
---

The 17-repos flex reel (user asked 2026-11-29). It is built from @flxrnc's X post 2126420834629845490, "better than" that video. The user said it is NOT part of the Bro & Bhai / fable series.

**Scene and capture**
- **Scene:** a Three.js studio in `projects/repo17-flex/web/`, served by Vite on 127.0.0.1:54250 (`npx vite --port 54250 --strictPort > ../out/vite.log`).
  - Never pipe vite through `head`: it dies when the pipe closes.
  - `window.seek(t)` is pure.
  - The timeline lives in `web/public/timeline.json`.
  - The page exports the gold-pass times; `node scripts/capture/frames.mjs --events audio/events.json` writes them out.
- **Capture:** `node scripts/capture/frames.mjs --stills a,b --out out/wip --gpu` for stills, or `--out out/frames_preview --from 0 --to 48.6 --gpu` for frames.
  - Headless Chrome with `--gpu` (ANGLE D3D11, Iris Xe) takes about 0.13 s per frame at 540x960.
  - Editing a web/src file reloads the page, so don't edit during a render.

**Picture**
- **Station grid:** each station sits at x = 2 sin(0.9i), z = -6i. Camera offset is (0, 2.9, 5.6), FOV 56. Spacing of 6 stops the previous station blocking the view.
- **Plaques:** MeshBasic (unlit), so bloom doesn't smear the text. The CTA board is MeshBasic for the same reason.
- **Real outputs:** the screens show the tools' real outputs, captured into `assets/tools/*` and packed by `scripts/capture/pack_assets.py`. The packed seq/ and img/ folders are git-ignored because they are third-party. Which station is "ours" and which is "theirs" is in `docs/factcheck.md`.

**Sound and branding**
- **Sound:** an original NumPy synth, `scripts/audio/score.py`, at 120 BPM, mastered with motion-studio `master.py` to -14 LUFS.
- **VO:** v1 was music-only because ElevenLabs had only 6 credits. v2 has the voice; see below.
- **Branding:** no @handle was found in any project file, so the CTA shows the logo plus "Tech pe Trek" and never guesses a handle.
- **DM:** keyword REPOS, in `DM/REPOS__repo17-flex.txt`.

**v2 (2026-11-30):** the user asked for "a very sexy hook" and "little voiceovers".
- **Hook:** a flash-forward (the finished studio, all alive and gold-lit), then a tape-stop and VHS rewind that un-builds it all. The neon snaps on and the title lands on "17".
- **Fitting:** `scripts/audio/fit_timeline.py` fits the picture to the words. It writes `timeline.json` and `captions.json`; the CTA presses land on "Follow / like / share / save" and the comment pill on "REPOS".
- **Voice:** a SCRATCH read (edge-tts hi-IN-MadhurNeural +12 %). ElevenLabs is at 29,994 / 30,000 until 2026-12-13; swap in Liam then (docs/voiceover.md).
- **TTS spellings:** थ्री-डी (not "3D", which read "teen D"), गिटहब, सत्रह, प्रीमियर.
- **faster-whisper:** pass a 16 kHz array, because its PyAV decode fails here (`metadata_errors` kwarg).

**Status:** v2 preview `out/repo17-flex_v2_preview_540x960_60fps.mp4` (53.8 s); v1 is kept. The full 1080 render needs the user's OK. See [[reel-pipeline]], [[repo18-copy-studio]], [[dm-folder]].

**v3 (2026-11-30):** Liam voice on the new ElevenLabs key; hook seed 9 (seed 5 garbled); 50.6 s; `out/repo17-flex_v3_liam_preview_540x960_60fps.mp4`. Liam lines: `scripts/audio/vo_liam.py`; STT: `stt_check.py`.
