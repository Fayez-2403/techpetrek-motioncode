# Style guide: Mera AI, ek chalk: 15 repos

ONE world for this reel: a Mumbai rooftop, chalk on cement, from golden hour into night. The tokens live in code:
- `web/src/chalk.js`: PAL;
- `web/src/world.js`: sky, light, floor, props.

## Reference analysis
The reference is the X post the user shared; the full study is in docs/reference_analysis.md.

| Field | Reference | Ours |
|---|---|---|
| Palette (hex) | asphalt #2b2a29, pastel chalk | charcoal cement #6a6863, chalk pink #f28cb8, yellow #f4d35e, sky #86c5f4, mint #8ee3c8, lilac #b9a3f2, white #f3f1ea, peach #f6a77f, red #ef6b6b |
| Typography | a light sans on the ground | names Archivo 800, owner/repo JetBrains Mono 600, notes Kalam Bold; all chalked into the floor texture |
| Composition | drawing above, label below | the same: drawing at 0.15-0.45 H, label row at 0.62-0.70 H (above the Instagram overlay) |
| Pacing | about 2.2 s per repo | 2.1-5.4 s per repo, set by the voice line |
| Motion | continuous glide, no cuts | the same: decelerating arrivals, eIO departures after the payoff word, one wrap swoop, one hard cut to the end card |
| Texture | grainy chalk, felt-like 3D | chalk grain (destination-in noise), fresnel-rim chalk material, dust specks |

**DO NOT COPY:** the reference's driveway, objects (bicycle, SUMMER letters, ice-cream truck, lemon), its music and its frames.

## Palette roles
| Role | Hex | Use |
|---|---|---|
| base | #6a6863 | rooftop cement (floor tiles) |
| text | #f3f1ea | chalk white: lines, owner/repo |
| accent | #f4d35e | stars, carrier underline, the hero hit |
| accent 2 | per repo | each repo name carries one PAL colour |

## Type
| Role | Face |
|---|---|
| Display (repo names, DHAMAKA) | Archivo 800 / Droid Sans Bold (3D) |
| Hand notes | Kalam Bold |
| Mono (owner/repo, code) | JetBrains Mono 600 |
| Captions (DOM) | Archivo 800, word chips, yellow on the stressed word |

## Material, light, camera, lens
| Field | Notes |
|---|---|
| Material | chalkMat (rough, fresnel rim), RoundedBox props, the chalk stick worn at the tip |
| Lighting | sun from the west (19° → −7°), hemisphere sky fill #cbd9f4 → #4c5c9e, five string lights from 44.2 s, a warm bulb over the chai |
| Camera grammar | 46° vFOV; boards from 0.86 rad pitch at 4.85 m; arrivals linear-in, departures eIO; an overview by "Draw"; down to the parapet by "kiya" |
| Lens | Unreal bloom 0.28 → 0.6 at night; speed-scaled radial blur and CA; vignette, grain; flash on hits |

## Motion classes
| Class | Curve | Overshoot |
|---|---|---|
| chalk strokes | linear draw, eased lean | none |
| rising objects | riseY (eOut, 0.3-0.35 s) | none |
| 3D letters (DHAMAKA) | slam from above, 44 ms stagger | small squash |
| camera | linear arrival, eIO departure, monotone Hermite on the wrap | none |
| captions | word chips appear on their word | none |

## Banned here
- glow on everything (bloom only at night, kept under 1.0 emissive);
- particle storms (dust specks only where the chalk works);
- a cut between boards;
- corner text and HUD counters;
- invented numbers (every star count is the API's).
