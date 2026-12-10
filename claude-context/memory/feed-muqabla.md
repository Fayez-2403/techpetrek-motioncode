---
name: feed-muqabla
description: "4th ink-cel system-design fable \"Feed ka Muqabla\": push vs pull feed fan-out as a qawwali muqabla (Liam = Bhejo/push, Amogh = Maango/pull); v2 = full-sentence banter + ElevenLabs Music qawwali song (72 s, BERTH_VER=v2); DM FEED; full render awaits OK"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-11-28T10:13:59.262Z
---

projects/feed-muqabla, built 2026-11-28 on the [[film-prints]] ink-cel engine (copied, re-dressed).

- **Ask:** "1 min unique style reel on any system design topic, with comparing and trade-off, learn from the qawwali style". The answer: a qawwali muqabla (party vs party), the format made for comparison.
- **Story:** fan-out on write (Party Bhejo, saffron, left) vs fan-out on read (Party Maango, emerald, right). The superstar taunt and the 500-follows taunt, then a taraazu where each pan gets a feather + an iron weight and the beam ends level. The milan = the hybrid (push for most, pull for celebrities, merge at read).
- **Real:** High Scalability's summary of Twitter's "Timelines at Scale": 31 M followers / up to 5 min; 300K reads vs 6,000 writes per second; "merge in her timeline at read time" (a 2013 plan: the voice says "plan"). Shown through a jharokha mask.
- **Voice lessons:** both Liam and Amogh say "write" as "ride" in Hindi sentences, so use likhna/padhna. Give a fixed line its own small take (`take` field in voScript) so the clean lines aren't re-read. Never put a clap on a line's first consonant, or an SFX on a word's last phoneme.
- **Outputs:** out/feed-muqabla_v1_preview_540x960_60fps.mp4; post/caption.txt; DM/FEED__feed-muqabla.txt.

**Why:** the user wants each fable to change topic, format and look while staying viral and fact-exact.
**How to apply:** the next fable needs yet another special format (chant, qawwali, … next maybe a radio play, a kabaddi commentary, a court case); reuse the jharokha/porthole grab shot and the beat-snapped two-voice timing.

**v2 (2026-11-29):** the user asked: "improve the voiceover, add the song, narrate it in a qawwali banter, smooth song, conversational complete dialogues".
- **What changed:** full-sentence nok-jhonk ("Irshaad, Bhejo ustad!", "Aur Maango sahab…") and an original ElevenLabs Music qawwali whose chorus sings "Aaj ki mehfil mein, muqabla!" once (Demucs split; see [[elevenlabs-music-song]]). 72.4 s.
- **Where it lives:** voScript.v2.json, SCENE_TIMINGS.v2.json, BERTH_VER=v2 renders; v1 is kept (shots_v1.py, the v1 mp4).
- **Next:** if the user wants it tighter than 72 s, cut lines rather than speeding up the voice.

**v3 (2026-11-29):** the user said the gharana explanations must be in "singing mode, not just a readout". So both "how my gharana works" verses are sung: separate ElevenLabs Music verse pieces in the song's key, crossfaded into reserved windows. The banter, facts and taunts stay spoken. 77.7 s, BERTH_VER=v3, voScript.v3.json.
- **How to apply:** in a music-format reel, the teaching lines get SUNG (pure-Hindi lyrics); keep the spoken voice for numbers, sources and banter.

**v4 (2026-11-29):** the user shared lj.techie's S3-vs-CDN "sangeet face-off" (fully sung duet + white diagram panel on top) and picked "full song + diagram panel".
- **What it is:** a 98 s sung qawwali duet from 9 ElevenLabs Music pieces (STT-gated, joined on the beat), a split screen (ink board on top, mehfil below), karaoke captions with keyword pills. "Twitter ka plan" and the usool are spoken (v3 takes). BERTH_VER=v4.
- **How to apply:** for a song-led explainer, write pure-Hindi sung lines, keep exact names and numbers singable or spoken, and give each verse its own piece.
