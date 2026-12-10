# Voiceover: Mera AI, ek chalk: 15 repos (v3, Liam)

- **Voice:** Liam (TX3LPaxmHKxFdv7VOQHJ), eleven_turbo_v2_5, language hi.
  - speed 1.2, stability 0.32, similarity 0.78, seed 5.
  - One take per line, cached in audio/takes/.
- **Source:** scripts/audio/vo_lines.json.
  - `text` is the TTS text: Devanagari, with English words in English, and repo names spelled for the ear.
  - `roman` is the caption.
- **Placement:** audio/vo/placement.json. Line starts in seconds: hook 0.26, r01 5.12, r02 8.28, r03 11.22, r04 14.12,
  r05 17.04, r06 22.61, r07 26.54, r08 28.90, r09 31.74, r10 35.03, r11 38.03, r12 40.56, r13 43.01, r14 46.27, r15 49.44,
  wrap 52.36, cta 55.31.
- **Timing:** the timeline (web/public/timeline.json) is fitted from the measured speech of each line (fit_timeline.py).
  Picture and sound both read it.
- **Earlier versions:** vo_lines_v1.json and vo_lines_v2.json. v2 said "cutaway" in r07, which the README doesn't support.

| id | Caption (Roman) | Spoken (TTS text) | Visual proof |
|---|---|---|---|
| hook | Mera AI ab mere bina kaam karta hai… aur wajah hain ye 15 GitHub repos. | मेरा AI अब मेरे बिना काम करता है… और वजह हैं ये पंद्रह गिटहब repos। | chalk stands up by the chai, chalks "15" |
| r01 | Pehle plan: tldraw ke canvas pe shapes khud snap hote hain. | पहले plan: टी-एल-ड्रॉ के canvas पे shapes खुद snap होते हैं। | the 5 boxes snap into a flow |
| r02 | hairline ke isometric line figures pointer ki taraf mudte hain. | हेयरलाइन के isometric line figures pointer की तरफ़ मुड़ते हैं। | the figures turn to the chalk |
| r03 | p5.js: thode se code mein poori rangoli. | पी-फाइव-जे-एस: थोड़े से code में पूरी रंगोली। | 3 code lines → rangoli |
| r04 | Manim, 3Blue1Brown wala math animation engine. | मैन-इम, थ्री-ब्लू-वन-ब्राउन वाला math animation engine। | the ring unrolls π |
| r05 | sculta: AI agents ke liye 3D modeling, box, bevel, shell, cut. | स्कुल्टा: AI agents के लिए थ्री-डी modeling, box, bevel, shell, cut। | gullak: box → bevel → shell → cut |
| r06 | CADCraft: Rust mein bana poora CAD, dimensions se hatch tak. | कैड-क्राफ्ट: Rust में बना पूरा CAD, dimensions से hatch तक। | floor plan, dims, hatch |
| r07 | anatomy asli machines ko parts mein khol deta hai. | anatomy असली machines को parts में खोल देता है। | the cooker comes apart into labelled parts |
| r08 | logo-design-skill tumhare AI ko logo designer bana deti hai. | logo design skill तुम्हारे AI को logo designer बना देती है। | mind map → Chai Adda logo |
| r09 | awesome-design-md: ek file, aur poora UI ek jaisa. | awesome design MD: एक file, और पूरा UI एक जैसा। | DESIGN.md → three matching signs |
| r10 | oil-ui ek screen ki teen directions dikhata hai. | Oil UI एक screen की तीन directions दिखाता है। | A / B / C screens |
| r11 | bang-motion se text mein asli punch, DHAMAKA! | Bang motion से text में असली punch, धमाका! | 3D DHAMAKA slam |
| r12 | matter-js: web ke liye 2D physics engine. | मैटर-जे-एस: web के लिए टू-डी physics engine। | carrom break (real matter-js sim) |
| r13 | FilmCraft: Rust mein bana poora video editor. | फ़िल्म-क्राफ्ट: Rust में बना पूरा video editor। | tracks, clips, razor |
| r14 | HyperFrames: HTML likho, MP4 video pao. | हाइपर-फ्रेम्स: एच-टी-एम-एल लिखो, एम-पी-फ़ोर video पाओ। | HTML card → frames → MP4 tile |
| r15 | Aakhir mein Remotion: React code se videos. | आख़िर में रिमोशन: React code से videos। | `<Ball/>` → flipbook |
| wrap | Draw, build, animate, cut, post, sab AI ne kiya. | Draw, build, animate, cut, post, सब AI ने किया। | overview of all 15, chalk lands by the chai |
| cta | Links chahiye? Comment karo CHALK, aur follow karo Tech pe Trek. | Links चाहिए? Comment करो chalk, और follow करो Tech पे Trek। | chalkboard list |

## STT checks
- Scribe (scribe_v1, hi) on each line and on the final mix:
  - every line reads back correctly;
  - "CHALK" is heard as चौक, a near-homophone, so the keyword is also written large on the end card;
  - the brand reads "TechPeTrack" in the mix.
- faster-whisper medium hears the brand as "Tech पे Trek" on the CTA clip.
- The bare take is clean.
