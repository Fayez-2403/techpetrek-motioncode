# Voiceover: Sirf resume? 7 sites, zero AI slop

- **Source:** `src/config/voScript.json` (`cap` = Roman caption on screen, `tts` = what Liam reads).
- **Voice:** ElevenLabs Liam (TX3LPaxmHKxFdv7VOQHJ), eleven_turbo_v2_5, hi, speed 1.2, stability 0.34, similarity 0.78,
  style 0.3, seed 5. One take for all 9 lines: `audio/takes/reel_s5_a89d6e9421.mp3`. It is cut into lines by character
  times (`scripts/audio/vo.py reel --seed 5`).
- **The hook** is the user's own line (7 Dec 2026), kept word for word except "lekr" → "leke".
- **Respellings** (after the first Scribe pass misheard them):
  - Aceternity → ऐस-इटर्निटी
  - Meng To → मेंग टो
  - repo → रिपो
  - 150 → "one fifty"
  - 274 → "two seventy four"
- **Subtitles** come from the take's real timings (SCENE_TIMINGS.json → post/captions.srt), never guessed.

## Timecoded script (reel seconds, from SCENE_TIMINGS.json)
| Line | Scene | Start → end | Caption (Roman) | Picture proof |
|---|---|---|---|---|
| h01 | hook | 0.05 → 8.88 | Sirf resume leke ghum rahe ho? Banao khud ka portfolio, blog aur website, aur flex karo apne projects, in GitHub tools ke saath. Woh bhi zero AI slop! | fictional fresher resume, marker loop on its "projects"; rips on "Banao" to the 7 demos; real page grabs of MengTo/Skills, Magic UI and Aceternity on "GitHub tools"; 3 AI-slop pages slam down and are struck through on "slop" |
| s01 | folio | 9.35 → 15.13 | Portfolio ke liye Aceternity UI ke free components: scroll karo, aur project ki screen seedhi ho jaati hai. | slop portfolio rips on "Aceternity"; name fills; scroll; the Monsoon tablet straightens (container-scroll-animation) |
| s02 | relay | 15.60 → 23.15 | Startup ke liye Magic UI, 150 se zyada open-source components: terminal khud type karta hai, aur beams ek-ek tool tak jaati hain. | slop SaaS rips on "Magic"; the Magic UI terminal types; animated beams fire tool by tool |
| s03 | ink | 23.60 → 29.70 | Blogs ke liye Meng To ki Skills repo, 274 skills: ink drawing scroll pe khud banti hai. | slop blog rips on "Meng"; the ghat drawing inks itself; the boats paint in on scroll |
| s04 | haveli | 30.10 → 36.23 | Hotel ke liye usi repo ka neoclassical skill: badi heading, kitaab jaise fonts, aur ledger jaisi booking. | slop hotel rips on "usi"; "Nine rooms," heading; ledger booking sum rolls on "ledger" |
| s05 | barish | 36.60 → 43.46 | Product page? Ye keyboard photo nahi, poora 3D mein bana hai, aur baarish ki boondein keys pe tikti hain, phir gir jaati hain. | slop product rips on "Ye"; Three.js keyboard; beads hold on the caps, then drip off on "gir" |
| s06 | ride | 43.85 → 49.15 | Travel ke liye endless ride: road kabhi khatam nahi hoti, aur scroll karo toh lens fisheye ban jaata hai. | slop travel rips on "endless"; endless road; the scroll widens the fisheye on "fisheye" |
| s07 | chai | 49.60 → 53.91 | Aur café ke liye particles: cursor ghumao, aur chai bhaap ban ke udd jaati hai. | slop café rips on "particles"; the cursor sweeps the glass on "ghumao"; the chai lifts into steam on "bhaap" |
| c01 | cta | 54.35 → 61.13 | Saare tools ke links chahiye? Comment karo SITES, main DM mein bhej dunga. Aur follow karo Tech pe Trek. | wall of the 7 demos with tool labels; SITES typed and sent; the DM with the 3 public links; avatar and Follow → Following |

## STT check (ElevenLabs Scribe v1 on each cut line, 7 Dec 2026)
Every line was read back as written. Small differences, none of them a fault:
- punctuation;
- लेके/लेकर, पे/पर;
- digits for spoken numbers;
- "fish eye".

| Line | Heard | Note |
|---|---|---|
| s01 | "S Eternity UI" | Aceternity said as "ace-eternity". It's the closest spelling Scribe has; the word is clear and the caption says "Aceternity". |
| s03 | "Mengto ki skills repo 274 skills" | right |
| c01 | "follow करो tech पे, Trek" | the brand is right; the short pause before "Trek" is the delivery |
