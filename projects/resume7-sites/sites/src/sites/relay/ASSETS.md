# relay: assets, licences, facts

No photographs, no illustrations, no AI-generated images. The terminal, the trace viewer (graph, stats, trace list,
scrubber) and the pricing cards are built in code. "Relay", the `payments-api` repo, trace `tr_8f2c41` and the agent run
(8 steps, 12,408 tokens, 1 m 52 s) are fictional sample data, written once in `run.ts` and read by every part of the page.
The footer says so: "Relay is a fictional product, made as a demo. The run on this page is sample data."
No testimonials, customer logos, ratings, user counts or third-party product logos. Prices are the demo's own.

## Fonts (self-hosted in `sites/public/relay/fonts/`, fetched by `scripts/assets/relay_fonts.py`, list in `fonts.json`)
| Font | Weights | Source | Licence |
|---|---|---|---|
| Switzer (Indian Type Foundry) | 400, 500, 600, 700 | https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700 | ITF Free Font License (Fontshare) |
| IBM Plex Mono (IBM), latin + latin-ext | 400, 500, 600 | https://fonts.googleapis.com/css2?family=IBM+Plex+Mono | SIL Open Font License 1.1 |

Plex Mono's latin subsets have no arrow, check-mark or bullet glyphs, so the page uses words, CSS dots and Solar icons
instead.

## Real-world fact used
- The one accent, international orange (#ff4f00), means "recorded" and nothing else: the REC dot, recorded steps on the
  scrubber, beams and lit paths, the record head on the headline, the border beam on the plan we'd pick. The caption under
  the viewer says flight recorders are painted bright orange so they can be found after the fact. Source: English
  Wikipedia, "Flight recorder": "they are required to be painted bright orange, to aid in their recovery after
  accidents" (read via the MediaWiki API on 7 Dec 2026).

## Icons
Solar icon set (offline, `@iconify-json/solar`), Linear style. Licence: CC BY 4.0 (480 Design / Solar).
Used: folder-with-files, test-tube, database, window-frame, cpu-bolt, branching-paths-up, link, play, check-circle,
check-read, arrow-right.

## Components (Magic UI, MIT), copied into `ui/` and restyled, origin noted at the top of each file
terminal → `ui/terminal.tsx`, animated-beam → `ui/animated-beam.tsx`, animated-list → `ui/animated-list.tsx`,
number-ticker → `ui/number-ticker.tsx`, border-beam → `ui/border-beam.tsx`, flickering-grid → `ui/flickering-grid.tsx`.
