"""Project B, step 3: read plan.dxf and house.ifc back independently and check they agree; tessellate the IFC to a GLB.
    python -P validate_b.py
Nothing here reads house.json except to name the expected counts; the numbers compared come from the two exported files."""
import os, sys, re, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
from common import load, save, run
import ezdxf
import ifcopenshell, ifcopenshell.util.element as uel
import trimesh

OUT = os.path.join(HERE, 'exports')


def dxf_facts(path):
    doc = ezdxf.readfile(path); msp = doc.modelspace()
    walls = [e for e in msp.query('LWPOLYLINE[layer=="A-WALL"]')]
    arcs = [e for e in msp.query('ARC[layer=="A-DOOR"]')]
    door_w = sorted(round(a.dxf.radius) for a in arcs)
    glaz = [e for e in msp.query('LINE[layer=="A-GLAZ"]')]
    areas = {}
    texts = [t.dxf.text for t in msp.query('TEXT[layer=="A-AREA-IDEN"]')]
    for name, val in zip(texts[0::2], texts[1::2]):
        areas[name] = float(re.sub(r'[^0-9.]', '', val))
    xs = [p[0] for w in walls for p in w.get_points('xy')]; ys = [p[1] for w in walls for p in w.get_points('xy')]
    return dict(wall_segments=len(walls), doors=len(arcs), door_widths=door_w, windows=len(glaz) // 6,
                room_areas=areas, outer_bbox=[round(max(xs) - min(xs)), round(max(ys) - min(ys))], units=doc.units)


def ifc_facts(path):
    f = ifcopenshell.open(path)
    spaces = {s.LongName: uel.get_pset(s, 'Qto_SpaceBaseQuantities').get('NetFloorArea') for s in f.by_type('IfcSpace')}
    doors = sorted(round(d.OverallWidth) for d in f.by_type('IfcDoor'))
    fills = sum(1 for o in f.by_type('IfcOpeningElement') if o.HasFillings)
    return f, dict(schema=f.schema, walls=len(f.by_type('IfcWall')), openings=len(f.by_type('IfcOpeningElement')), filled_openings=fills,
                   doors=len(f.by_type('IfcDoor')), door_widths=doors, windows=len(f.by_type('IfcWindow')), spaces=spaces,
                   slabs=len(f.by_type('IfcSlab')), contained=sum(len(r.RelatedElements) for r in f.by_type('IfcRelContainedInSpatialStructure')))


COLORS = {'IfcWall': (236, 232, 222, 255), 'IfcSlab': (150, 146, 138, 255), 'IfcDoor': (176, 120, 62, 255), 'IfcWindow': (120, 190, 230, 150)}


# Our own reader for IfcExtrudedAreaSolid (the only body type in this file). ifcopenshell.geom cannot be used here: Windows
# Application Control blocks the OpenCascade DLL it loads. Reads: object placement (util.placement, pure numpy), item
# Position, profile outer + inner curves, extrusion direction (+z or -z) and depth.
def _curve(c):
    if c.is_a('IfcIndexedPolyCurve'): P = np.array(c.Points.CoordList, float)
    else: P = np.array([p.Coordinates for p in c.Points], float)
    if np.allclose(P[0], P[-1]): P = P[:-1]
    return P[:, :2]


def _axis(pos):
    m = np.eye(4)
    if pos is None: return m
    z = np.array(pos.Axis.DirectionRatios if pos.Axis else (0, 0, 1), float); x = np.array(pos.RefDirection.DirectionRatios if pos.RefDirection else (1, 0, 0), float)
    z /= np.linalg.norm(z); x = x - z * (x @ z); x /= np.linalg.norm(x); y = np.cross(z, x)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, z, pos.Location.Coordinates; return m


def element_solid(el):
    from manifold3d import Manifold, CrossSection, FillRule
    import ifcopenshell.util.placement as up
    W = up.get_local_placement(el.ObjectPlacement); out = None
    for rep in el.Representation.Representations:
        if rep.RepresentationIdentifier != 'Body': continue
        for it in rep.Items:
            assert it.is_a('IfcExtrudedAreaSolid'), it.is_a()
            sa = it.SweptArea; loops = [_curve(sa.OuterCurve)] + [_curve(c) for c in getattr(sa, 'InnerCurves', None) or []]
            d = np.array(it.ExtrudedDirection.DirectionRatios, float); assert abs(abs(d[2]) - 1) < 1e-9, d
            m = Manifold.extrude(CrossSection(loops, FillRule.EvenOdd), it.Depth)
            if d[2] < 0: m = m.translate((0, 0, -it.Depth))
            T = W @ _axis(it.Position); m = m.transform(T[:3, :4])
            out = m if out is None else out + m
    return out


def ifc_to_glb(f, out):
    from manifold3d import Manifold
    scene = trimesh.Scene(); solids = {}
    for cls in COLORS:
        for el in f.by_type(cls):
            m = element_solid(el)
            if cls == 'IfcWall':
                for rel in el.HasOpenings: m = m - element_solid(rel.RelatedOpeningElement)
            solids[(cls, el.Name)] = m
            mesh = m.to_mesh(); t = trimesh.Trimesh(vertices=np.asarray(mesh.vert_properties)[:, :3] * 0.001, faces=np.asarray(mesh.tri_verts), process=False)
            t.visual.face_colors = COLORS[cls]; name = f"{cls[3:]}_{el.Name}".replace(' ', '_')
            scene.add_geometry(t, node_name=name, geom_name=name)
    scene.export(out); return solids


def main():
    house = load(os.path.join(HERE, 'house.json'))
    with run('B_plan_bim', 'validate') as rec:
        d = dxf_facts(os.path.join(OUT, 'plan.dxf'))
        f, i = ifc_facts(os.path.join(OUT, 'house.ifc'))
        sol = ifc_to_glb(f, os.path.join(OUT, 'house.glb'))
        walls = {k[1]: v for k, v in sol.items() if k[0] == 'IfcWall'}; fills = {k: v for k, v in sol.items() if k[0] in ('IfcDoor', 'IfcWindow')}
        from geom import wall_frame, openings_on
        exp_vol = sum(wall_frame(w)['L'] * w['t'] * house['wall_height'] - sum(o['width'] * o['height'] * w['t'] for o in openings_on(house, w['id'])) for w in house['walls'])
        got_vol = sum(m.volume() for m in walls.values())
        bb = [walls[n].bounding_box() for n in ('W1', 'W3')]
        wn = list(walls); wall_clash = [[wn[a], wn[b], round(((walls[wn[a]] ^ walls[wn[b]]).volume()) / 1e9, 6)] for a in range(len(wn)) for b in range(a + 1, len(wn)) if (walls[wn[a]] ^ walls[wn[b]]).volume() > 1]
        allw = None
        for m in walls.values(): allw = m if allw is None else allw + m
        fill_clash = [[k[1], round((allw ^ m).volume() / 1e9, 6)] for k, m in fills.items() if (allw ^ m).volume() > 1]
        checks = {
            'doors_dxf_eq_ifc': d['doors'] == i['doors'] == len(house['doors']),
            'door_widths_dxf_eq_ifc': d['door_widths'] == i['door_widths'],
            'windows_dxf_eq_ifc': d['windows'] == i['windows'] == len(house['windows']),
            'every_opening_filled': i['filled_openings'] == i['openings'] == len(house['doors']) + len(house['windows']),
            'room_areas_dxf_eq_ifc': all(abs(d['room_areas'][k] - round(v, 2)) < 0.005 for k, v in i['spaces'].items()),
            'outer_footprint_mm': d['outer_bbox'],
            'ifc_long_wall_length_mm': [round(b[3] - b[0], 2) for b in bb],
            'footprint_dxf_eq_ifc': all(abs((b[3] - b[0]) - d['outer_bbox'][0]) < 1 for b in bb),
            'ifc_wall_height_mm': round(bb[0][5] - bb[0][2], 2), 'wall_height_ok': abs((bb[0][5] - bb[0][2]) - house['wall_height']) < 1,
            'wall_volume_m3_ifc': round(got_vol / 1e9, 4), 'wall_volume_m3_hand': round(exp_vol / 1e9, 4), 'wall_volume_match': abs(got_vol - exp_vol) / exp_vol < 1e-4,
            'wall_wall_clash': wall_clash, 'no_wall_clash': not wall_clash,
            'door_window_vs_wall_clash_m3': fill_clash, 'no_filling_clash': not fill_clash,
            'all_solids_manifold': all(str(m.status()).endswith('NoError') for m in sol.values()),
            'dxf_units_mm': d['units'] == 4,
            'total_room_area_m2': round(sum(i['spaces'].values()), 2),
        }
        checks['all_pass'] = all(v for k, v in checks.items() if isinstance(v, bool))
        rep = dict(dxf=d, ifc=i, glb='exports/house.glb', glb_parts=len(sol), glb_note='IFC read back with our own IfcExtrudedAreaSolid reader (ifcopenshell.geom blocked by Application Control)', checks=checks)
        save(os.path.join(OUT, 'validation_b.json'), rep); rec['all_pass'] = checks['all_pass']
    print(json.dumps(checks, indent=1)); print(rep['glb_parts'], 'solids in house.glb')


if __name__ == '__main__':
    main()
