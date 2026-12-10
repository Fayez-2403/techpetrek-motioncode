# Brief: CAD.EXE: AI se engineering design

Created 2026-12-08 from the motion-studio reel template.
- **The contract:** `docs/TECHPETREK_MASTER_REEL_STUDIO.md` (repo root).
- **The block brief method:** `.claude/skills/motion-studio/guide/brief.md`.

## NEW REEL BRIEF
```yaml
project_title: "CAD.EXE: AI se engineering design"
subject_and_angle: "Job-hunting Mechanical and Civil engineers all list the same tools on their resumes. We build three
  real engineering projects with free open-source tools and an AI assistant, check every one of them with code, and show
  the files. Being able to check what the AI made is the line that sets a resume apart."
primary_source_urls:
  - "x.com/kenonews/status/2130107286202765509 (inspiration only; owner never named or credited on screen; fxtwitter JSON in projects/_dl_cadexe_research/)"
  - "github.com API + README for FreeCAD, freecad-mcp, CadQuery, build123d, build123d-mcp, OpenSCAD, LibreCAD, ezdxf, IfcOpenShell, mcp-for-blender, manifold, three.js (docs/research_sources.md)"
  - "arxiv.org/abs/2612.06015 (CADAgentBench, abstract)"
  - "bonsaibim.org + extensions.blender.org/add-ons/bonsai"
  - "anthropic.com/claude-opus-5-5, claude.com/pricing, developers.openai.com/api/docs/pricing"
  - "OUR OWN RUNS: engineering/runs.jsonl, engineering/*/exports/*report.json, engineering/VALIDATION.json"
secondary_reference_urls: []
mode: PRODUCT_DEMO     # the claim is performed by our own runs: script -> model -> check -> change one number -> rebuilt + checked
idea: "ideas.md 'one object, many upgrades' (ONE BALL grammar) crossed with a teardown bench: one resume sheet on a drafting
  table opens into three real builds and comes back with one new line on it"
runtime_seconds: 92
runtime_max_seconds: 100
format: "9:16"
resolution: "1080x1920"
fps: 60
language: "Hinglish"
voiceover: "ElevenLabs Liam TX3LPaxmHKxFdv7VOQHJ, eleven_turbo_v2_5, hi, speed 1.2, stability 0.32, similarity 0.78, seed 5"
soundtrack: "ORIGINAL NumPy score (drafting-room pulse: pencil ticks, a soft machine-shop low end), SFX from picture events
  (paper slide, highlighter squeak, bolt seat, extrusion whoosh, check tick)"
hook: "Frame 0: a fanned pile of engineering resumes on a drafting table, the same skill line on every one,
  AutoCAD · SolidWorks · Revit, each under a yellow highlighter stroke. VO: 'Mechanical और Civil के सौ resume उठाओ, सब पे
  एक ही line मिलेगी…'"
core_reveal: "AI drafts, the engineer checks. Three real projects, every file checked by code; the check even caught an AI mistake (doors built 10x too small)."
scene_count: 8
featured_source_videos: []
visual_style: "Light drafting-table world: warm cartridge paper, blue-grey grid, graphite lines, real CAD meshes in brushed
  steel / PLA / plaster, one yellow highlighter accent (= the line that changes or is checked). Real page captures and our
  real terminal / code / DXF render sit on the table as printed sheets."
actor_reference_images: []
mascot_or_character_reference_images: []
logo_file: "public/brand/techpe-trek.jpg"
preferred_cta: "Comment karo CAD. Main saare tools, beginner projects aur complete setup guide FREE mein DM karunga."
post_caption: true
cover_image: true
budget: "FREE-FIRST (tools free; the AI assistant is a paid plan, said so on screen)"
licensing_requirements: "All picture code-built (Three.js) from our own CAD exports; GitHub/arXiv/Bonsai page captures are
  commentary on public pages; OFL fonts; logos never redrawn (names in type)."
critical_constraints:
  - "Never name or credit the X post's owner"
  - "No invented stats: the hook's 'sau resume' is a spoken hypothetical, never a percentage on screen"
  - "Every model is an EDUCATIONAL PROTOTYPE: no strength/FEA claims, no 'ready to manufacture'"
  - "Never claim we ran FreeCAD / build123d / CadQuery here: Windows Application Control blocks OpenCascade on this PC"
  - "Stars dated '8 Dec 2026'"
  - "Ask before the full 1080 render"
```

## Logline
A pile of identical engineering resumes. One sheet slides out, opens into three real builds (a shaft coupling, a house
plan that becomes a BIM model, an electronics enclosure), each one changed by a single number and checked by code, and goes
back on the pile with one new line nobody else has.

## Block brief (motion-studio)
- **FILM:** 92 s Hinglish PRODUCT_DEMO reel for job-seeking Mechanical/Civil engineers. One drafting table, one sheet.
- **BRAND:**
  - **HERO:** the resume sheet + the yellow highlighter (the carrier: it marks what changes and what passed).
  - **APP:** free open-source CAD tools driven by Python that an AI assistant wrote.
  - **RESULT:** the resume line "Parametric CAD + AI · 3 checked projects", highlighted.
  - **SET:** a drafting table (cartridge paper, grid, scale ruler, pencil, eraser crumbs), daylight from a window.
- **FACTS:** docs/factcheck.md (F1-F20). Our numbers come from our own reports only.
- **FORMAT + RENDERER:** 1080x1920 at 60 fps. Three.js in web/ (Vite :54290), pure `window.seek(t)`, captured frame by frame
  (scripts/capture/frames.mjs); captions are DOM in the same page. Real GLB meshes from engineering/*/exports.
- **TIMELINE:** Liam's word times -> scripts/audio/fit_timeline.py -> web/public/timeline.json drives every beat and the score.
- **BEATS:**

| # | Beat | Picture | Buys: the viewer… |
|---|---|---|---|
| 0 | hook | resume fan, the same skill line under highlighter on all of them | …sees themself in the pile |
| 1 | turn | the pile goes grey; one sheet slides out; "IT waale AI se software" | …feels it is their turn |
| 2 | setup | the sheet flips: drafting sheet, three title blocks A/B/C | …expects three real builds |
| 3 | A coupling | real code sheet -> coupling assembles bolt by bolt; checks tick; Ø20 → Ø30, everything regrows | …watches one number rebuild a part to standard |
| 4 | B plan→BIM | the real ezdxf plan render lies on the table; walls rise into the IFC model; doors drop in; the 10x door bug shown, then fixed | …sees DXF and IFC agree, and a check catch the AI |
| 5 | C enclosure | board drops on standoffs, lid lands; v1 → v2: board grows, jack hole cuts, vents cut; plug path ray clear | …sees revisions as a file change |
| 6 | reality | CADAgentBench abstract page capture: 75.0 %; "AI drafts, engineer checks" | …believes the engineer still matters |
| 7 | tools + CTA | real GitHub page captures fan out (FreeCAD, build123d, OpenSCAD, IfcOpenShell, Bonsai); the sheet returns to the pile with the new highlighted line; "Comment CAD" | …knows what to do next |

- **LOOP:** the last frame (the pile, one sheet now different) rhymes with frame 0.
- **CAMERA:** top-down 70-80° over the table, slow dolly; dives into each title block; low 3/4 for the 3D builds.
- **LOOK:** paper #F4F1E8, ink #1E2430, grid #9FB3C8, steel, accent highlighter #FFD43B (only on what changes / passes).
- **SOUND:** see soundtrack; a ducked stop before the Ø30 regrow and before "pachattar percent".
- **CHECKS:** reel_qa, look.py G0/G2/G3, lint G5, measure.py quarters/dip/strobe, Scribe + whisper STT, verify_assets.

## Assumptions made
- The hook is our own framing of the user's direction (job seekers): no claim about how many resumes list which tool.
- "AI" in the film = the AI assistant that wrote our Python scripts (this session, Claude). Token counts are not measurable
  from inside the session, so cost is shown as the published price, not as our bill.
