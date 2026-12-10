# Style guide: LLM Rate Limiting (llm-rate-limit)

ONE world: Akshay Shinde's three hand-drawn sheets laid on a wooden desk. Sheet 1 is the floor of the film. Its boxes
rise as paper blocks wearing their own drawing, and one request card travels the path. Built in Three.js
(web/src/main.js) with the same ink and bloom post as ai-factory-line, in a different world.

## Reference analysis (the 3 sheets)
| Field | Notes |
|---|---|
| Palette | ivory paper, grey box fills (#f2f2f2), black ink, red notes, blue arrows, orange highlights |
| Typography | marker handwriting; numbered "Rn / Qn / Sn" bubbles |
| Composition | left-to-right request path on sheet 1; panels in a grid on sheets 2 and 3 |
| Pacing | one box per spoken clause, 2-5 s |
| Motion (ours) | blocks pop up in path order, the card flies in arcs between docks, panels fold up like a pop-up book |
| Texture | real sheet scans (4096x2560), 2× Lanczos crops, ink edge pass |

**DO NOT COPY:** we never re-letter his sheets or claim they describe any provider. Every number is his illustrative
example, and the credit line says so.

## Palette
| Role | Hex | Use |
|---|---|---|
| Ink | #2b2a28 | outlines, text |
| Paper | #fbfaf6 | the card, panels |
| Blue (accent: "the request / its identity") | #2f5d9e | identity chips, the route, the active caption word |
| Orange | #cf8a2e | reserve, the estimate total |
| Green | #2f7d3a | ADMIT, the atomic clamp, ticks |
| Red | #c23b32 | 429, the over-admit |
| Terracotta | #d97757 | the COMMENT "LIMIT" pill |
| Wood | #b98b5c | the desk, the context-window frame |

## Type
- **Archivo** (900): the CTA and the stamps.
- **JetBrains Mono** (700-900): the request JSON and the numbers.
- **Kalam** (700): hand labels in the sheets' voice.
- **Captions:** Roman Hinglish, word by word, with the active word on blue.

## Camera, cuts, sound
- **Camera:** keys are functions of t, sorted at load, with an out-of-order console check. dockCam / cardF / look / fixed / GOD helpers.
- **Hard cuts** (hold key, then the new view at c + 0.001): on "token", at race −0.04, decision −0.04 and cta −0.08.
- **Score:** 104 BPM, original. Hook ticks; turn drone; Am–F–C–G walk; Am–Am–F–E race; C pad thesis; claps CTA.
- **Hits:** the 429 stamp, the drop on "diagram" after a 150 ms stop, and the atomic clamp.
