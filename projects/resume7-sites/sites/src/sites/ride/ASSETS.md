# High Pass (`ride`): assets and sources

High Pass is a fictional tour company. Its prices, departures, group size, inclusions and day plan are the demo product's
own content. Every real-world number (an altitude, a distance, a length) comes from the sources below.

## Images
None. There are no photos, no AI images and no downloaded textures. Everything in the hero is built in code at runtime:
- the terrain heightfield, the snow-peak vista, the sky and the clouds (value-noise / ridged fBm, GLSL and CPU ports);
- the road atlas (Canvas 2D, seeded mulberry32);
- the milestone faces (Canvas 2D lettering in Khand);
- the rider, the bike, the chorten, the prayer flags, the rocks, the verge stones and the grass (three.js primitives and
  instancing);
- the dust motes and the wheel dust (Points).

The brand mark (a yellow-topped km stone) is our own SVG.

## Fonts (self-hosted woff2 in `sites/public/ride/fonts/`; originals and licence texts in `assets/originals/ride/fonts/`)
| Family | Use | Source | Licence |
|---|---|---|---|
| Anybody (variable, wdth 50-150, wght 100-900) | headlines; the hero's width axis follows the lens | Google Fonts (CSS2 API, woff2 latin + latin-ext); copyright The Anybody Project Authors (Etcetera Type Co) | SIL OFL 1.1 (`Anybody-OFL.txt`) |
| Archivo (variable) | body, UI, chart labels | Google Fonts; copyright The Archivo Project Authors (Omnibus-Type) | SIL OFL 1.1 (`Archivo-OFL.txt`) |
| Khand 600 | milestone lettering (Devanagari लेह + Latin) | Google Fonts; copyright Indian Type Foundry | SIL OFL 1.1 (`Khand-OFL.txt`) |

The files are unchanged; they were only renamed. There is no Inter and no Instrument Serif.

## Icons
Solar Linear (`@iconify-json/solar`, already in the project): arrow-right, arrow-down, mouse-minimalistic, close-circle,
plus the inclusion icons. They are drawn in ink, so milestone yellow stays the only accent: it means "the way forward",
on the CTAs, the km stone and the route marker.

## Facts and where they come from
Fetched on 2026-12-07 through the MediaWiki API. The raw wikitext is in `assets/originals/ride/wiki/`.

| Fact on the page | Source |
|---|---|
| Highway length 428 km (lede) | [Leh–Manali Highway](https://en.wikipedia.org/wiki/Leh%E2%80%93Manali_Highway), infobox `length_km = 428` |
| Stop km (cumulative) and altitudes: Manali 1,950; Sissu 3,130; Tandi 2,570; Keylong 3,080; Jispa 3,310; Darcha 3,360; Zingzingbar 4,270; Sarchu 4,200; Pang 4,650; Leh 3,500 m | the route table in the same article (the current route via the Atal Tunnel) |
| Baralacha La 4,850 m | [Bara-lacha la](https://en.wikipedia.org/wiki/Bara-lacha_la), infobox |
| Lachulung La 5,059 m | [Lachulung La](https://en.wikipedia.org/wiki/Lachulung_La), infobox |
| Tanglang La 5,328 m | [Taglang La](https://en.wikipedia.org/wiki/Taglang_La), infobox (the highway table agrees) |
| Rohtang Pass 3,978 m (day 2) | [Rohtang Pass](https://en.wikipedia.org/wiki/Rohtang_Pass), infobox |
| Atal Tunnel 9.02 km (day 3) | [Atal Tunnel](https://en.wikipedia.org/wiki/Atal_Tunnel), infobox |
| More Plains "a plateau at about 4,700 m", flat for "some 40 km" (hero caption) | the highway article: "a plateau at 4,700 m ... called the More plains", "a flat stretch of 40 km" |
| Five passes (lede): Rohtang, Baralacha La, Nakee La, Lachulung La, Tanglang La | the highway article; [Nakee La](https://en.wikipedia.org/wiki/Nakee_La) |
| Gata Loops (day 6) | [Gata Loops](https://en.wikipedia.org/wiki/Gata_Loops) |

### Where the sources disagree (and what we did)
- **Lachulung La:** 5,059 m (its own infobox) vs 5,065 m (the highway article's prose). We use the infobox.
- **Rohtang Pass:** 3,978 m (its own infobox) vs 3,980 m (the highway article). We use the infobox.
- **Route length:** the stage distances in the route table sum to 430 km, but the infobox says 428 km. The lede quotes
  428 km (the stated length). The chart's km axis uses the table's own cumulative distances, so it ends at 430.
- **More Plains:** its own article gives an average of 4,800 m and "approximately 35 km" of plain. The hero caption
  quotes the highway article (4,700 m, 40 km), with "about" and "some".
- **Chart readout:** it never shows an interpolated altitude. It shows the km and the nearest real stop with its
  sourced altitude ("km 176 · next: Sarchu, 4,200 m"). The line between stops is a straight join, and the intro says it
  is drawn "stop by stop".

## Code techniques (no third-party assets)
These follow MengTo/Skills (MIT, Meng To) technique notes:
- `3d/endless-riding-parallax`: one cumulative distance drives everything; recycled road segments; station-based props;
  a camera-relative world bend; the vista's closed loop.
- `3d/scroll-fisheye-dolly-zoom`: `spread = 1 + 0.72*w`, `curve = 0.30*w*w`, an off-axis projection window and a
  screen-space barrel pass anchored at the rider.
- `3d/ride-particles-and-clouds` and `3d/3d-sky-background`: one shared `skyColor(dir)` for the sky, the haze and the
  clouds.
- `3d/control-camera-lenses`: the mm readout is `12 / tan(fov/2)`.
- `3d/rig-modular-characters` and `game-development/model-procedural-3d-cars`: the rider and the bike are built from
  hard points.
