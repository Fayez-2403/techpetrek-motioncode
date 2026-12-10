# CAD.EXE validation report (8 Dec 2026)

All three projects are **educational prototypes**. No FEA, strength, fatigue or print test was done.
Source of every number: `engineering/VALIDATION.json` (from `engineering/validate_all.py`) and `engineering/runs.jsonl` (27 timed runs).

## Summary
| Check | Result |
|---|---|
| Files checked | 49 |
| Mesh files watertight | yes, all |
| DXF audit errors | 0 |
| Per-project reports | all pass |
| Negative tests (broken on purpose) | 4 of 4 detected |

## A: shaft coupling Ø20 → Ø30 (only `shaft_d` changes)
| | Ø20 | Ø30 |
|---|---|---|
| Bore measured on a slice (128-gon) | 19.994 mm | 29.991 mm |
| Hub OD measured | 40.0 | 60.0 |
| Bolt holes (4, PCD r) | 6.6 mm @ r30 (M6) | 9.0 mm @ r45 (M8) |
| Interference pairs | 0 | 0 |
| Key radial clearance | 0.3 | 0.3 |
| Bolt edge distance | 6.7 | 10.5 |
Standards values (ISO 286-2 H7, DIN 6885-1, ISO 273, ISO 4017/4032) compared in `docs/standards_check.md`: 10/10 match. H7 and DIN rows come from secondary tables.
Proportions (hub 2d × 1.5d, flange 4d, PCD 3d) and the bolt rule are ours, not a standard.

## B: DXF plan → IFC BIM (one `house.json`)
| | DXF | IFC |
|---|---|---|
| Doors / windows | 4 / 6 | 4 / 6 |
| Rooms / spaces | 4 | 4 (NetFloorArea via Qto) |
| Walls | 17 segments | 7 IfcWall, 10 openings, 1 slab |
| Version / units | R2010 (AC1024), mm | IFC4, mm |
Wall volume from IFC geometry 23.8223 m³ = hand calculation. No door/window clash with walls.
**Real AI mistake caught:** first build had door bodies 10× too small (IfcOpenShell API takes project units, mm; the script passed metres). The check failed, the script was fixed and re-run.

## C: enclosure v1 → v2
| | v1 | v2 |
|---|---|---|
| Outer size | 76 × 56 × 24.6 mm | 86.8 × 61.8 × 25.6 mm |
| Interference pairs | 0 | 0 |
| Plug / sight paths clear | yes (0 mm³) | yes (0 mm³) |
| Wall measured on a slice | 2.0 | 2.4 |
| Holes on standoffs, lid rests on walls | yes | yes |
v2 is our design change; no physical test done. Connector sizes are simplified envelopes.

## Negative tests
| Break | Overlap found | Detected |
|---|---|---|
| A bolt shifted 1.5 mm into the hole wall | 65.81 mm³ | yes |
| C USB cut 0.3 mm too small | 14.04 mm³ | yes |
| C lid lip 0.2 mm oversize | 148.14 mm³ | yes |
| B IFC area tampered +0.5 m² (Living + Dining) | mismatch | yes |

## Blockers (honest)
- Windows Application Control blocks the OpenCascade DLL (OCP), so build123d, CadQuery and FreeCAD scripts did not run here and **no STEP files** were made. We did not bypass the policy. Outputs are STL / 3MF / GLB / DXF / IFC.
- `ifcopenshell.geom` is blocked by the same policy. The IFC was read back with our own extrusion reader (`validate_b.py`).
- Blender / Bonsai not installed: the IFC was not opened in Bonsai (the reel shows the real Bonsai extension page only).
- GPT-6.2 Astra was not used. The scripts were written with a Claude subscription plan; token counts are not visible there, so no per-project AI cost is quoted. Published API prices are listed in the guide.
