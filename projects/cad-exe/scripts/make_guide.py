"""The DM lead magnet: post/CAD_EXE_Setup_Guide.docx (English, Team Techpe Trek). Numbers come from engineering/*report.json,
VALIDATION.json and docs/research_sources.md (8 Dec 2026). python -P scripts/make_guide.py"""
import json, pathlib
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

ROOT = pathlib.Path(__file__).resolve().parents[1]; E = ROOT / 'engineering'
rep = lambda p: json.loads((E / p).read_text(encoding='utf-8'))
d = Document(); st = d.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(10.5)
for s in d.sections: s.left_margin = s.right_margin = Cm(2); s.top_margin = s.bottom_margin = Cm(1.8)
H = lambda t, l=1: d.add_heading(t, l)
P = lambda t, b=False: (lambda p: (setattr(p.add_run(t), 'bold', b), p)[1])(d.add_paragraph())
def bullets(items):
    for i in items: d.add_paragraph(i, style='List Bullet')
def code(lines):
    p = d.add_paragraph(); r = p.add_run('\n'.join(lines)); r.font.name = 'Consolas'; r.font.size = Pt(9); return p
def table(rows, widths=None):
    t = d.add_table(rows=len(rows), cols=len(rows[0])); t.style = 'Light Grid Accent 1'
    for i, row in enumerate(rows):
        for j, v in enumerate(row):
            c = t.cell(i, j); c.text = str(v)
            for p in c.paragraphs:
                for r in p.runs: r.font.size = Pt(9); r.bold = i == 0
    d.add_paragraph()

t = d.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = t.add_run('CAD.EXE'); r.bold = True; r.font.size = Pt(34)
t = d.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = t.add_run('AI for Mechanical & Civil Engineers\nFree tools · 3 beginner projects · complete setup guide'); r.font.size = Pt(15)
t = d.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = t.add_run('Team Techpe Trek · 8 December 2026'); r.font.color.rgb = RGBColor(0x55, 0x5A, 0x66)

H('Read this first (honest notes)')
bullets(['Every CAD tool in this guide is open source and free. The AI assistant that writes the Python scripts is usually a PAID plan (prices below).',
         'All three projects are EDUCATIONAL PROTOTYPES. No strength, fatigue or FEA check was done. An engineer must review any design before manufacture or construction.',
         'The house and the electronics board are fictional demo designs. Connector sizes in Project C are simplified envelopes: use your part datasheets.',
         'Workflow: you describe the part, the AI writes a parametric Python script, the script builds the model AND checks it. You read the check output. AI drafts, the engineer checks.'])
table([['AI model (API, per 1M tokens, 8 Dec 2026)', 'Input', 'Output', 'Source'],
       ['Claude Opus 5.5', '$4', '$20', 'anthropic.com/claude-opus-5-5'], ['Claude Sonnet 5.5', '$2', '$10', 'claude.com/pricing'],
       ['GPT-6.2 Astra (Standard, short context)', '$8.00', '$40.00', 'developers.openai.com/api/docs/pricing'], ['GPT-6.2 Sol (Standard, short context)', '$2.00', '$10.00', 'same']])
P('Our own run: the scripts were written by an AI assistant on a subscription plan; token counts are not visible from inside that plan, so we do not quote a cost per project. Script run times are in engineering/runs.jsonl (each build under 1 s).')

H('1. The free tools')
table([['Tool', 'Use it for', 'Licence', 'GitHub stars (8 Dec 2026)', 'Install (Windows)'],
       ['FreeCAD 26.3', 'full parametric CAD: Part, Sketcher, FEM, BIM; STEP/IGES/STL/3MF/IFC/DXF', 'LGPL-2.1', '36,322', 'installer .exe from the GitHub releases page'],
       ['freecad-mcp', 'let an AI assistant drive FreeCAD (MCP)', 'MIT', '3,650', 'needs FreeCAD + uv; copy addon/FreeCADMCP; client runs: uvx freecad-mcp'],
       ['build123d', 'Python B-rep CAD (STEP, STL)', 'Apache-2.0', '4,012', 'pip install build123d'],
       ['build123d-mcp', 'MCP server for build123d', 'Apache-2.0', '192', 'uv tool run --python 3.12 build123d-mcp@latest'],
       ['CadQuery', 'Python CAD scripting on OCCT (STEP, DXF, STL, 3MF)', 'Apache 2.0', '6,242', 'pip install cadquery (or conda/mamba)'],
       ['OpenSCAD', 'script-based solid CAD (STL, OFF, DXF)', 'GPL-2.0-or-later', '10,839', 'installer from openscad.org/downloads.html'],
       ['LibreCAD', '2D drafting: DXF/DWG in, DXF/DWG/PDF/SVG out', 'GPLv2', '6,681', 'installer from GitHub releases'],
       ['ezdxf', 'read/write DXF from Python (R12 to R2018)', 'MIT', '1,569', 'pip install ezdxf'],
       ['IfcOpenShell', 'read/write IFC (BIM) from Python', 'LGPL-3.0', '3,031', 'pip install ifcopenshell'],
       ['Bonsai (ex BlenderBIM)', 'native IFC authoring inside Blender', 'GPL-3.0-or-later', 'n/a', 'Blender > Edit > Preferences > Get Extensions > search Bonsai > Install'],
       ['MCP for Blender (ex blender-mcp)', 'let an AI assistant drive Blender', 'GPL-3.0', '37,881', 'uvx mcp-for-blender setup'],
       ['Manifold (manifold3d)', 'fast watertight mesh CSG (used in our projects)', 'Apache-2.0', '2,467', 'pip install manifold3d'],
       ['three.js', 'show GLB/STL/3MF models in a browser (no STEP/IFC loader)', 'MIT', '120,667', 'npm install three']])
P('Note from our setup: on a PC with Windows Application Control (company-managed laptops), the OpenCascade DLL behind build123d, CadQuery, FreeCAD and ifcopenshell.geom can be blocked. Do not try to bypass the policy; use a personal PC, or the Manifold + ezdxf + IfcOpenShell (file API) route this guide uses, which needs no OpenCascade. Consequence: that route exports STL/3MF/GLB, not STEP.')

H('2. Setup (about 30 minutes)')
code(['1. Install Python 3.12 from python.org (tick "Add to PATH")', '2. python -m pip install --user ezdxf ifcopenshell manifold3d trimesh lxml numpy',
      '3. Optional: FreeCAD 26.3, OpenSCAD, Blender + Bonsai (links above)', '4. Make a folder per project; keep one JSON parameter file per design'])

def proj(title, goal, params, steps, prompt, checks, results, img=None):
    H(title); P(goal)
    if img and img.exists(): d.add_picture(str(img), width=Cm(12))
    P('Parameters', True); code(params); P('Steps', True); bullets(steps); P('Prompt to give your AI assistant', True); code(prompt)
    P('Checks the script must run', True); bullets(checks); P('Our result (8 Dec 2026)', True); bullets(results)

a20, a30 = rep('A_coupling/exports/d20/report.json'), rep('A_coupling/exports/d30/report.json')
proj('3. Project A (Mechanical): parametric shaft coupling, Ø20 → Ø30',
     'A rigid flanged coupling whose every size follows from one number, the shaft diameter.',
     json.dumps({k: v for k, v in a20['params'].items() if not k.startswith('_')}, indent=1).splitlines(),
     ['Standards: ISO 286-2 H7 bore (18-30 mm: 0/+0.021; 30-50 mm: 0/+0.025), DIN 6885-1 key (17-22: 6x6, t1 3.5, t2 2.8; 22-30: 8x7, t1 4.0, t2 3.3), ISO 273 medium holes (M6 6.6, M8 9.0), ISO 4017 heads, ISO 4032 nuts. Values checked against public tables (docs/standards_check.md).',
      'Our proportions (NOT a standard): hub 2d x 1.5d, flange 4d x 0.5d, PCD 3d, spigot 1.6d; bolt M6 up to 24 mm, M8 up to 36 mm.',
      'Build hubs, shafts with keyseats, keys, bolts, nuts as separate solids; export STL per part + 3MF + GLB.', 'Change shaft_d from 20 to 30 and run again.'],
     ['Write a Python script with manifold3d that builds a rigid flanged shaft coupling from params.json (shaft_d). Use ISO 286 H7 for the bore,',
      'DIN 6885-1 keys, ISO 273 medium clearance holes, 4 bolts. Export each part as STL plus a 3MF and a GLB assembly. Then CHECK: pairwise',
      'interference volume of all parts, every part watertight, bore measured from a slice, key radial clearance, bolt edge distance. Print a report.'],
     ['interference volume between every pair of parts = 0', 'all solids watertight / manifold', 'bore measured on a slice (128-gon: 19.994 for Ø20)', 'key radial clearance > 0, bolt edge distance, bolt head to hub clearance'],
     [f"Ø20: key {a20['derived']['key']}, {a20['derived']['bolt']}, bore {a20['derived']['bore_limits_mm']}, interference pairs {len(a20['checks']['interference_pairs'])}",
      f"Ø30: key {a30['derived']['key']}, {a30['derived']['bolt']}, bore {a30['derived']['bore_limits_mm']}, interference pairs {len(a30['checks']['interference_pairs'])}"])
vb = rep('B_plan_bim/exports/validation_b.json')
proj('4. Project B (Civil): DXF floor plan → IFC BIM model from one parameter file',
     'A fictional 1BHK (9.23 m x 7.23 m outside). One house.json drives both the DXF drawing (ezdxf) and the IFC model (IfcOpenShell).',
     ['house.json: walls (start, end, thickness), doors and windows (wall, distance from wall start, width, height, sill), rooms (rectangles)'],
     ['build_dxf.py: layers A-WALL, A-DOOR, A-GLAZ, A-AREA-IDEN, A-ANNO-DIMS; hatched walls, door swings, window lines, room areas, dimensions; audit.',
      'build_ifc.py: IfcProject/Site/Building/Storey, IfcWall with IfcOpeningElement voids, IfcDoor/IfcWindow fillings, IfcSpace with Qto_SpaceBaseQuantities.NetFloorArea.',
      'validate_b.py: read BOTH files back and compare. Open house.ifc in Bonsai (Blender) or any IFC viewer.'],
     ['Write build_dxf.py and build_ifc.py that both read house.json (mm). Then write validate_b.py that opens plan.dxf and house.ifc independently',
      'and compares door/window counts and widths, room areas (DXF text vs IFC NetFloorArea), footprint and wall height, and checks that doors do not clash with walls.'],
     ['DXF audit: 0 errors', 'door and window counts and widths: DXF = IFC', 'room areas: DXF = IFC', 'wall volume from the IFC geometry = hand calculation', 'every opening filled; no door/window clashes with a wall'],
     [f"rooms: {', '.join(f'{k} {v} m2' for k, v in vb['ifc']['spaces'].items())}", f"wall volume {vb['checks']['wall_volume_m3_ifc']} m3 = hand {vb['checks']['wall_volume_m3_hand']}",
      'the check caught a real AI mistake on the first run: door bodies were 10x too small (the API takes mm, the script passed metres). Fixed, re-run, all pass.'],
     img=E / 'B_plan_bim/exports/plan.png')
c1, c2 = rep('C_enclosure/exports/v1/report.json'), rep('C_enclosure/exports/v2/report.json')
proj('5. Project C (Mechanical / Electronics): parametric enclosure, v1 → v2',
     'A base + press-fit lid around a fictional board, with standoffs, connector cutouts and a revision made only by editing the parameter file.',
     [f"v1: board {c1['params']['board']['w']} x {c1['params']['board']['d']}, wall {c1['params']['wall']}, standoff {c1['params']['standoff_h']}",
      f"v2: board {c2['params']['board']['w']} x {c2['params']['board']['d']}, wall {c2['params']['wall']}, + 3.5 mm jack, + 7 lid vents"],
     ['Our FDM rules of thumb (not a standard): 0.5 mm cutout clearance per side, 0.2 mm lid lip gap, 4.0 mm heat-set insert holes; check your printer and insert datasheet.',
      'Export base and lid as STL, a print-plate 3MF (lid flipped beside the base) and GLB.'],
     ['Write a manifold3d script that builds an enclosure from params.json: base with walls and floor, 4 board standoffs, a lid with an inner lip,',
      'cutouts for each connector. Check: no part clashes, each connector plug path is clear, the button cap passes through the lid, walls measured on a slice.'],
     ['interference pairs = 0', 'plug paths / sight lines clear (0 mm3 overlap)', 'wall thickness measured on a slice = parameter', 'board holes centred on the standoffs', 'all solids watertight'],
     [f"v1 outer {c1['derived']['outer_mm']} mm, all pass {c1['checks']['all_pass']}", f"v2 outer {c2['derived']['outer_mm']} mm, all pass {c2['checks']['all_pass']}"])
neg = json.loads((E / 'VALIDATION.json').read_text(encoding='utf-8'))
H('6. Do your checks really work? Break the model on purpose')
P('A check that never fails proves nothing. We broke each design on purpose and confirmed the check catches it:')
bullets([f"{k}: {'caught' if v['detected'] else 'MISSED'}" for k, v in neg['negative_tests'].items()])
H('7. Put it on your resume')
bullets(['Resume line: "Parametric CAD + AI · 3 projects, checked by code" with a GitHub link.', 'In the repo: params files, build scripts, check scripts, the reports, and screenshots of the models.',
         'In the interview: explain one check that failed and how you fixed it. That is the engineering part.'])
H('8. Sources')
bullets(['GitHub REST API + READMEs, 8 Dec 2026 (stars, licences, install lines)', 'FreeCAD 26.3 release notes (3 Dec 2026)', 'extensions.blender.org/add-ons/bonsai',
         'arXiv 2612.06015 CADAgentBench: 200 tasks, 11 frontier LLM agents, the strongest 75.0% overall (abstract)', 'anthropic.com/claude-opus-5-5, claude.com/pricing, developers.openai.com/api/docs/pricing',
         'Standards values: docs/standards_check.md (public tables, 8 Dec 2026)'])
out = ROOT / 'post' / 'CAD_EXE_Setup_Guide.docx'; out.parent.mkdir(exist_ok=True); d.save(out); print(out, out.stat().st_size // 1024, 'KB')
