---
name: gh-series-voice
description: "GitHub Trending series (gh1-gh4) Hinglish voice — user chose Hindi-enforced Turbo over v3 (accent drift), brand spelling, take validation"
metadata:
  node_type: memory
  type: project
  originSessionId: a6201191-0aeb-4217-88c3-e385658ddccd
  modified: 2026-10-18T12:29:00.799Z
---

The GitHub Trending series (variants gh1–gh4, Techpe Trek Instagram) uses ElevenLabs Liam. With eleven_v3, Liam's American accent carried over into the Hindi words after each English word, and the user disliked that. On 2026-10-16 they listened to A/B clips and chose option H: **eleven_turbo_v2_5 with language_code=hi**. It's calmer (no [tags]) but keeps the Indian accent. On 2026-10-18 gh3 got seed 12 and gh4 got seed 5 with --speed 1.1 (make_reel_vo.py --model/--language/--speed). gh1/gh2 are still v3 (the user asked for parts 3–4 only). The v3 takes are backed up in out/backup_gh3_gh4_voice_v2/.

- Brand: with Turbo, SPOKEN "Techpe" → "टेकपे" (no pause; heard "TechPay Trek"). "Tech पे" made Turbo pause 0.8 s inside the brand. "Tech-peh" (gh1/gh2) is heard as "Tech पर Trek" / "TechPatrec". Even with "टेकपे", some seeds slur it to "TechPatrek", so pick the seed.
- With v3, atempo 1.08x or faster turned "और" into "or". With Turbo, use the model's own `speed` setting instead of atempo.
- Validate takes with ElevenLabs speech-to-text (scribe_v1, language_code=hin), transcribed twice (results vary), plus pace (target 2.3–2.6 words/s). Speech-to-text confidence can't judge accent, so the user's ears decide.

- 2026-10-18: the user wants the narration itself in Hindi, not English sentences (Part 4's four Karpathy rules were rewritten in Hindi), and English words said with Indian pronunciation. With Turbo + hi, Devanagari respellings in SPOKEN (पार्ट, क्लॉड कोड, रूल्स, कारपाथी…) did this, but the user then asked for repo and product names (Karpathy skills, Claude Code, CLAUDE.md, claude-mem) to stay in English pronunciation, with only the other English words in Devanagari. Some seeds then mishear words ("accuracy part" for "आख़िरी part", "James" for "gems"), so pick the seed with speech-to-text. Re-recording only some lines and splicing them in at a pause works; match loudness and soft-limit plosive spikes.

- 2026-10-18 (later): the user wants Hindi words in pure Hindi and English words ("gems") in proper English, not Devanagari-respelled (जेम्स sounded like "James"). They want the brand said precisely as "Tech पे Trek". With Turbo, SPOKEN "Tech पे" placed before "को follow करो" gives no pause, and some seeds are transcribed with Devanagari पे. Repo explanations should go deeper, with statements taken from the README. Splice tool: scratchpad splice_lines.py. Each splice pass loses about 0.4 dB, so reset the voice to -18.5 dB at the end.

- 2026-10-18 (hooks): no "Part three/four" openers. Each part gets its own scroll-stopping hook, worded differently. Hooks are recorded on eleven_v3 with single-word [excited]/[enthusiastic] tags, language_code=hi, stability 0.0, no previous/next_text (v3 rejects them), and spliced before the Turbo body. Pick the take by speech-to-text plus accent_score.py (Hindi confidence after English words).

**Why:** pronunciation and accent are the user's main concern, and all parts should sound like one voice. See [[reel-preferences]].
**How to apply:** for new parts or voice fixes, use Turbo + hi with several seeds and validate before installing. Ask before re-rendering. Offer to bring gh1/gh2 onto Turbo if consistency matters.
