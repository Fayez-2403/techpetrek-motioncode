# Style guide: Sarvam AI: 47 roles, sirf coders nahi

ONE world for this reel; never the previous reel's look (master studio §6, motionmaxxing world rules). The tokens live at the
top of `web/src/main.js` (AMBER, FLAP, CITYC, INK, STONE, PAPER).

## Reference analysis
No look reference was given. The world comes from the subject: a hiring list is a departure board. It is drawn from the
common split-flap board, not from any one station or railway: no station name, no operator logo, no real chime.

**DO NOT COPY:** any railway's livery, signage font or announcement jingle; Sarvam's logo or brand art (it appears only inside the real captures).

## Palette
| Role | Hex | Use |
|---|---|---|
| base | #efe6d6 | cream stone of the concourse wall and arches |
| board | #15161a | the departure board, the counter housing |
| text | #f4f1e8 | flap letters |
| accent | #f2a93b | amber = "open now": counts, city digits, lamps, the row being read, rings on the real page |
| accent 2 | #b9c4d2 | the city column on rows (rare) |
| ink / paper | #2b2a28 / #fbf7ee | captions' dark pills, the credit chip, the X-post slip |

## Type
| Role | Face |
|---|---|
| Flaps + headers + captions | Archivo (variable, condensed stretch on the flaps, 800 for captions) |
| Hand note (the X-post slip) | Kalam Bold |
| Mono | JetBrains Mono (not used on screen) |

All are OFL fonts, in web/public/fonts.

## Material, light, camera, lens
| Field | Notes |
|---|---|
| Material | stone (canvas texture), matte black board, flap cells with hinge pins and a split line, iron columns, brushed steel kiosk |
| Lighting | daylight sun from behind the wall through the arches (shadows 4096), hemisphere fill, a front fill on the board, additive god rays, slow dust |
| Camera grammar | one continuous concourse: a slow track along the board, push-ins on the row being read, wide on each count landing, hard cuts to the counter and the kiosk |
| Lens / depth / blur | 50° vertical FOV; a short radial blur only on cuts and the posting push (≤ 0.025); a 0.012 directional smear on the scroll; grain + vignette in the lens pass |

## Motion classes
| Class | Curve | Overshoot |
|---|---|---|
| flap cells | seeded drum: STEP 42 ms, stagger 10.5 ms, 2-5 intermediates, falling flap scales by cos(pπ) | none |
| 3D counter digits | real flap geometry, rotation π·p^1.7, FD 55 ms per flip, forward only | none |
| page / screen | eIO push 0.24 s, scroll 0.5 s capped at one screen | none |
| rings on the real page | dash drawn on in 0.4 s (eOut) | none |
| camera | eased keys; one shake on 47 and one on Motion Designer | none |

## Banned here
- generic glow on everything
- endless gradients
- random particle storms
- one transition everywhere
- centred text on a gradient
- meaningless UI
- tiny corner text
- distorted marks
- fake data (every title on the board is verbatim; the sums are checked in code)
- unplanned jitter
