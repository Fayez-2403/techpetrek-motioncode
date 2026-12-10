# Style guide: Wa Tawakkal (Journals of Sunnah)

Two acts, one system: the worry is drawn on paper, the answer is the real world in light. One accent (gold) means
"what tawakkul brings". The tokens are in `src/themes/tokens.ts`.

## Palette
| Token | Hex | Use |
|---|---|---|
| paper | #f4ebdb | opener ground (gradient to a warm sand floor) |
| ink | #221c22 | outlines, opener type, the brand row in the opener |
| emerald | #0B2925 | verse card at 0.8 alpha, gold 1.5 px border |
| gold | #D5B77D | the theme word, the verse's English, the reference line |
| ivory | #F4EBDD | "with tawakkul comes", the Arabic, the brand row in the answer |
| charcoal | #101513 | behind the photos |

## Type
- **Cormorant Garamond** (OFL), italic 600–700:
  - thought bubbles 66 px;
  - the question 76 px;
  - "with tawakkul comes" 46 px;
  - the theme word 132 px.
- **Amiri Quran** (OFL) 62 px for the verse. Its English is in Cormorant 600 at 40 px, and the reference line is 28 px.
- Sentence case and lowercase only; no tracked caps, no counters, no corner labels.

## Opener world (src/stick)
- **Ground and depth:** a paper gradient, two parallax ink-wash hill bands, filled clouds (no outline), a horizon line, and sand with grass ticks.
- **Figures:** big white heads, 9 px ink outlines, soft contact shadows.
- **Stress grammar, the same on each figure:**
  - inner-raised brows;
  - a tremble;
  - a sweat drop;
  - a worry scribble above the head;
  - a jolt when the bubble lands.
- **Camera:** one continuous shot. Pans land on each person 0.26 s before their beat. A slow 1.00 ↔ 1.035 breathe while
  held, then a pull-out to 0.35 so all four and their bubbles fit.

## Answer world
- **Photos:** all 35 graded the same: saturate 0.9, contrast 1.05, brightness 0.9, sepia 0.1. Top and bottom gradients for type, and a soft vignette.
- **Motion per photo:** arrive at 1.10, settle (70 % of the travel in the first 0.12 s), alternating ±14 px drift. Hard cuts only.
- **Theme word:** scales in from 1.22 over 0.16 s when its group starts. "with tawakkul comes" lands once at 4.50 s.
- **Verse card:** rises in over 0.35 s at 4.50 s, then holds. The English follows 0.22 s later.
- **Grain:** feTurbulence at 0.16 in the opener and 0.08 in the answer.

## Brand
- The JoS logo in a circle plus @journals_of_sunnah, centred at y 206. Ink in the opener, ivory in the answer.
