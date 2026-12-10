# Style guide: Anatomy of an AI Software Factory: one ticket down the line

ONE world: the repo's own README banner turned into a 3D hall. The banner is warm ink and watercolour, with wooden
roller lines, folder-tab station plates, a robot-arm builder, a magnifier evaluator, a rubber-stamp approver and a
needs-human crate. Built in Three.js (web/src/main.js); tokens live in web/src/util.js and the top of main.js.

## Reference analysis (README banner + article cover)
| Field | Notes |
|---|---|
| Palette | warm paper, ink outlines, pastel station colours, terracotta for the working agent |
| Typography | hand lettering on the plates, mono for code and records |
| Composition | a long line read left to right; one station at a time |
| Pacing | one station per spoken line, about 4-7 s each |
| Motion | conveyor glide, press snap, stamp hit, door slide; the camera rides |
| Texture | paper grain, ink edge pass (depth + normal), soft bloom |

**DO NOT COPY:** the banner as a flat image across the film. The world is rebuilt in 3D; the banner itself is shown once,
credited, on the board.

## Palette
| Role | Hex | Use |
|---|---|---|
| Ink | #2b2a28 | outlines, text |
| Paper | #f6f0e4 / ivory #f4ead7 | sheets, plates, walls |
| Terracotta (accent: "an agent is working") | #d97757 | the hero ticket's tag, the active station |
| Amber | #f2b33d | lamps, the clock |
| Pass green | #3fa66b | PASS chips, merged |
| Red | #d64545 | the andon, 539 > 400 |
| Wood | #d8a463 / #b47a3e | rollers, frames |
| Steel | #93a0b0 / #6f7b8b | gantries |

## Type
- **Archivo** (900): the CTA and the big words.
- **JetBrains Mono** (700-900): records, branch names, numbers.
- **Kalam** (700): hand labels on the plates.
- **Captions:** Roman Hinglish, word by word, with the active word on a colour tag.

## Camera and motion
- Keys are functions of t (`look`, `onP`, `fixed`) and lerp with eIO.
- Hard cuts are a hold key at c, then the new view at c + 0.001.
- Cut blur: the lens pass blurs 0.1 s before each cut and fades out after it.
- One accent with one meaning: terracotta = the agent acting right now.

## Sound
- **Score:** 112 BPM, an original press-and-conveyor kit.
- **Hits:** the drop on "factory" (the loudest moment) and the andon horn.
- **Cuts:** a flick on every picture cut, after a 70 ms micro-stop.
- **Ducking:** the voice sits on top (music ducked −10 dB, 1-4 kHz carve).
