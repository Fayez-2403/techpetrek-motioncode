"""Independent re-read of every exported file + negative tests (each detector must FAIL on a deliberately broken model).
    python -P validate_all.py      -> VALIDATION.json
This does not trust the build reports: it opens the files on disk again with trimesh / ezdxf / ifcopenshell."""
import os, sys, json, glob, importlib.util
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from common import load, save, run
import trimesh, ezdxf, ifcopenshell


def mod(path, name):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec)
    sys.path.insert(0, os.path.dirname(path)); spec.loader.exec_module(m); return m


def mesh_file(p):
    g = trimesh.load(p, force='scene') if not p.endswith('.stl') else trimesh.Scene([trimesh.load(p)])
    geoms = list(g.geometry.values())
    return dict(file=os.path.relpath(p, HERE).replace('\\', '/'), bytes=os.path.getsize(p), meshes=len(geoms),
                tris=int(sum(len(m.faces) for m in geoms)), watertight=all(m.is_watertight for m in geoms),
                bbox_mm=[round(float(x), 2) for x in (g.bounds[1] - g.bounds[0])])


def main():
    out = {'files': [], 'reports': {}, 'negative_tests': {}}
    with run('ALL', 'validate_all') as rec:
        for p in sorted(glob.glob(os.path.join(HERE, '*', 'exports', '**', '*.*'), recursive=True)):
            ext = p.rsplit('.', 1)[-1].lower()
            if ext in ('stl', '3mf', 'glb'):
                r = mesh_file(p)
                if 'house.glb' in p: r['bbox_m'] = r.pop('bbox_mm'); r['watertight_note'] = 'per-element solids (doors have glass panels)'
                out['files'].append(r)
            elif ext == 'dxf':
                d = ezdxf.readfile(p); a = d.audit()
                out['files'].append(dict(file=os.path.relpath(p, HERE).replace('\\', '/'), bytes=os.path.getsize(p), dxfversion=d.dxfversion,
                                         entities=len(d.modelspace()), audit_errors=len(a.errors), layers=sorted(l.dxf.name for l in d.layers)))
            elif ext == 'ifc':
                f = ifcopenshell.open(p)
                out['files'].append(dict(file=os.path.relpath(p, HERE).replace('\\', '/'), bytes=os.path.getsize(p), schema=f.schema,
                                         entities=len(list(f)), **{c: len(f.by_type(c)) for c in ('IfcWall', 'IfcDoor', 'IfcWindow', 'IfcSpace', 'IfcSlab', 'IfcOpeningElement')}))
        for rp in sorted(glob.glob(os.path.join(HERE, '*', 'exports', '**', '*report.json'), recursive=True)) + glob.glob(os.path.join(HERE, 'B_plan_bim', 'exports', 'validation_b.json')):
            r = load(rp); out['reports'][os.path.relpath(rp, HERE).replace('\\', '/')] = r.get('checks', {k: v for k, v in r.items() if k != 'params'})

        # ---- negative tests ----
        A = mod(os.path.join(HERE, 'A_coupling', 'build.py'), 'A_build')
        parts, _ = A.build(load(os.path.join(HERE, 'A_coupling', 'params_d20.json')))
        ok = (parts['bolt_1'] ^ parts['hub_left']).volume()
        bad = (parts['bolt_1'].translate((1.5, 0, 0)) ^ parts['hub_left']).volume()
        out['negative_tests']['A_bolt_shifted_1.5mm_into_hole_wall'] = dict(good_mm3=round(ok, 4), broken_mm3=round(bad, 2), detected=ok < 1e-3 < bad)

        C = mod(os.path.join(HERE, 'C_enclosure', 'build.py'), 'C_build')
        pc = load(os.path.join(HERE, 'C_enclosure', 'params_v1.json')); pc['cut_clear'] = -0.3
        parts, paths, _ = C.build(pc)
        bad = (paths['usb_c'] ^ parts['base']).volume()
        out['negative_tests']['C_usb_cut_0.3mm_too_small'] = dict(broken_mm3=round(bad, 2), detected=bad > 1e-3)
        pc = load(os.path.join(HERE, 'C_enclosure', 'params_v1.json')); pc['lip_clear'] = -0.2
        parts, _, _ = C.build(pc)
        bad = (parts['lid'] ^ parts['base']).volume()
        out['negative_tests']['C_lid_lip_0.2mm_oversize'] = dict(broken_mm3=round(bad, 2), detected=bad > 1e-3)

        Bv = mod(os.path.join(HERE, 'B_plan_bim', 'validate_b.py'), 'B_val')
        d = Bv.dxf_facts(os.path.join(HERE, 'B_plan_bim', 'exports', 'plan.dxf'))
        _, i = Bv.ifc_facts(os.path.join(HERE, 'B_plan_bim', 'exports', 'house.ifc'))
        i['spaces'] = dict(i['spaces']); k0 = next(iter(i['spaces'])); i['spaces'][k0] += 0.5
        same = all(abs(d['room_areas'][k] - round(v, 2)) < 0.005 for k, v in i['spaces'].items())
        out['negative_tests']['B_ifc_area_tampered_+0.5m2'] = dict(room=k0, detected=not same)

        out['summary'] = dict(files=len(out['files']),
                              mesh_files_watertight=all(f.get('watertight', True) for f in out['files'] if 'house.glb' not in f['file']),
                              dxf_audit_errors=sum(f.get('audit_errors', 0) for f in out['files']),
                              reports_all_pass=all(v.get('all_pass', v.get('all_manifold', True)) for v in out['reports'].values()),
                              negative_tests_detected=all(t['detected'] for t in out['negative_tests'].values()))
        save(os.path.join(HERE, 'VALIDATION.json'), out); rec.update(out['summary'])
    print(json.dumps(out['summary'], indent=1)); print(json.dumps(out['negative_tests'], indent=1))


if __name__ == '__main__':
    main()
