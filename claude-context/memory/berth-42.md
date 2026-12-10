---
name: berth-42
description: "Berth 42 — system-design fable (ticket booking: race condition → per-seat lock → lock+TTL) in @treyscalez's hand-inked cartoon-cel style drawn fully in code; story v1 written 2026-11-27, awaiting user yes"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-27T09:02:01.093Z
---

**Start (2026-11-27):** the user shared @treyscalez's X post, a free prompt for an "old hand-inked cartoon cel drawn fully in code" style.
- The verbatim prompt is git-ignored in `projects/berth-42/assets/references/`.
- The example is a 102 s true-crime short at 2.6 words/s, with a new shot about every 3.4 s.
- The user asked for full KT, then for me to act as an "Oscar-winning director" and choose a system-design topic + use case myself.

**My pick:** the ticket booking system (Tatkal). The story:
- two men, one berth-42 ticket, on the night train;
- rewind to a 10 AM booking office: two clerks, one register, a race condition;
- Bade Babu's fix: a per-seat padlock;
- twist: Ramu locks a seat and goes for chai, so the berth is empty all night (a stuck lock);
- fix: a sand timer on the lock (TTL) → `SET seat:42 chhotu NX EX 600` → the payment-page countdown;
- CTA: SEAT.
- About 233 words, about 70 s.

**Files:** `docs/story.md` (treatment, script, 3 titles, cast, sets, palette), `docs/KT_ink_cel_style.md`, `docs/factcheck.md` (F1 Tatkal AC 10 AM, F2 Redis NX EX), `docs/brief.md`.

**Design sheet v1 (2026-11-27):** the user said "proceed", so gate 2 was built.
- **Sheet:** `out/design/DESIGN_SHEET_berth42_v1.png`.
- **Kit:** `ink/` (core pen polygons, kit, face, figure with a rig and two-bone IK, finish, palette, text); `cast/` (5 characters); `sets/` (compartment, office, platform).
- **Honest reference check:** about 43% for the close-up, 30-35% for the whole video.
- **Gotchas:**
  - Pillow polygons at 3x; `boxy()` keeps rectangles from blobbing.
  - The Archivo-VF axes are [Weight, Width].
  - numpy.random once hit a transient Application Control block (a retry worked).

**Preview v1 BUILT (2026-11-27).** The user said "build it now, hook strong speech + visual".
- **File:** `out/berth42_v1_preview_540x960_60fps.mp4`, 75.3 s.
- **Hook:** "Ek berth. Do ticket. Aur dono asli!" over slamming tickets, ASLI stamps, a whip.
- **Voice:** Liam, 22 lines, all STT-correct. Shamu renamed **Shyamu** (Liam says Shyamu); बर्थ spelled for berth.
- **Engine:** `film/` (engine, props, shots: 33 on word times; render: a 7-process Pool, drawings at 30 fps in a 60 fps master).
- **Mix:** `scripts/audio/mix_reel.py` (1930s score, 86 events; the brand needs music x0.15 plus a high glock ting in the pause).
- **QA:** G0/G2/G3 pass, 0 strobe, -14.8 LUFS. Cut sync 24 % by look.py.
- **Post kit:** post/caption.txt, DM/SEAT__berth-42.txt.
- **Full 1080 render awaits OK.** The grain makes CRF 17 big (131 MB at 540).

**v2 (2026-11-27):** the user asked to "smoothen... end in sentences, not break one by one... conversational impact".
- **Script:** `src/config/voScript.v2.json` (253 words, flowing sentences; `join` flags read run-on lines as one sentence; pauses 0.10/0.20).
- **Build:** `BERTH_VER=v2` for engine, mix and render; `--version v2` for the voice/timing scripts.
- **Preview:** `out/berth42_v2_preview_540x960_60fps.mp4`, 74.4 s, all STT-correct.
- **Caution:** shots.py is now anchored to v2's phrases, so a v1 re-render needs the old anchors.
- **Rule from this round:** the user wants conversational flowing sentences, never staccato fragments.

**Old gate plan (superseded by "build it now"):**
1. the design sheet (cast + sets + locked palette);
2. the shot list + one still per shot;
3. the render (ask before the full render).

**Machine notes:**
- rsvg-convert, cairosvg and skia are not installed.
- faster-whisper is blocked by Windows Application Control.
- Plan: Pillow polygons at 3x supersample; a 60 fps master with drawings on twos.

**Why:** a new style plus a new series idea (system design as period fables). Never claim IRCTC/BookMyShow internals.

Related: [[bro-bhai-concept-format]], [[reel-pipeline]], [[dm-folder]]
