# Shot list: LLM Rate Limiting (llm-rate-limit)

- **Frames:** frame = round(seconds × 60); times from web/public/timeline.json (fitted to Liam's words by scripts/audio/fit_timeline.py).
- **Hard cuts** (window.EVENTS.cuts): 34.695, 40.914, 49.059, 68.877. Every other change is a camera move over one continuous desk.
- **Sound:** 104 BPM original score; 429 stamp hit at 2.825 s, the drop at 9.533 s (after a 150 ms stop), the clamp at 46.016 s; a flick after a 70 ms micro-stop on every cut.

| Scene | Start f | End f | Entry state → exit state | Reason | Camera | Proof (sheet) |
|---|---|---|---|---|---|---|
| hook | 7 | 312 | a request card drops into a wooden 'context window' frame, 'fits ✓', then a red 429 stamp | the pain in one image | push-in on the frame | S1 request box (illustrative), RFC 6585 429 |
| turn | 312 | 522 | a gate arm drops: 'rate limit' ≠ 'context window' | two different things | pull back to the gate | S2 Q2 |
| source | 522 | 715 | stop 150 ms → drop on 'diagram': sheet 1's boxes rise as blocks wearing their own drawing | the real diagram is the world | crane over sheet 1 | S1 (all boxes cropped from it) |
| identity | 715 | 1128 | card flies through API gateway → identity; org/project/principal tags dock; the red 'never trust' note peels up | identity is server-derived | dock cams | S1 R2/R3 + red note |
| estimate | 1128 | 1561 | the card's estimate rows fill: 2,000 + 1,000 = 3,000 reserve ✓ | reserve before inference | card close-ups | S2 Q3 |
| limits | 1561 | 2061 | Q1's three panels rise like a pop-up book; tally marks; 10-token and 10k cards both make one mark | RPM ≠ TPM ≠ concurrency | panel to panel | S2 Q1 crops |
| bucket | 2061 | 2457 | hard cut on 'token' to a glass bucket: 7,000 → 4,000, refill drops | the bucket math | hard cut, then push | S2 Q5 + formula plaque |
| race | 2457 | 2946 | hard cut to sheet 2's Q7: two gateways read 3,000, both admit, 6,000 over-admit, then a green atomic clamp | why atomic | hard cut, pan to the store | S2 Q7 crops |
| decision | 2946 | 3256 | hard cut back to sheet 1: 7 scope ticks, admit; a ghost queues, the next gets 429 · Retry-After: 20 | admit / queue / reject | hard cut, glide to the scheduler | S1 R5/R6, REJECT box |
| slot | 3256 | 3519 | rack 19/20 → 20/20, our slot lights; stream dots run to the response | a slot held to the end | rack close-up, then the stream | S2 Q6, S1 concurrency |
| reconcile | 3519 | 3835 | reserved 3,000 vs actual 2,600; 400 coins fly back to the quota | close the books | panel close-up | S2 Q4 |
| thesis | 3835 | 4137 | god's-eye: a route draws across sheet 1, stamps ① estimate ② reserve ③ admit ④ reconcile | the takeaway: a pipeline | god's-eye pull | S1 bottom panel |
| cta | 4137 | 4492 | hard cut onto the CTA board: 3 diagram thumbnails, COMMENT 'LIMIT', 4 button presses | what to do now | hard cut, slow push | logo + sheet thumbnails |
