# Voiceover: 10 Tools, 1 Studio (teardown)

**NOW: Liam (2026-11-30).** The new ElevenLabs key has 39,542 characters left. `scripts/audio/vo_liam.py` made all 14 lines for 937 characters: TX3LPaxmHKxFdv7VOQHJ, eleven_turbo_v2_5, hi, speed 1.2, seed 5, stability 0.4, similarity 0.75.
- **STT:** faster-whisper medium reads every line back (en + hi: "दसो टूल्स एक ही कंपनी के हैं, Scenario", "MIT license… 86 skills", "1,342 models… free").
- **Fit:** the picture re-fitted to Liam's words, 59.7 s.
- **Kept:** the scratch read in audio/vo_scratch/, and its timeline in docs/timeline_scratch.json.

**Voice now:** SCRATCH. Microsoft edge-tts `hi-IN-MadhurNeural` at +20 % (`scripts/audio/vo_scratch.py`). Pauses over 0.24 s are cut to 0.2 s (`vo_tighten.py`). ElevenLabs is at 29,994 / 30,000 characters until the reset on 2026-12-13.

**Voice to ship:** Liam (TX3LPaxmHKxFdv7VOQHJ, eleven_turbo_v2_5, hi, speed 1.2, seed 5), about 1,000 characters. The swap:
1. Write the same ids to `audio/vo/<id>.wav` + `words.json`.
2. Run `fit_timeline.py`, then `score.py`, `mix_vo.py` and `master_score.py`.
3. Re-render. Every beat moves with the words.

The lines are in `scripts/audio/vo_lines.json` (Devanagari for the voice, Roman for the captions). All 14 are one flowing sentence each.

**Spellings that fix the TTS:**
- Checked with faster-whisper small, and medium where small was unsure:
  - क्लॉड (not "Claude", which was heard as "cloth");
  - एम-आई-टी (not "MIT", which was read as the word "mit");
  - कैनवस (not "Canvas", which was heard as "can bus").
- Spelled out from the first draft:
  - थ्री-डी (not "3D", which reads "teen D");
  - फ़ोर-के (not "4K").
- Numbers are spelled out (सत्रह, छियासी, अस्सी, तेरह सौ बयालीस), with a caption span hint for 1,342.

**STT read-back (faster-whisper, en):**
- "This post is said to be capable of making a complete creative studio with 10 open source tools"
- "let's tear down… 10 tools of the same company"
- "Blender plugin's code is open… GPL… credits"
- "13 camera angles"
- "GameDev OS MIT license… 86 skills" (medium)
- "80 seamless loops… canvas code"
- "1342 models in the 3D collection, absolutely free"
- "17 courses… 90 lessons"
- "Verdict: code is open… engine Scenario… credits"
