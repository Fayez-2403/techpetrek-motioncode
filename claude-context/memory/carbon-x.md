---
name: carbon-x
description: "Carbon-X DNA-model news reel (2026-10-23, variant carbonx, projects/carbon-x): 50 s Hinglish, navy lab + teal helix; voiced (seed 5), 60 fps master rendered 2026-10-23"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-10-23T08:40:16.030Z
---

Built 2026-10-23 from the user's TechpeTrek brief "CARBON-X". Variant `carbonx` (+ `carbonx_cover`, `carbonx_cover_clean`), scene `app/src/scenes/carbonx.ts`, pipeline `analysis/{script_carbonx,carbonx_vo,carbonx_cues,carbonx_music,carbonx_mix,carbonx_scene_map}.py` (duet pattern), deliverables `projects/carbon-x/output/`.
- Facts only from the HF model card (Wired and Reddit fetches blocked, unused). Receipts in `app/public/carbonx/screens/` via shoot_text.ts.
- The word-for-word VO (806 chars) runs ~55 s at Liam's natural pace: carbonx_vo.py places each line separately, caps follow-on pauses at 0.22 s and solves a pitch-preserving tempo <= x1.10 to hold 50.0 s. `--scratch` builds a no-voice layout for building the picture.
- render.ts takes `--variant <name>`, not the VITE_VARIANT env var (stills of the wrong reel otherwise).
- Voice: Liam turbo hi **seed 5, speed 1.2**, tempo x1.00 (word for word on the take and the final mix). Rejected: seed 12 @1.14 (56.5 s; atempo x1.09 smeared "का"), seed 12 @1.2 (added "open source"), seed 21 @1.2 (added "sausage pipe"). Lesson: speed via ElevenLabs' own `speed`, not atempo; audition 2-3 seeds, extra words do happen.
- Mix lessons: foley also carved 8 dB in 300-4000 Hz under the voice; bed carve widened to 250-4000 Hz; snares/tilli/na 0-120 ms before a word onset at 45%. "hain," (35.97 s) is a soft syllable in the take itself (-21 dB vs median word), not masking.
- The new ElevenLabs key is saved by the user (setx, HKCU\Environment); carbonx_vo.py reads it there first.

- DONE 2026-10-23: master `projects/carbon-x/output/reel_1080x1920_60fps.mp4`, QA 8/8, -14.1 LUFS, 3000 frames, deterministic. Render with WORKERS=1 on this laptop (Iris Xe; 2 workers + low RAM crashed: fence wait failed / x264 malloc failed).

**Why:** rebuild order: take (seed 12) -> vo -> cues -> music -> mix -> scene_map -> stills -> render -> reel_qa. See [[claude-duet]], [[reel-pipeline]].
