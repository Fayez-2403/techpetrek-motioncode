# Factcheck: LLM Rate Limiting (llm-rate-limit)

Checked 2026-12-07, before any voice work.

**Source:** X post 2129593479244460303 by Akshay Shinde (@ConsciousRide), "LLM Rate Limiting - System Design
Architecture", 6 Dec 2026 15:07 UTC. It has 3 images (4096x2560), saved in `projects/_dl_llm-rate-limit/` with the
post JSON (fetched via api.fxtwitter.com):
- **S1** HY3UWIhaIAAURDW.jpg: "LLM Rate Limiting — System Architecture" (1/3, R1-R9).
- **S2** HY3UWIkaUAA6hcr.jpg: "LLM Token & Quota Management" (2/3, Q1-Q9).
- **S3** HY3UWI2a4AAk16H.jpg: "LLM Request Scheduling & Failure Handling" (3/3, S1-S9).

Each sheet says it is illustrative:
- S1: "generic reference architecture · illustrative · not any specific provider's internals".
- S2: "all numbers are illustrative · accounting rules vary by platform and provider".
- S3: "illustrative reference design · algorithms and status codes are examples, not a fixed contract".

So every number below is **the sheet's illustrative number**. On screen the credit line says so.

| # | Claim (VO or screen) | Source | Status |
|---|---|---|---|
| F1 | A request can fit its context window and still be rate-limited (exceed RPM or TPM) | S2 Q2: "context window ≠ rate limit: a request can fit its context window and still exceed RPM or TPM" | ✅ |
| F2 | 429 = rate or quota limit; Retry-After where supported (example "Retry-After: 20") | S1 REJECT box "429 rate / quota exceeded … Retry-After where supported"; S3 S8 "429 rate or quota limit", "Retry-After: 20" | ✅ illustrative |
| F3 | The path: client → API gateway (TLS, request ID, basic validation) → identity resolution (API key → org · project · principal) → LLM gateway (normalize, estimate input tokens) → rate-limit policy engine → quota evaluation + admission control → model router → backends → response processing | S1 R1-R9 | ✅ |
| F4 | Never trust identity or quota fields sent by the client; identity is server-derived (org_id, project_id, principal, model, endpoint, request_id) | S1, the illustrative request box | ✅ |
| F5 | The request card: POST /v1/chat/completions {"model": "model-a", "messages": […], "max_tokens": 1000, "stream": true} | S1 "illustrative request — API schemas vary" | ✅ verbatim, labelled illustrative |
| F6 | Three independent limits: RPM (100 requests/min), TPM (100,000 tokens/min), concurrency (20 active generations) | S2 Q1 | ✅ illustrative numbers |
| F7 | RPM counts requests: a 10-token call and a 10k-token call both count as 1 | S2 Q1 "a 10-token call and a 10k-token call both count as 1" | ✅ |
| F8 | Before inference: estimated input 2,000 + max output budget 1,000 = reservation 3,000 (one strategy among several) | S2 Q3 example | ✅ "one strategy" kept in the credit line |
| F9 | Token bucket: capacity 10,000, refill 2,000/s, 7,000 available, reserve 3,000 → 4,000 left; balance = min(capacity, balance + elapsed × refill_rate) | S2 Q5 | ✅ the bucket's numbers follow the formula on screen |
| F10 | A token bucket controls a configured rate + burst; it does not enforce an exact rolling-window quota | S2 Q5 | ✅ VO says "aksar" (often) for the bucket keeping the count |
| F11 | Race without atomicity: A and B both read remaining = 3,000 → both admit 3,000 → 6,000 used (over-admit); fix: atomic check + reserve (Redis atomic script, atomic counters, DB transaction, dedicated quota service) | S2 Q7; S1 "atomic check + reserve" | ✅ |
| F12 | All mandatory scopes must pass (global · org · project · key · user · model · endpoint) | S1 R5 | ✅ |
| F13 | Outcomes: admit → model router; queue only if the API lets callers wait (bounded queue, wait timeout, overflow → reject); reject 429 / 503 | S1 R6, QUEUE note, Request Scheduler, REJECT | ✅ |
| F14 | Concurrency semaphore: 19/20 busy, new request +1 slot → 20/20, next one → reject or queue; slot held until the generation ends; don't release when the HTTP response starts | S2 Q6; S1 Concurrency Manager "slot held until the generation ends" | ✅ |
| F15 | After inference: actual input 2,000 + output 600 = 2,600 recorded; release 400 unused (reserved 3,000) | S2 Q4 | ✅ |
| F16 | Retries: bounded, backoff + jitter, respect Retry-After when present, never retry validation errors (400), cap retries; #1 #2 #3 then stop (retry budget spent) | S3 S5 | ✅ |
| F17 | Four moments per request: admission decision (estimate/reservation), model execution, actual usage, final accounting | S1 bottom panel | ✅ the thesis "estimate, reserve, admit, reconcile" names the same stages |
| F18 | Provider 429: passing our limits ≠ passing the provider's; route to an eligible backend or return an error | S1 "separate failure path"; S3 S4 | ✅ shown only as the drawn note, not spoken |

## Not claimed
- No provider (OpenAI, Anthropic, Google …) is named or said to work this way.
- No real production numbers: every number is the sheet's own example.
- Akshay Shinde's role or employer is not stated (not in the post).

## Depiction and rights
- The 3 sheets are quoted for commentary, credited on screen ("diagram: Akshay Shinde (@ConsciousRide) · illustrative")
  and in the caption. Sheet 1 is the floor of the world, and its boxes' own crops are the block tops.
- The request card, the meters, the bucket, the rack and the CTA are re-drawn in code from the sheets' text.
- No AI-generated image. Voice: Liam (ElevenLabs).
