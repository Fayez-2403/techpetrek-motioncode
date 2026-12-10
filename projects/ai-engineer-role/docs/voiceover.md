# Voiceover: What does an AI Engineer do?

1. **The Hinglish-first VO.** src/config/voScript.json is the source: `cap` is the Roman caption, `tts` is Devanagari plus English words.
2. **The timecoded script,** filled from SCENE_TIMINGS.json after the take: shot | words | emotion | visual proof.
3. **TTS-clean text,** with no markup the voice would read out.
4. **An ElevenLabs v3 performance version** (optional, text only). The channel voice is Liam on eleven_turbo_v2_5, the user's pick.
5. **Subtitles** come from the REAL audio timings (scripts/export_kit.py -> post/captions.srt), never guessed.

**House voice:**
- an energetic Indian tech creator;
- short, purposeful sentences;
- technical names pronounced right;
- a mini-pause before the payoff number;
- a punchy final question.

"Tech पे Trek" must be spoken correctly. Check every take with STT.

## This reel (v1, 2026-12-04)
- **Take:** one ElevenLabs take (audio/takes/reel_s7_*.mp3): Liam TX3LPaxmHKxFdv7VOQHJ, eleven_turbo_v2_5, language hi, speed 1.2, stability 0.4, similarity 0.75, seed 7.
  It is cut into 21 lines by the take's character timestamps.
- **Pauses:** `scripts/audio/tighten.py` shortened in-line pauses longer than 0.22 s to 0.14 s (0.20 s after a question mark). That saved 9.26 s, leaving 75.6 s of speech.
  The voice itself is untouched: no time-stretch, words remapped exactly (58 of 59 phrases exact, 1 estimated).
- **Pronunciation spellings in `tts`:**

  | Text | Spelled as |
  |---|---|
  | AI | ए-आई |
  | IT | आई-टी |
  | MCP | एम-सी-पी |
  | PDF | पी-डी-एफ |
  | LLM APIs | एल-एल-एम एपीआईज़ |
  | RAG | रैग |
  | CTA | "Comment करो इंजीनियर", "Follow करो Tech पे Trek …" |

- **STT checks:**
  - **Scribe:** first pass heard "RAG" in l02 as unclear. After the रैग spelling, the re-check was clean. Brand: "Tech पे Trek" heard right.
  - **faster-whisper** (second opinion, `captions.py --lang hi`): no missing lines. "APIs" comes back as one plural word (इपियाइस), as intended, never "A P Is".
- **Captions:** the user's own words in Roman Hinglish (commas added for reading). Three groups are hidden because the same words are on screen as big type: w03 "AI ENGINEER!", c01 "complete SIX-MONTH AI ENGINEERING ROADMAP!" and c06 (the tagline).
