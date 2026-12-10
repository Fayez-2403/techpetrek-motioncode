# NOTE: The Hadith Chronicles · EP 01 · The Visitor of Three Nights (hadith-chronicles-ep01)

**Brief:** the user's production prompt (Journals of Sunnah, 2026-12-03): an 80 s 9:16 Hindustani-narrated retelling of
Sahih al-Bukhari 2311, with English subtitles, original 3D environments, a music-free soundscape, their logo and handle,
and the authentic source cited at every step.

**Source discipline:**
- The hadith (Arabic and English) and Qur'an 2:255 (Uthmani and Saheeh International) were fetched from sunnah.com and
  the Quran.com API. They are saved in docs/sources/.
- docs/script.md maps every spoken line to its hadith sentence.
- On-screen Arabic is cut from the saved files by script, never typed.
- One error of my own was caught and fixed before delivery. A shortened night-two line said "the same promise", but the
  first night had no promise. It now says "and a promise", and Scribe checked it.

**Depiction:**
- No person is shown, in any form.
- The visitor exists only through what he does: the door opens, provisions trickle and the heap dips, and the lamp flares
  when he is seized.
- Environments are labelled illustrative.

**Picture:** Three.js, built in code (web/src/main.js).
- A sleeping mudbrick town at night.
- A storeroom: mud plaster, palm-trunk beams, a plank door on a hinge, burlap sacks, date baskets, clay jars, a
  2,600-grain heap of provisions, a clay oil lamp, moonlight through a high window as a volumetric shaft, and dust.
- A sleeping room.
- Dawn transitions and an emerald/gold grade, with 22 shots cut on the narration's words.

**Sound:** original, music-free and synthesised (scripts/audio/sound.py).
- Wind, crickets, birds, footsteps, the door, falling provisions, fabric and the lamp.
- A 1.4 s held silence before "वो शैतान था".
- **Narrator v2:** Amjid, a native Urdu narrator, on eleven_v3, reading **Urdu script**, so ز ف خ غ ق keep their tallaffuz (the user flagged George's ja / pharmaya). Atempo is 1.10, and word timings come from Forced Alignment (scripts/audio/align.py).

## Length
The film is 83.3 s, not 80. The narration of the full story, with the salutations spoken in full, is 79.8 s. The title
beat and the end hold add the rest. Cutting further would mean cutting the hadith.

## QA (preview v4, Urdu narration, 540×960): G0/G2/G3 pass (end hold 0.93 s), 19 cuts (79 % on onsets), strobe 0, −14.0 LUFS; 83.9 s

## QA (preview v3, the earlier George narration)
- **look.py:** G0, G2 and G3 pass (end hold 0.90 s, final shot 9 %). 20 cuts, 80 % of them on sound onsets.
- **Strobe:** 0.
- **Loudness:** −14.0 LUFS, true peak −3.3.
- **reel_qa fails:** the preview size, the 83 s length, and the planned silence before the revelation (73.5-74.9 s).
- **Scribe:** all 8 lines read back as written. One retake was needed: ग़ल्ला was heard as गला. The final mix around the
  reveal reads back in order.

## Machine notes
- **Serving:** Vite's native Rollup binary is blocked by Application Control here. The scene is served by web/serve.py
  with an import map (index.html).
- **Capture:** two capture workers stall the GPU with this shadow-heavy scene, so capture with one.
- **Full render:** the 1080 render was blocked pending the user's OK (project rule). To run it:
  `node scripts/capture/frames.mjs --out out/frames_1080 --from 0 --to 83.297 --w 1080 --h 1920 --q 97 --query x=1 --gpu`,
  then encode with audio/mix.wav.
