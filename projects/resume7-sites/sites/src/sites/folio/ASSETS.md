# folio: assets, licences, facts

No photographs, no illustrations, no AI-generated images. Every screen on the page (Monsoon, Dabba, Bolo) is built in code.
Kabir Rao and his three projects are fictional; their UI content (rain values, times, lid code, transcript) is sample data
and is labelled "Sample data" inside the Monsoon UI.

## Fonts (self-hosted in `sites/public/folio/fonts/`, fetched by `scripts/assets/folio_fonts.py`)
| Font | Weights | Source | Licence |
|---|---|---|---|
| Clash Display (Indian Type Foundry) | 500, 600 | https://api.fontshare.com/v2/css?f[]=clash-display@500,600 | ITF Free Font License (Fontshare) |
| Satoshi (Indian Type Foundry) | 400, 500, 700 | https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700 | ITF Free Font License (Fontshare) |
| Hind (Indian Type Foundry), Devanagari subset | 400, 500, 600 | https://fonts.googleapis.com/css2?family=Hind | SIL Open Font License 1.1 |
| JetBrains Mono | 400 (variable) | https://fonts.googleapis.com/css2?family=JetBrains+Mono | SIL Open Font License 1.1 |

## Data
| File | Source | Creator | Licence | What I changed |
|---|---|---|---|---|
| `sites/src/sites/folio/mumbai.json` (land path + place points) | Natural Earth 1:10m land, https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson (original download kept in `assets/originals/folio/ne_10m_land.geojson`) | Natural Earth (naturalearthdata.com) | Public domain | Clipped to 72.70–73.22 E, 18.86–19.32 N and projected (equirectangular, x scaled by cos 19.09°) into a 1000-unit SVG path by `scripts/assets/folio_coast.py`. |

## Real-world facts used (and where they come from)
- Locality coordinates on the Monsoon map (Colaba 18.91 N 72.81 E, Fort 18.935 N 72.836 E, Dadar 19.021 N 72.841 E,
  Bandra 19.058 N 72.830 E, Andheri 19.119 N 72.847 E, Powai 19.12 N 72.91 E, Borivali 19.23 N 72.86 E,
  Thane 19.197 N 72.972 E, Vashi 19.08 N 73.01 E, Chembur 19.051 N 72.894 E): English Wikipedia article coordinates,
  queried via `https://en.wikipedia.org/w/api.php?action=query&prop=coordinates&titles=...` on 7 Dec 2026.
- Graticule lines (18.9–19.3 N, 72.8–73.2 E) are computed in the same projection, so they are true.
- Radar cell size label "500 m cells": each cell is 9.5 viewBox units; the 1000-unit width spans 0.52° of longitude at
  19.09 N ≈ 54.7 km, so one cell ≈ 0.52 km.
- Dabba route: the Western line stations from Vile Parle to Churchgate, in order, with their station codes
  (VLP, STC, KHAR, BA, MM, MRU, DDR, PBHD, PL, MX, MMCT, GTR, CYR, MEL, CCG), from the stations table of
  https://en.wikipedia.org/wiki/Western_line_(Mumbai_Suburban_Railway) (read 7 Dec 2026). Train times, the box and its
  lid code are the app's own sample data.

## Icons
Solar icon set (offline, `@iconify-json/solar`), Linear style. Licence: CC BY 4.0 (480 Design / Solar).

## Components (Aceternity UI, free), copied into `ui/` and restyled, origin noted on line 1 of each file
container-scroll-animation → `ui/container-scroll.tsx`, lens → `ui/lens.tsx`, 3d-card → `ui/card-3d.tsx`,
text-hover-effect → `ui/text-hover-effect.tsx`.
