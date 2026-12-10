# Reference study: lj.techie "S3 vs CDN, Sangeet face-off" (Instagram DgUDpZ_oXIW, posted 2026-11-29)

Downloaded with yt-dlp for study only (assets/inbox/ref_DgUDpZ_oXIW, git-ignored). Not reused: no frames, audio, characters, lyrics or layout identity go into our reel.

**What it is.**
- A 120 s, 1080x1920, 30 fps system-design explainer told as a sung Bollywood "sangeet face-off".
- Its own caption: "An original concept, written and directed by Lalit Jethani. AI-assisted music and animation."

**Structure (from Scribe on its audio, 260 sung words, ~2.2 words/s).**
1. **Sung intro, the interview frame:** "Oye suno ji, interviewer ne poocha: Dropbox jaisa global system banana hai… S3 storage ya CDN?"
2. **Chorus (a duet hook, repeated 3x):** each side boasts one line about itself.
3. **Verse A:** S3's jab (signed URL, bypass the server, cheap for cold files).
4. **Verse B:** CDN's counter (edge servers, hot files, signed URL security).
5. **Chorus.**
6. **Verse A2 / B2:** S3 hits CDN's weak spot (stale cache, invalidation, the CDN bill); CDN answers (Cache-Control TTL, popular files, S3 as origin).
7. **Chorus.**

**Picture.**
- **Split screen:**
  - **Top (about 45 %):** a white system-design panel. Clean diagrams build per verse, each with a title ("S3 = the godown (origin)", "CDN = shops near every user", "Edge cache: MISS once, then HIT", "Real answer: CDN in front of S3", "S3's jab: the stale cache", "CDN's answer: TTL + versioned names", "Dropbox downloads: end to end").
  - **Bottom:** the performance (two dance groups with contrasting looks and voices, male vs female).
- **Captions:** karaoke lyric captions sit across the seam, with one keyword per line in a colored pill.
- **Cover card:** "SANGEET FACE-OFF · SYSTEM DESIGN", the two names in boxes, and "INTERVIEW QUESTION".

**Why it works (what we learn).**
1. **The song is the whole script:** the teaching is in the verses and the chorus is an earworm, so people rewatch for the hook.
2. **Two contrasting voices make the comparison audible:** you can tell which side is talking with your eyes closed.
3. **The diagram teaches while the performance entertains:** nobody has to choose between the two.
4. **An interview framing up front, and the interview answer in the caption.**
5. **Every trade-off is a jab and a comeback,** so a weakness is always followed by its fix.

**Do not copy:** their characters, sangeet dance styling, the S3/CDN lyrics or chorus lines, their panel layout identity or titles, and the "Sangeet face-off" name. Our reel stays a qawwali muqabla in our own ink-cel world, with our own lyrics, about feed fan-out.
