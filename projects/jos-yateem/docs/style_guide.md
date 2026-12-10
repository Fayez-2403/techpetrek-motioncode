# Style guide: Late (Journals of Sunnah)

**One world:** a warm, hand-inked illustration drawn on canvas.
- Flat fills with soft gradient shading, ink outlines (#2a211c), paper grain, lamplight.
- Every frame is code-drawn (`src/story/scenes.ts`).
- Tokens live in `src/themes/tokens.ts`.

## Palette
| Role | Hex |
|---|---|
| Brand: emerald / gold / ivory / charcoal | #0B2925 / #D5B77D / #F4EBDD / #101513 |
| Ink outline | #2a211c |
| Form paper / print / pencil / Dadi's pen | #f6efdf / #2f3a48 / #45444c / #1d3c8c |
| His school sweater | #2c3960 (light #3d4c7a, dark #1a2240) |
| Her kameez / dupatta | #8a809e / #ece5d6 |
| **The burden (red)** | crack #c83428, hot core #ff8058 |
| **Mercy (gold, the one accent)** | crack #ecc468, hot core #fff4ce; jasmine #fffaf0 with #efcf73 centre |

**Accent rule:** gold means mercy arriving and nothing else (the cracks after her touch, the hadith card's Arabic and its
reference line). Red only ever means the burden.

## Light by scene
| Scene | Light |
|---|---|
| Office | afternoon window light from the right, amber lamp glow from the upper left |
| Night | moonlight from the window (cool blue, left); then lamplight from the door (amber, right) |
| Macro | warm lamp from the upper right; the lower back falls into shadow |
| Morning form | soft window light across the desk |
| Gate | low morning sun ahead, long shadows toward the lens |

## Type
| Use | Face, size (on the 1080 frame) |
|---|---|
| The ayah (bottom, 1262+) | Amiri Quran 58 px |
| Ayah English | Cormorant Garamond italic 600, 36 px |
| Ayah label "Al-Baqarah 2:286" | Cormorant 700, 26 px, gold |
| Story lines (top, 318) | Cormorant italic 600, 58 px, ivory, landing word by word (75 ms apart) |
| Hadith card (top, 262) | Amiri Bold 58 px gold; Cormorant italic 37 px; reference 27 px gold, on emerald 0.92 with a 1.5 px gold border |
| Handwriting on the form | Kalam Bold 56 px (his pencil in graphite, her pen in blue) |

## Calm ground for words
- Every scene keeps the top band (196–460) and the bottom band (1262–1560) calm. Three devices do it:
  - scrims, a soft dark gradient top and bottom;
  - tilt-shift blur on the paper close-ups;
  - the lower back in shadow in the macro.
- Nothing important is drawn behind the words.

## Faceless rule
- No eyes, nose, lips or mouth on anyone, ever (the user's request).
- The camera is always behind the boy, on hands, or on a backlit silhouette.
