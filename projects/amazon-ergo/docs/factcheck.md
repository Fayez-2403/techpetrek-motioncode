# Fact check: Amazon Ergo (amazon-ergo)

Source: Amazon's launch article "Introducing Amazon Ergo" by Amazon Frontier Model Research (FMR), published
2026-12-01, https://www.aboutamazon.com/amazon-ergo (fetched 2026-12-01/02; text in assets/originals/page/page.txt and
the site's own markdown at /md/amazon-ergo; section captures in assets/screenshots/). The demos are the actual files from
the article's "Run the file Ergo wrote" carousel (decoded from the page, assets/originals/demos/), run unchanged.

| # | Claim | Kind | Supporting excerpt / location | Status | Approved wording |
|---|---|---|---|---|---|
| F1 | Ergo is Amazon's new open-weights model | official announcement | "releasing Ergo as a fully open-weights model" | verified | "Amazon ka naya open model Ergo" |
| F2 | one prompt of 31 words → a full chess game, no human input | official demo | chess card: "one prompt, 31 words · move generation matches the standard perft counts exactly · no human input"; "Ergo wrote the rules engine and the board…" | verified | "ek prompt, sirf 31 words, aur isne poora chess game bana diya" |
| F3 | 24 words → black hole light bending | official demo | "one prompt, 24 words · light paths match an independent integration · no human input" | verified | "24 words mein black hole ki bending light" |
| F4 | Fourier circles redraw your drawing | official demo | "a page where you draw a shape in one stroke and a chain of rotating circles redraws it as a Fourier series" (one prompt, 42 words) | verified | "Fourier circles jo tumhari drawing redraw karte hain" |
| F5 | 1.1 trillion parameters, 55 billion active per token | official spec | "1.1 trillion parameters in total but uses only 55 billion of them for each token"; panel 1.1T / 55B | verified | as spoken |
| F6 | 400+ output tokens per second on Bedrock | official spec | "over 400 output tokens per second on Amazon Bedrock, where it is served on AWS Trainium3" | verified | "Bedrock pe 400 se zyada tokens per second" |
| F7 | $1 per million input tokens ($3 output, $0.03 cached input) | official price | "It costs $1 per million input tokens and $3 per million output tokens"; banner $0.03 cached input | verified | "ek dollar per million input tokens" |
| F8 | weights are free, commercial use allowed | official licence | "The license is free of charge. You can run, fine-tune, modify, and redistribute Ergo, and build it into commercial products, as long as you follow the acceptable use policy." | verified | "weights free, commercial use ke saath" (caption + DM add: acceptable use policy) |
| F9 | #1 among U.S. open-weights models on all seven coding benchmarks Amazon reports | company benchmark (Amazon's own runs + some public leaderboards) | "It ranks first among U.S. open-weights models on all seven coding benchmarks we report"; stats panel "DeepSWE 74.2% #1 U.S. open-weights". Overall Ergo is #2 on DeepSWE (Kimi K3.1 Pro 77.9) | verified, attributed | "saaton coding benchmarks pe US ke open-weights models mein number one" ("DeepSWE" was heard as "DeepSeek-V3" by STT, so the name is not spoken) |
| F10 | four ways to use it: Bedrock API, Hugging Face weights on your own servers, Claude Code / Kiro, SageMaker fine-tune | official | banner: "Use on Amazon Bedrock"; "Download from Hugging Face. Run Ergo on your own hardware with SGLang or vLLM"; "In your coding tools. Works with Claude Code, Codex, OpenCode, and Kiro."; "On Amazon SageMaker AI. Fine-tune and host Ergo on AWS." | verified | as spoken |
| F11 | context 1M tokens, max output 128K | official spec | architecture panel (capture): "1M Context window, tokens", "128K Maximum output, tokens" (the page's plain text puts the labels in a different order; the rendered panel is authoritative) | verified | screen/DM only |
| F12 | Turbo mode 2,200 tokens/s | official, limited preview | "Turbo mode is available in limited preview, and its pricing will be announced later." | verified | DM only, with "limited preview" |
| F13 | zero data retention on Bedrock | official | "Amazon does not store your prompts or outputs, and never uses them to train models." | verified | DM only |

## Links (official, from the article)
- Product page: https://aws.amazon.com/ergo
- Bedrock model card: https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html
- Hugging Face weights: https://huggingface.co/Amazon-FMR/Ergo (licence: /blob/main/LICENSE.md)
- Kiro: https://kiro.dev/

## Disclaimers on screen
- "Benchmarks: Amazon's own runs" on the DeepSWE panel; source line "aboutamazon.com, 1 Dec 2026".
- Demos are labelled "the file Ergo wrote" (the page's own words); our recording drove the real files (chess moves, a slider, a drawn star).

## Not used (and why)
- The ratekeeper demo: its own summary says "51 tests pass", the article says "48 of 48 hidden tests": different test sets; not shown.
- "More than twice as fast as comparable models": no named comparison set, so not spoken.
- Benchmark wins over closed models (e.g. DeepSWE 74.2 vs Opus 5.5 71.3): Amazon's own runs; kept off the VO to avoid overclaiming.

## Carousel English lines (vo_car_en.json) → rows
- p1 "One prompt, thirty-one words, … a full chess game. No human input." → F2. p2 "1.1 trillion … 55 billion active" → F5;
  "Over four hundred tokens a second" → F6; "Free weights" → F8; "number one among U.S. open-weights models for coding" → F9.
- p3 the four ways → F10. p4 brand + CTA (ours).
