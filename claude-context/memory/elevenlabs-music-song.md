---
name: elevenlabs-music-song
description: "How to make an original song for a reel with ElevenLabs Music (composition plan fitted to VO times) + Demucs stem split; sung lyrics pure Hindi, carve 1-4 kHz under the voice"
metadata:
  node_type: memory
  type: reference
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-28T18:33:00.150Z
---

Built for [[feed-muqabla]] v2 (2026-11-29), when the user asked to "add the song" (ElevenLabs allowed).

- **Song script:** projects/feed-muqabla/scripts/audio/song.py. It POSTs `/v1/music` with `model_id music_v1` and a `composition_plan`: global styles + sections cut to the VO's own line times, with `lines` only on the sung sections. The key is read from HKCU via vo.key().
- **Expect re-rolls:** takes differ in key and tempo (take 1 was in B, take 3 in G), so you can't splice across takes.
- **Lyrics:** a sung English word inside a Hindi lyric gets mangled ("feed" became "bheed" or "kul"). Sung lines are pure Hindi; English stays in the spoken VO.
- **Looping chorus:** the model loops its sung hook through "instrumental" sections, even with negative styles. Fix it with Demucs: `python -m pip install --user demucs`, then `python -m demucs --two-stems=vocals -n htdemucs`. Torch CPU is already installed, and a 76 s song takes about 1.5 min. Keep the vocal stem only in its window (song_bed.py).
- **Mix:** duck the song about 0.7 under the voice and carve 1-4 kHz while anyone speaks. Otherwise Scribe hears "reads" as "tweets" and "feed" as "speed".
- **Checks:** STT each section of the song (sung words, and no vocals under the dialogue), then the final mix.
- **Rights:** never bake commercial songs ([[music-trending-songs]]); a generated original is fine, credited "made with ElevenLabs Music".
- **Sung verses:** one long song with several lyric sections misplaces them (late, garbled, skipped). Generate each verse as its own short piece (3 s lead-in + verse + 3 s tail) in the main song's measured key and BPM. Crossfade it into the window, beat-aligned (projects/feed-muqabla/scripts/audio/verses.py + song_bed_v3.py).
- **Don't use TTS for singing:** eleven_v3 "[singing]" barely sings (pyin held-note share 2 %).
- **Unison:** two TTS voices in unison smear words; keep the partner at 0.2 under the lead.
