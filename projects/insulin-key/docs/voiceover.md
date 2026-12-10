# Voiceover: Insulin: Sugar Ki Chaabi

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

## The take (Liam: stability 0.4, similarity 0.75, speed 1.2, seed 5; 1,307 characters; every line STT-checked clean and from the final mix, faster-whisper medium hi)
| Line | Time (s) | Caption (Roman) | What the picture shows |
|---|---|---|---|
| hook | 0.10-7.25 | India mein 10 crore se zyada log diabetes ke saath jee rahe hain, aur sabki kahaani ek chhoti si chaabi se shuru hoti hai: insulin. | the real ICMR-INDIAB table, 101 lit on 'das'; the press stamping a key; the whole machine |
| meal | 7.55-13.03 | Khaana khaate hi glucose blood mein aata hai, aur pancreas ke beta cells use sense karke insulin chhodte hain. | the meal pours into the hopper; the lever senses; the press stamps on 'insulin chhodte hain' |
| key | 13.28-18.86 | Insulin chaabi ki tarah muscle aur fat cells ke darwaze kholta hai, taaki glucose andar jaake energy bane. | the first key docks in the muscle lock and turns; the gate opens; marbles go in |
| liver | 19.11-24.86 | Liver mein insulin extra glucose ko glycogen bana ke store karwata hai, aur blood sugar wapas normal pe aa jaati hai. | the liver drawers fill (glycogen); the dial back to 90 on 'normal' |
| t1 | 25.21-31.62 | Type 1 diabetes mein immune system beta cells ko khatam kar deta hai: chaabi banti hi nahi, isliye insulin bahar se lena padta hai. | immune cells hit the press, cracks; no keys; the dial climbs to 180; the insulin pen on 'bahar se' |
| t2 | 31.97-41.82 | Type 2, jo 10 mein se 9 cases hain: chaabi banti hai, par taale jaam ho jaate hain, yaani insulin resistance, aur pancreas zyada mehnat karke thakne lagta hai. | rusted locks, keys turn a third; the press steams on 'mehnat', slows on 'thakne'; the dial stays 135 |
| fasting | 42.17-49.69 | Test teen hain. Pehla, 8 ghante bina kuch khaaye fasting sugar: 100 se kam normal, aur 126 ya upar diabetes. | ADA Table 2.1 (three rows lit); the clock to 8 h; the dial with fasting zones 100/126: 94 -> 131 |
| ogtt | 49.94-57.23 | Doosra, 75 gram glucose peeke 2 ghante baad: 140 se kam normal, 200 ya upar diabetes. | the 75 g drink drains; the two-hour sand; the dial with OGTT zones 140/200: 124 -> 214 |
| a1c | 57.48-66.49 | Teesra, HbA1c, jo pichhle 2-3 mahine ka average dikhata hai, kyunki sugar red blood cells pe chipak jaati hai: 6.5 percent ya upar diabetes. | the red cell; MedlinePlus 'past two to three months' lit; glucose sticks to the cell; the % dial passes 6.5 |
| pre | 66.79-71.95 | Inke beech ka zone prediabetes kehlaata hai, aur confirm karne ke liye doctor usually test dobara karwate hain. | the amber zone pulses at 112; ADA's 'two abnormal results' lit |
| harm | 72.25-76.66 | Saalon tak high sugar aankhon, kidney, nerves aur dil ki blood vessels ko nuksaan pahunchati hai. | eye, kidney, nerve, heart darken in turn; WHO's line lit |
| cta | 76.96-81.42 | Ye machine kisi apne ko bhejo, aur teeno tests ke numbers chahiye, to comment karo SUGAR. | the whole machine, COMMENT "SUGAR" pill, sources + not-medical-advice line |

Pronunciation in the TTS text: बीटा, ग्लाइकोजन, एच-बी-ए-वन-सी, साढ़े छह, एक सौ छब्बीस, पचहत्तर ग्राम; 'Type one/two' spelled for the voice.
