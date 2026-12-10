---
name: cad-exe
description: "CAD.EXE reel (projects/cad-exe) — 95.5 s Hinglish job-seeker engineer reel, 3 real validated CAD projects, OCP blocked by App Control, DM CAD, DOCX guide"
metadata:
  node_type: memory
  type: project
  originSessionId: e2ed3aae-d1fc-43f2-83ae-a7e7c994bc4d
  modified: 2026-12-08T15:20:02.662Z
---

CAD.EXE (started 2026-12-08) from the user's "TECHPE TREK — CAD.EXE, AI ENGINEERING FACTORY" brief. The X post's owner (kenonews) is NEVER named or credited.

- Hook the user asked for: something job-seeking engineers relate to → resume pile (everyone writes AutoCAD/SolidWorks/Revit), one sheet gets "Parametric CAD + AI · 3 projects, checked by code".
- Real engineering in engineering/ (A coupling Ø20→Ø30 by shaft_d only; B house.json → DXF + IFC4 with DXF⇄IFC check that caught the real mm-vs-m door bug; C enclosure v1→v2). validate_all.py → VALIDATION.json, 4/4 negative tests.
- Blocker: Windows Application Control blocks OpenCascade (OCP: build123d/CadQuery/FreeCAD) and ifcopenshell.geom → no STEP. Never bypass; report it. Own IFC extrusion reader instead.
- IfcOpenShell 0.9: wall/slab reps in metres, door/window overall_width/height in project mm; Qto via pset.add_qto.
- Web: Three.js paper desk, Vite :54290, node_modules junction to chalk15/web/node_modules (_shared lacks picomatch). GLBs need flatShading (no normals).
- Honesty: tools free, AI plan paid (Opus 5.5 $4/$20, GPT-6.2 Astra $8/$40 per 1M); own token counts unmeasured; "educational prototype", no FEA.
- Post kit: post/caption.md, post/CAD_EXE_Setup_Guide.docx (scripts/make_guide.py), docs/validation_report.md, DM/CAD__cad-exe.txt ([DRIVE LINK] placeholder).
- Status: 540 preview v1; 1080 render awaits OK. Follows [[master-reel-studio]], [[reel-pipeline]], [[benchmark-repo-studio]].
