# Voiceover: LLM Rate Limiting (llm-rate-limit)

- **Voice:** Liam (TX3LPaxmHKxFdv7VOQHJ), eleven_turbo_v2_5, language hi, one take per line (scripts/audio/vo_liam.py).
- **Text:** Devanagari Hindi plus English words for the voice, numbers spelled out; Roman Hinglish for the captions (scripts/audio/vo_lines.json).
- **Subtitles:** post/captions.srt, made from the real word timings (web/public/captions.json).

| Line | In → out (s) | Roman (on screen) | TTS text |
|---|---|---|---|
| hook | 0.12 → 4.95 | Prompt context window mein fit tha, phir bhi API ne 429 de diya. Kyun? | Prompt context window में fit था, फिर भी API ने four twenty-nine दे दिया। क्यों? |
| turn | 5.20 → 8.50 | Kyunki context window aur rate limit do alag cheezein hain. | क्योंकि context window और rate limit दो अलग चीज़ें हैं। |
| source | 8.70 → 11.72 | Akshay Shinde ke diagram pe, ek request ke saath chalo. | अक्षय शिंदे के diagram पे, एक request के साथ चलो। |
| identity | 11.92 → 18.60 | Gateway pehle API key se pehchaanta hai: organization, project, principal, client ke bheje pe bharosa nahi. | Gateway पहले API key से पहचानता है: organization, project, principal, client के भेजे पे भरोसा नहीं। |
| estimate | 18.80 → 25.82 | Phir LLM gateway tokens estimate karta hai: input 2,000, max output 1,000, toh 3,000 reserve. | फिर LLM gateway tokens estimate करता है: input दो हज़ार, max output एक हज़ार, तो तीन हज़ार reserve। |
| limits | 26.02 → 34.14 | Limits teen hain: RPM, TPM aur concurrency. 10 token ki call ho ya 10,000 ki, RPM mein dono ek. | Limits तीन हैं: RPM, TPM और concurrency। दस token की call हो या दस हज़ार की, RPM में दोनों एक। |
| bucket | 34.34 → 40.70 | Maan lo token bucket hai: 7,000 mein se 3,000 reserve, 4,000 bache, aur har second 2,000 bharte hain. | मान लो token bucket है: सात हज़ार में से तीन हज़ार reserve, चार हज़ार बचे, और हर second दो हज़ार भरते हैं। |
| race | 40.95 → 48.85 | Do gateways ne ek saath 3,000 dekha, dono admit, 6,000 kharch. Isliye check aur reserve, ek atomic step. | दो gateways ने एक साथ तीन हज़ार देखा, दोनों admit, छह हज़ार खर्च। इसलिए check और reserve, एक atomic step। |
| decision | 49.10 → 54.07 | Saare scopes pass toh admit, warna queue, ya 429, Retry-After ke saath. | सारे scopes pass तो admit, वरना queue, या four twenty-nine, Retry-After के साथ। |
| slot | 54.27 → 58.40 | Admit hote hi 20 mein se beesvaan concurrency slot iska, stream khatam hone tak. | Admit होते ही बीस में से बीसवाँ concurrency slot इसका, stream ख़त्म होने तक। |
| reconcile | 58.65 → 63.62 | Jawaab mein input 2,000, output 600, toh bache 400 wapas quota mein. | जवाब में input दो हज़ार, output छह सौ, तो बचे चार सौ वापस quota में। |
| thesis | 63.92 → 68.66 | Rate limit counter nahi, poori pipeline hai: estimate, reserve, admit, reconcile. | Rate limit counter नहीं, पूरी pipeline है: estimate, reserve, admit, reconcile। |
| cta | 68.96 → 74.11 | Diagrams ka link chahiye? Comment karo LIMIT, aur follow karo Tech pe Trek. | Diagrams का link चाहिए? Comment करो LIMIT, और follow करो Tech पे Trek। |
