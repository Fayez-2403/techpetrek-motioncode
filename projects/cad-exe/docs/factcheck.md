# Fact check: CAD.EXE: AI se engineering design

Every on-screen and spoken claim traces to a row here (master studio §2). Research file: docs/research_sources.md (fetched
2026-12-08 14:39-14:47 UTC; raw in projects/_dl_cadexe_research/). Our own numbers: engineering/VALIDATION.json,
engineering/*/exports/*report.json, engineering/runs.jsonl. Standards: docs/standards_check.md.

**Blocked / not read:** FreeCAD wiki Import_Export (bot check); OpenAI long-context rates (JS-rendered); CADAgentBench PDF
(abstract only); SOLIDWORKS / Fusion prices from the X post (not checked, so not used).

| # | Claim | Kind | Source | Excerpt / location | Status | Approved wording |
|---|---|---|---|---|---|---|
| F1 | 100 resumes, the same line: AutoCAD, SolidWorks, Revit | our framing (spoken hypothetical) | none: rhetorical | - | verified as framing only | "सौ resume उठाओ, सब पे एक ही line मिलेगी" (no % on screen; resumes on screen are drawn by us, no names) |
| F2 | IT people build whole software with AI | commentary (user's brief line) | user brief | "IT waale AI se poora software bana rahe hain" | kept as commentary | as spoken |
| F3 | Coupling: 20 mm shaft, H7 bore, DIN keyway, 4 x M6 | our run | engineering/A_coupling/exports/d20/report.json | derived: bore_fit "20 H7", key "6x6", bolt "4 x M6" | verified | "बीस mm shaft, H7 bore, DIN keyway, चार M6 bolts" |
| F4 | No part intrudes into another | our run | d20 + d30 report.json | interference_pairs: [] ; all_manifold: true | verified | "कोई भी part दूसरे में घुसा नहीं" |
| F5 | Standard values: H7 18-30 = 0/+0.021; DIN 6885-1 6x6 (17-22), 8x7 (22-30); ISO 273 medium M6 6.6, M8 9.0; ISO 4017/4032 head + nut sizes | standard tables | docs/standards_check.md | all 10 values MATCH (H7 + DIN 6885 from secondary charts; ISO 4017/4032 M6 from the official ISO previews) | verified | "standard tables के हिसाब से" |
| F6 | One number 20 → 30 rebuilds hub, keyway, bolts | our run | params_d20.json vs params_d30.json (only shaft_d, bolt_size, explode_gap differ); d30 report | key 8x7, 4 x M8, bore 30.000-30.021 | verified (bolt size is a second parameter: say "number" for the shaft, show bolt_size on the code sheet) | "बीस से तीस … सब अपने आप बदल गए" |
| F7 | DXF plan + IFC BIM from the same parameter file | our run | B_plan_bim/house.json -> build_dxf.py, build_ifc.py | both import house.json + geom.py | verified | "उसी parameter file से" |
| F8 | Both files read back separately and match (areas, walls) | our run | B_plan_bim/exports/validation_b.json | room_areas_dxf_eq_ifc, footprint_dxf_eq_ifc, wall_volume_match (23.8223 m3 both) all true | verified | "areas, दीवारें, सब match" |
| F9 | The check caught an AI mistake: doors 10x too small | our run (history) | this session: IfcDoor body 99 mm span for a 1000 mm door (API expects mm, we passed m); fixed in build_ifc.py line 56 | 1000 / 99 = 10.1 | verified | "दरवाज़े दस गुना छोटे बने थे" |
| F10 | Enclosure v1 → v2 by changing one file | our run | C_enclosure/params_v1.json -> params_v2.json; exports/v1, v2 report.json | v2: board 80 x 55, jack, 7 vents, wall 2.4 | verified | "बस एक file बदलकर" |
| F11 | USB path clear, lid fits, nothing collides | our run | v1/v2 report.json | clear_paths all 0.0, interference_pairs [], lid_rests_on_walls true | verified | "USB का रास्ता साफ़, lid fit, कहीं टकराव नहीं" |
| F12 | The checks really fail on broken models | our run | VALIDATION.json negative_tests | bolt shifted 1.5 mm: 65.81 mm3 clash; USB cut 0.3 too small: 14.04 mm3; lip oversize: 148.14 mm3; IFC area +0.5 m2 detected | verified | (on screen, small) |
| F13 | CADAgentBench: strongest of 11 agents 75.0 % overall, 200 tasks | research finding | arxiv.org/abs/2612.06015 | "the strongest achieves 75.0% overall" | verified (model NOT named) | "सबसे अच्छा AI agent भी पचहत्तर percent तक पहुँचा" |
| F14 | FreeCAD free, LGPL-2.1, 36,322 stars | official repo | GitHub API 8 Dec 2026 | spdx LGPL-2.1 | verified | "FreeCAD · 36.3k ★ · 8 Dec 2026" |
| F15 | build123d Apache-2.0, 4,012 ★; OpenSCAD GPL-2+, 10,839 ★; IfcOpenShell LGPL-3.0, 3,031 ★; ezdxf MIT, 1,569 ★; manifold Apache-2.0, 2,467 ★; three.js MIT, 120,667 ★; CadQuery Apache 2.0, 6,242 ★; freecad-mcp MIT, 3,650 ★; build123d-mcp 192 ★; LibreCAD GPLv2, 6,681 ★; mcp-for-blender (ex blender-mcp) GPL-3.0, 37,881 ★ | official repos | GitHub API 8 Dec 2026 | research_sources.md §2 | verified | names + stars dated |
| F16 | Bonsai = ex-BlenderBIM, GPL-3.0-or-later, free Blender add-on | official | extensions.blender.org/add-ons/bonsai | "previously known as the BlenderBIM Add-on" | verified | "Bonsai (Blender) · free" |
| F17 | Tools are open-source and free | official licences | F14-F16 | all OSI licences | verified | "Tools सब open-source और free हैं" |
| F18 | The AI assistant is a paid plan; Opus 5.5 API $4 in / $20 out per 1M tokens | official pricing | anthropic.com/claude-opus-5-5, claude.com/pricing | "$4 and $20 per million" | verified | "बस AI assistant paid है" + small price line |
| F19 | GPT-6.2 Astra API $8 / $40 per 1M (Standard, short context) | official pricing | developers.openai.com/api/docs/pricing | table | verified (DOCX only, not in reel) | DOCX cost table |
| F20 | We did not run FreeCAD/build123d/CadQuery here: Windows Application Control blocks OpenCascade (OCP) on this PC | our environment | build123d import error "An Application Control policy has blocked this file"; ifcopenshell.geom same | runs.jsonl / session | verified | on screen only in the guide; the reel never says we ran them |

## Benchmarks
| Metric | Value | Baseline | Who measured | Source | Chart scale note |
|---|---|---|---|---|---|
| CADAgentBench overall, best agent | 75.0 % | 100 % = all 200 tasks | the paper's authors | arXiv 2612.06015 | one bar on a 0-100 scale; model not named |

## Disclaimers needed on screen
- "educational prototype · no strength / FEA check" on every build (small, on the title block of the drawing sheet, i.e. in-world)
- "fictional demo house · not for construction" on the plan (B)
- "fictional demo board · connector sizes are our envelopes" on C
- star counts "8 Dec 2026"
- "AI assistant: paid plan" in the tools beat
