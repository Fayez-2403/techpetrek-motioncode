# Voiceover: 17 Repos Flex v2 → v3 (Liam)

**v3 = Liam (2026-11-30).** The new ElevenLabs key; 8 lines for 394 characters + 2 hook retakes. The seed-5 hook garbled after "se", heard as "बनार्शिन मुज्या", so the hook uses seed 9: "ये पूरा 3D Motion Studio सिर्फ 17 Github रीपोस से बना हैं".
- **STT:** faster-whisper medium reads every line back.
- **Fit:** the picture re-fitted to Liam's words, 50.6 s.
- **Cursor:** the CTA cursor's travel margins went from 0.12 to 0.05 s, because Liam says "follow, like, share, save" fast.
- **Kept:** the v2 scratch read in audio/vo_scratch/, its timeline in docs/timeline_v2_scratch.json.

**Voice now:** SCRATCH. Microsoft edge-tts `hi-IN-MadhurNeural` at +12 %, from `scripts/audio/vo_scratch.py`. ElevenLabs is
at 29,994 / 30,000 characters until the reset on 2026-12-13.

**Voice to ship:** Liam (TX3LPaxmHKxFdv7VOQHJ, eleven_turbo_v2_5, hi, speed 1.2, seed 5), about 420 characters. The swap:
1. Write the same ids to `audio/vo/<id>.wav` + `words.json`.
2. Run `fit_timeline.py`, which re-fits the hook, the presses and the captions to Liam's words.
3. Run `score.py`, `mix_vo.py` and `master_score.py`.
4. Re-render the frames whose times moved (the hook and the CTA if the hook length changes; otherwise the CTA only).

**Picture follows the voice:**
- The flash-forward ends when "studio" ends.
- The rewind fills the pause.
- The title lands on "सत्रह" (17).
- Each CTA button is pressed on its own word, and the comment pill on "REPOS".

| id | Text for the voice (Devanagari, English words in English) | Caption (Roman) | Anchor word → picture |
|---|---|---|---|
| hook | ये पूरा थ्री-डी motion studio... सिर्फ़ सत्रह गिटहब repos से बना है। | Ye poora 3D motion studio... sirf 17 GitHub repos se bana hai. | starts at 0.12 s; sets the flash, rewind and title |
| sketch | पहले हर shot का sketch और plan बनता है। | Pehle har shot ka sketch aur plan banta hai. | "sketch" at station 1 + 0.05 s |
| build | फिर असली थ्री-डी आता है: scan, Blender और Three.js। | Phir asli 3D aata hai: scan, Blender aur Three.js. | "scan" at 3d-model-anything |
| style | अब style, तुम्हारे brand का, बिना AI look के। | Ab style, tumhare brand ka, bina AI look ke. | "style" 0.3 s before DESIGN.md |
| motion | फिर motion, sliders से लेकर code से बनी video तक। | Phir motion, sliders se lekar code se bani video tak. | "sliders" 0.4 s before Tweakpane |
| premiere | और आख़िर में... प्रीमियर! | Aur aakhir mein... premiere! | "प्रीमियर" as cinetic's curtains open |
| studio | सब मिलकर बनता है, एक पूरा studio। | Sab milkar banta hai, ek poora studio. | "studio" 0.5 s before the board lights |
| cta | Follow, like, share, save करो... और comment करो REPOS, सारे 17 links DM में मिलेंगे। | Follow, like, share, save karo... aur comment karo REPOS, saare 17 links DM mein milenge. | "Follow" 0.6 s after the board lands |

**Spellings that fix the TTS (checked with faster-whisper small, hi + en):**
- थ्री-डी, not "3D": it read "teen D".
- गिटहब, not "GitHub": it read "gitaab".
- सत्रह, not "17".
- प्रीमियर, not "premiere": it read "premiye".

After the fix, STT (en) heard: "This whole 3D motion studio is made up of only 17 Github Repos", "Then the real 3D comes, Scanned Blender and 3.js", "And finally, Premier".
