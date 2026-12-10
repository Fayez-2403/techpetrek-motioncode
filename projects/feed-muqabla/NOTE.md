# Feed ka Muqabla: NOTE

## v4 (2026-11-29): the whole reel is a sung qawwali duet, on a split screen
The user shared lj.techie's "S3 vs CDN" reel to learn from (docs/reference_lj_techie_s3_vs_cdn.md) and picked "full song + diagram panel".
- **Song:** an original qawwali duet built from 9 ElevenLabs Music pieces (src/config/song_v4.json, all in F# minor at 99 bpm; scripts/audio/pieces_v4.py). The pieces: a sung intro (the interview question), Bhejo's and Maango's chorus halves, four verses (push pride + Twitter's 3 lakh vs 6,000; pull = one copy; Lady Gaga 31 million / 5 minutes; 500 follows), the bridge (the trade-off + milan) and the tag ("Dono ka milan, yahi hai jawaab!").
  - **Gate:** each piece is STT-checked: every must-hear fact word plus a lyric-recall gate, re-rolled up to 4 times.
  - **Joining:** the pieces are joined on a regular beat grid (assemble_v4.py), each cut half a beat before its first sung word and a quarter beat after its last.
  - **Chorus:** generated once and used twice. The middle chorus was dropped to keep it at 98 s.
- **Spoken over the music:** Amogh's "Twitter ka plan bhi bilkul yahi tha!" and Liam's "Gharana nahi, trade-off chuno!", both STT-checked v3 takes. The music model sang "Twitter" as "Paper", so that claim stays spoken. Then Liam's brand CTA.
- **Picture:** a split screen (film/shots_v4.py, film/board.py).
  - **Top:** an ink ledger "board" with one step per piece: the title, PUSH and PULL fan-out diagrams, Twitter's QPS page + bars, one copy, the Lady Gaga page + 31 million copies + the clock, 500 dots + a lattoo, the taraazu, the milan lanes, the interview answer + the Taylor Swift page, and COMMENT: FEED. The real pages are near-full-width crops, ringed.
  - **Bottom:** the mehfil, the camera on whoever sings.
  - **Seam:** karaoke captions with the keyword in a pill in the singer's colour.
- **Sung-lyric lessons:**
  - English loanwords sung inside Hindi get blurred: "feed" can come out as "bheed", "inbox" as "in baat". So the chorus uses "daak".
  - A short sung window (4 s) makes the model skip the vocals entirely: allow about 11 characters per sung second.
  - Facts that must be exact (a company name like "Twitter") stay in a spoken voice.

## v3 (2026-11-29): the gharanas' explanations are SUNG
The user asked: "the part explaining the two types of gharana should also be in singing mode, not just a readout".
- **Script (voScript.v3.json):** the two "how my gharana works" verses are sung by the qawwal leads. The facts, taunts, trade-off and usool stay spoken banter. 77.7 s.
  - After "Irshaad, Bhejo ustad!", Bhejo sings "Post aate hi bhej do, sabki daak mein rakh do, kholo toh sab taiyaar, pehle se taiyaar!"
  - Then: "Aur iski wajah bhi suniye, huzoor: …3 lakh reads… 6,000…" (spoken).
  - "Wah, kya baat hai! Ab Maango party ka kalaam suniye:", and Maango sings "Kuch mat bhejo, kuch mat bhejo, kholo tab maang lo, likhna sasta, likhna sasta, jab chaaho maango!"
- **Sung lyrics:** pure Hindi ("daak" for inbox), because a music model mangles English words.
- **How the singing was made:**
  - One long ElevenLabs Music song with lyric sections didn't work: the model sang Bhejo's verse 4 s late and garbled, skipped Maango's, and drifted vocals under the dialogue.
  - eleven_v3 TTS with a [singing] tag only read the lines: held-note share 2 % (pyin) vs 0 % for speech.
  - What worked: each verse as its own short ElevenLabs Music piece (3 s lead-in, the verse, a 3 s tail; verses.py), in the main song's key and tempo (F# minor, 99.4 BPM, measured).
  - Each verse is crossfaded into its reserved window with its singing nudged onto the main song's beat grid (song_bed_v3.py). The main song plays its instrumental stem plus only its own "Aaj ki mehfil mein, muqabla" chorus.
  - Captions and the lead's lip-flap come from Scribe word times of each sung verse.
- **STT (final mix):**
  - Opening chorus: "Aaj ki mehfil mein muqabla".
  - Bhejo: "Post aate hi bhej do, sabki daak mein rakh do … sab taiyaar, pehle se taiyaar" ("kholo toh" sings as "ghodon").
  - Maango: word-perfect.
  - Every spoken line right after these fixes:
    - the song ducks 0.78 under the voice, with 1-4 kHz carved;
    - the usool is cleared to 0.4 (it sits in the song's loudest section);
    - the unison partner is at 0.2, because two voices together smeared "gharana" into "khaana".
  - The brand reads as "Tech pe Trek / Tech Pay Track" across runs.

## v2 (2026-11-29): the banter + the song
The user asked for a better voiceover in qawwali banter, a smooth song, and conversational, complete dialogue. They said ElevenLabs could be used.

**Script.** Rewritten as nok-jhonk in full sentences (docs/voiceover.md).
- **Addresses:** the leads talk to each other and to the mehfil: "Sawaal ye hai, huzoor…", "Irshaad, Bhejo ustad!", "Shukriya!", "Wah, kya baat hai!", "Lekin ustad…", "Aur Maango sahab…", "Chaliye, sach maan lete hain…".
- **Facts:** the same checked facts (F1-F6), plus "Twitter ke engineers ne khud bataya" up front.
- **Timing:** natural conversational timing (no beat grid).
- **Length:** 72.4 s. Complete sentences cost about 12 s over v1.

**Voice fixes (Scribe).**
- Amogh: "feed" was heard as "peeth", so it is spelled फ़ीड in h2.
- Amogh: "Maango gharane" ran into "maa ko ghar aane", so it became "Maango party ki suniye".
- Liam: "ch-chaliye" had a 30 ms false start, cut with the new `lead` field (Scribe word times + a 10 ms energy trace).

**Song.** An original qawwali from ElevenLabs Music (music_v1). The composition plan is cut to the voice's own times (scripts/audio/song.py): hook, sung chorus, Party Bhejo, Party Maango, taunts, taraazu, milan, chorus, outro.
- **Takes:**
  - Take 1 sang "bheed ka muqabla" (crowd, not feed).
  - Take 2 garbled both choruses and leaked a voice under the dialogue.
  - Take 3 sang "Aaj ki mehfil mein, muqabla" cleanly, but looped it through the whole song.
- **The fix:** Demucs (htdemucs, two stems) split take 3. The instrumental stem plays everywhere, and the vocal plays only 5.98-9.86 s (scripts/audio/song_bed.py), in the designed gap after the hook. It has its own caption (word times from Scribe on the vocal stem).
- **Mix:**
  - the song ducks 0.7 under the voice, and its 1-4 kHz band is carved while anyone speaks;
  - a stop-time drops the song to 18 % before the superstar's post, with a clap riser and a hit on "31 million inbox";
  - the picture's SFX stay.
- **Measured:** -14.0 LUFS. Final-mix STT reads every line right, including "Tech pe Trek, complex tech, simple aur interesting". "Bhejo gharane wale" is still segmented as "ghar aane" in the mix (the clean take reads right).

**Retro rules (v2).**
1. A music model won't sing an English word inside a Hindi lyric ("feed" became "bheed" or "kul"). Sung lines are pure Hindi; English stays in the spoken voice.
2. A generated chorus tends to loop its hook through every section. Split stems and keep the vocal only where it belongs, rather than rerolling.
3. Words that split differently ("gharane" vs "ghar aane", "Maango gharane" vs "maa ko ghar aane") are risky. Prefer a clear boundary word ("party").
4. Dense song mids mask consonants ("reads" became "tweets", "feed" became "speed"). Carve 1-4 kHz under the voice, not only the volume.

# v1 (preview, 2026-11-28)

**The idea.** Feed design as a qawwali *muqabla*: two qawwal parties battle verse against counter-verse.
- **The parties:** Party Bhejo (push, fan-out on write; saffron, left) against Party Maango (pull, fan-out on read; emerald, right). The muqabla is the comparison.
- **The turn:** each party taunts the other's weak spot. The superstar's post buries Bhejo, and a user who follows 500 people leaves Maango's feed spinning.
- **The trade-off:** a brass taraazu. Each pan takes a feather (the cheap side) and an iron weight (the costly side), and the beam ends level: neither side is free.
- **The hybrid:** the "milan" (union) of the two parties. Push for ordinary users, pull for the superstar, merge when the feed opens.
- **Usool:** "Gharana nahi, trade-off chuno!" CTA: comment FEED.
- **Why this format:** the user pointed at a qawwali reel and asked for comparison and trade-offs. A muqabla is the one qawwali form built for exactly that. The reference reel itself can't be watched from here, so nothing is copied from it.

**Style.** The hand-inked cel engine of Berth 42 / money-order / film-prints, in a new world:
- **Set:** a night mehfil in a haveli courtyard. Cusped Mughal arches (computed multifoil curves), a jaali lattice, a full moon, swaying brass lanterns, marigold garlands, a lapis dari on a carved takht, and audience heads whose hands go up on "waah".
- **Cast:** new and seated cross-legged (a lap rig), all from one parametric qawwal builder:
  - Ustad Bhejo (safa, handlebar moustache) and Ustad Maango (topi, beard, gold spectacles), each with lip-flap from his own voice;
  - four chorus clappers, whose hands meet on every beat;
  - a fictional superstar (standing, shades, pompadour);
  - Munni as the follower.
- **New film grammar:**
  - whip pans as the jawab (reply) between parties;
  - real pages seen through a jharokha (the arch is also the mask);
  - a pigeonhole wall of inboxes, with slips flying along saffron (push) or emerald (pull) trails;
  - a balance scale for the trade-off;
  - the moon that becomes the logo.

**What is real** (docs/factcheck.md F1-F9).
- **The pages:** captured live on 2026-11-28 at 412x880 mobile, shown unedited and ringed in red:
  - High Scalability's write-up of Raffi Krikorian's "Timelines at Scale" (Twitter, 2012-13): "up to 5 minutes for a tweet to flow from Lady Gaga's fingers to her 31 million followers", "300K QPS are spent reading timelines and only 6000 requests per second are spent on writes", and "For people like Taylor Swift don't bother with fanout anymore, instead merge in her timeline at read time".
  - The System Design Primer's Twitter solution was captured (sdp_avoid) for the DM; it is not on screen.
- **How the reel says it:** Twitter's hybrid was a stated plan in 2013, and the voice says "plan". No claim is made about how Instagram or X builds feeds today.
- **What is invented:** the mehfil, the qawwals and the superstar. No real person is drawn.

**Voice.** Two voices, one per party:
- Liam (Bhejo) and Amogh M (Maango), both eleven_turbo_v2_5, hi, 1.2, seed 5. A line can name its own small take (`take` in voScript), so a fix never re-reads the clean lines.
- **Scribe fixes:**
  - "par" → "lekin" (heard as "But");
  - "write"/"read" → "likhna"/"padhna" (both voices said "ride"); PUSH, PULL, READ and WRITE stay as painted labels on the taraazu;
  - the brand → the channel's full sign-off "टेक पे ट्रेक: complex tech, simple, और interesting!".
- **The usool line** is sung in unison by both leads (Amogh at 0.55 under Liam), and the chorus is stacked from each lead's own refrain.

**Sound.** An original qawwali at 100 BPM:
- harmonium with two detuned reed banks, in Kafi; a drone per bar; each party has its own melodic register;
- a dholak keherwa (dha ge na ti / na ka dhi na);
- a clapping party on every beat;
- a synthesized crowd "waah" on each land;
- a stop-time before the superstar and a clap riser into the hit;
- the drone resolves under the logo.

Every new line snaps to the beat grid. SFX come from film.shots.events().

**Numbers (out/feed-muqabla_v1_preview_540x960_60fps.mp4, 60.86 s, 540x960, 60 fps).**
- reel_qa: 5/7. 0 silences, -14.2 LUFS, 0 flat frames. The fails are expected: preview size, and 60.86 s against "under 60 s".
- look.py: G0, G2 and G3 pass. It ends mid-motion, the final shot is 3.73 s = 6 %, 39 cuts, mean shot 1.52 s.
- Cut sync: 49 % (19 of 39; chance about 38 %).
- Strobe: 0. True peak: -3.4 dBTP after AAC.
- Mean motion: 1.9/255, below the human band.
- Final-mix STT: every line right. Soft spots that vary between runs: "Toh faisla" sometimes heard as "Do faisla", "par likhna" once as "aur likhna", and the brand as "Tech pet Trek" / "Tech pe track".
- G1 by eye: every grab is ringed and punched to 2.45-2.5x inside the jharokha. G4 by eye: one hero per frame.

**Still to improve.**
- 60.9 s, a hair over a minute.
- Motion below the human band (on twos, held sets).
- The brand word "Trek" is read by Scribe as "trak"/"track" on some runs. Worth a listen; a re-voice of the CTA costs only the last 6 s.

**Retro rules.**
1. When every line starts on a beat, the clap on that beat eats the line's first consonant ("likhna" → "dikhna"). Skip the clap within 70 ms of a line start, and duck the claps harder than the music.
2. A chorus made of delayed copies smears consonants. Fade each copy in over the first 150 ms of the line.
3. An SFX on a word's last phoneme swallows it ("milan" → "mila"). Put the hit 150 ms after the word, not on it.
4. Dropping a line out of a take changes the take's hash, so the whole take is re-read. Give the line its own small take from the start.
5. Both Liam and Amogh turn "write" into "ride" in a Hindi sentence. Say "likhna" and keep WRITE as an on-screen label.
