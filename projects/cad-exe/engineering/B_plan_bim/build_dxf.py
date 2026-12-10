"""Project B, step 1: house.json -> plan.dxf (ezdxf, R2010, millimetres) + plan.png (ezdxf drawing add-on render).
    python -P build_dxf.py"""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
from common import load, save, run
from geom import wall_frame, at, openings_on, solid_segments, rect, room_area_m2
import ezdxf
from ezdxf import units

OUT = os.path.join(HERE, 'exports'); os.makedirs(OUT, exist_ok=True)


def main():
    house = load(os.path.join(HERE, 'house.json'))
    with run('B_plan_bim', 'build_dxf') as rec:
        doc = ezdxf.new('R2010', setup=True); doc.units = units.MM
        for name, color in (('A-WALL', 7), ('A-DOOR', 3), ('A-GLAZ', 4), ('A-AREA-IDEN', 2), ('A-ANNO-DIMS', 1)):
            doc.layers.add(name, color=color)
        msp = doc.modelspace(); counts = dict(wall_segments=0, doors=0, windows=0, rooms=0)
        for w in house['walls']:
            f = wall_frame(w)
            for s0, s1 in solid_segments(house, w):
                pts = rect(f, s0, s1, f['t'] / 2)
                msp.add_lwpolyline(pts, close=True, dxfattribs={'layer': 'A-WALL'})
                h = msp.add_hatch(color=8, dxfattribs={'layer': 'A-WALL'}); h.paths.add_polyline_path(pts, is_closed=True)
                counts['wall_segments'] += 1
            for o in openings_on(house, w['id']):
                s0, s1 = o['at'], o['at'] + o['width']; half = f['t'] / 2
                if o['type'] == 'window':
                    for n in (-half, -half / 3, half / 3, half):
                        msp.add_line(at(f, s0, n), at(f, s1, n), dxfattribs={'layer': 'A-GLAZ'})
                    msp.add_line(at(f, s0, -half), at(f, s0, half), dxfattribs={'layer': 'A-GLAZ'})
                    msp.add_line(at(f, s1, -half), at(f, s1, half), dxfattribs={'layer': 'A-GLAZ'})
                    counts['windows'] += 1
                else:   # door: leaf at 90 degrees from the hinge + a quarter-circle swing
                    side = 1 if o.get('swing') == 'in' else -1   # 'in' = along the wall normal (+n)
                    hinge = at(f, s0, side * half); tip = (hinge[0] + f['nx'] * side * o['width'], hinge[1] + f['ny'] * side * o['width'])
                    msp.add_line(hinge, tip, dxfattribs={'layer': 'A-DOOR'})
                    a_leaf = math.degrees(math.atan2(tip[1] - hinge[1], tip[0] - hinge[0])); a_wall = f['angle']
                    a0, a1 = sorted([a_leaf, a_wall]) if abs(a_leaf - a_wall) <= 180 else sorted([a_leaf, a_wall])[::-1]
                    msp.add_arc(hinge, o['width'], a0, a1, dxfattribs={'layer': 'A-DOOR'})
                    counts['doors'] += 1
        for r in house['rooms']:
            cx, cy = (r['x0'] + r['x1']) / 2 + r.get('label_dx', 0), (r['y0'] + r['y1']) / 2
            msp.add_text(r['name'], height=220, dxfattribs={'layer': 'A-AREA-IDEN'}).set_placement((cx, cy + 160), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
            msp.add_text(f"{room_area_m2(r):.2f} m²", height=160, dxfattribs={'layer': 'A-AREA-IDEN'}).set_placement((cx, cy - 200), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
            counts['rooms'] += 1
        # overall dimensions (outside faces) + one room dimension
        msp.add_linear_dim(base=(0, -900), p1=(-115, -115), p2=(9115, -115), dimstyle='EZDXF', override={'dimtxt': 200, 'dimasz': 150, 'dimlfac': 1, 'dimdec': 0}, dxfattribs={'layer': 'A-ANNO-DIMS'}).render()
        msp.add_linear_dim(base=(-900, 0), p1=(-115, -115), p2=(-115, 7115), angle=90, dimstyle='EZDXF', override={'dimtxt': 200, 'dimasz': 150, 'dimlfac': 1, 'dimdec': 0}, dxfattribs={'layer': 'A-ANNO-DIMS'}).render()
        msp.add_linear_dim(base=(0, 7800), p1=(115, 6885), p2=(4942.5, 6885), dimstyle='EZDXF', override={'dimtxt': 200, 'dimasz': 150, 'dimlfac': 1, 'dimdec': 0}, dxfattribs={'layer': 'A-ANNO-DIMS'}).render()
        path = os.path.join(OUT, 'plan.dxf'); doc.saveas(path)
        audit = ezdxf.readfile(path).audit()
        rec.update(counts); rec['audit_errors'] = len(audit.errors); rec['audit_fixes'] = len(audit.fixes)
        save(os.path.join(OUT, 'dxf_report.json'), dict(counts, audit_errors=len(audit.errors), audit_fixes=len(audit.fixes),
                                                        dxfversion=doc.dxfversion, units='mm'))
        # the real ezdxf render (drawing add-on, matplotlib backend)
        from ezdxf.addons.drawing import matplotlib as dm
        from ezdxf.addons.drawing.config import Configuration, ColorPolicy
        dm.qsave(ezdxf.readfile(path).modelspace(), os.path.join(OUT, 'plan.png'), bg='#F4F1E8', dpi=220, config=Configuration(color_policy=ColorPolicy.BLACK))
    print(counts, 'audit errors', rec['audit_errors'])


if __name__ == '__main__':
    main()
