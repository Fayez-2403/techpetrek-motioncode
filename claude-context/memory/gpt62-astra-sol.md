---
name: gpt62-astra-sol
description: "GPT-6.2 Astra & Sol launch reel (projects/gpt62-astra-sol, Remotion 2D source cut, ~98 s): OpenAI page captures + 9 Vimeo films + YouTube \"Building 3D video sets\"; scratch voice until Liam key works"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-17T20:10:54.873Z
---

**The reel (2026-11-17).** A Hinglish news reel built from the user's link to openai.com/index/introducing-gpt-6-2-astra-sol, plus their YouTube link tKoDPOrLMX0.
- **Facts:** `docs/factcheck.md` (21 rows), from the rendered page text. Chart values come from the page's own Vega-Lite data (`docs/source/openai_charts.json`); the payload also has hidden copy, which is never used.
- **Picture:** `src/reel/plan.ts` holds the plates (films at 1.0x, chart/paragraph captures in `public/page/`, rings from `points.json`). `src/compositions/Reel.tsx` renders them.
- **Sound:** `scripts/dump_events.ts` → `audio/events.json` → `scripts/audio/mix_reel.py`, an original 120 BPM score with a drop after the bite.
- **Voice:** `scripts/audio/vo_lines.py scratch|liam`, then `timing_reel.py`.
- **Opening:** the presenter's own lines, "This is no ordinary room… I'm in front of a green screen" (original audio).
- **Honest beat:** Fable 5.2 still leads the AA Intelligence Index (64.6 vs 62.1).

**v0 (rejected):** the Claude bot in a 3D hangar, archived in `out/unused_v0_bot`. See [[source-embeds-not-mascot]].

**Status (2026-11-18):**
- The user saved a new ElevenLabs key, so the narration is now Liam; all 19 lines pass Scribe (`scripts/audio/scribe_check.py`).
- Hook: their own line "OpenAI ne 2 naye model launch kar hi diye — jisse Fable 5.2 ki fati padi hai", with the model names stomping in. The 95.8 s Liam preview is v3.
- The full render waits for the user's OK.

**Liam rules learned here:**
- Speak percentages as English words ("seventy-two point eight").
- "साठ" came out as "सात" (60 → 7), so write "sixty".
- "दो और दस" was replaced, so write "two dollar input, ten output".
- "या webcam" picked up extra words, so drop the "या".

Related: [[reel-pipeline]], [[gpt61-terra]]

**2026-11-23:**
- The project folder is gone from disk; it was not in git (only the Nov 17 template commit).
- The caption CTA was "Comment karo ASTRA". The user asked for that DM, so it was written from the recovered 19-row fact check and saved as `projects/gpt62-astra-sol/post/dm_astra.txt` (786 + 663 characters).
- The fact check text is recoverable from the session log (line ~73210).
