"""Project A: parametric rigid flanged shaft coupling, built with Manifold (manifold3d, the mesh-CSG kernel OpenSCAD can use).
    python -P build.py params_d20.json      -> exports/d20/  (STL per part, 3MF + GLB assembly, exploded GLB, report.json)
Why Manifold and not build123d/CadQuery/FreeCAD: on this PC Windows Application Control blocks the OpenCascade DLL (OCP),
so B-rep kernels cannot load. Consequence: no STEP export from here (STEP needs a B-rep kernel). Manifold guarantees
watertight (manifold) solids; circles are 128-gon approximations.

Educational prototype. Our own proportions (hub 2d x 1.5d, flange 4d x 0.5d, PCD 3d) are NOT a design standard. The bore fit
(ISO 286 H7), keys (DIN 6885-1 form A) and bolt clearance holes (ISO 273 medium) use the published values in the tables.
Torque, shear, bearing and fatigue are NOT checked here: engineering review is required before any manufacture."""
import os, sys, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import load, save, run
from manifold3d import Manifold
import trimesh

SEG = 128
H7 = [((10, 18), (0, 0.018)), ((18, 30), (0, 0.021)), ((30, 50), (0, 0.025))]                     # ISO 286-2, mm
KEYS = [((12, 17), (5, 5, 3.0, 2.3)), ((17, 22), (6, 6, 3.5, 2.8)), ((22, 30), (8, 7, 4.0, 3.3)), ((30, 38), (10, 8, 5.0, 3.3))]  # DIN 6885-1: b, h, t1, t2
BOLT = {'M6': dict(d=6, hole=6.6, k=4.0, s=10.0, m=5.2), 'M8': dict(d=8, hole=9.0, k=5.3, s=13.0, m=6.8),   # ISO 273 medium hole,
        'M10': dict(d=10, hole=11.0, k=6.4, s=16.0, m=8.4)}                                                # ISO 4017 k/s, ISO 4032 m


def pick(table, d):
    for (lo, hi), v in table:
        if lo < d <= hi: return v
    raise ValueError(f'no table row for d={d}')


cyl = lambda r, h, z0=0.0, x=0.0, y=0.0, seg=SEG: Manifold.cylinder(h, r, circular_segments=seg).translate((x, y, z0))
box = lambda sx, sy, sz, x, y, z0: Manifold.cube((sx, sy, sz)).translate((x - sx / 2, y - sy / 2, z0))   # centred in x/y, base at z0


def hexagon(s, h, z0, x, y):
    e = s / math.cos(math.radians(30))
    return Manifold.cylinder(h, e / 2, circular_segments=6).rotate((0, 0, 30)).translate((x, y, z0))


def derive(p):
    """Our sizing rules (not a standard): bolt size from the shaft, explode gap for the film. Only shaft_d differs between d20 and d30."""
    d = p['shaft_d']; p = dict(p)
    p.setdefault('bolt_size', 'M6' if d <= 24 else 'M8' if d <= 36 else 'M10'); p.setdefault('explode_gap', round(1.9 * d, 1))
    return p


def build(p):
    p = derive(p); d = p['shaft_d']; L = 1.5 * d; Dh = 2 * d; Df = 4 * d; tf = 0.5 * d; pcd = 3 * d
    b, h, t1, t2 = pick(KEYS, d); tol = pick(H7, d); bt = BOLT[p['bolt_size']]
    sp_d = 1.6 * d; sp_h = p['spigot_depth']; sp_c = p['spigot_clearance']; key_len = round(L - 0.2 * d)
    angles = [2 * math.pi * k / p['bolt_count'] + math.pi / p['bolt_count'] for k in range(p['bolt_count'])]
    bolt_xy = [(pcd / 2 * math.cos(a), pcd / 2 * math.sin(a)) for a in angles]

    def hub(side):
        z0 = -L if side < 0 else 0.0
        body = cyl(Dh / 2, L, z0) + cyl(Df / 2, tf, -tf if side < 0 else 0.0)
        if side < 0: body -= cyl((sp_d + sp_c) / 2, sp_h + sp_c + 0.01, -(sp_h + sp_c))     # recess
        else: body += cyl(sp_d / 2, sp_h, -sp_h)                                             # spigot
        zb = -L - sp_h - 2; hb = 2 * L + 2 * sp_h + 4
        body -= cyl(d / 2, hb, zb)                                                           # bore, nominal d
        body -= box(b, d / 2 + t2, hb, 0, (d / 2 + t2) / 2, zb)                              # hub keyway (t2 above the bore)
        for x, y in bolt_xy: body -= cyl(bt['hole'] / 2, 2 * tf + 2, -tf - 1, x, y, 48)
        return body

    kz = lambda side: (-L + 0.1 * d) if side < 0 else (0.1 * d)
    def shaft(side):
        z0 = -p['shaft_len'] - 0.5 if side < 0 else 0.5
        return cyl(d / 2, p['shaft_len'], z0) - box(b, 10, key_len, 0, d / 2 - t1 + 5, kz(side))      # keyseat t1 deep

    key = lambda side: box(b, h, key_len, 0, d / 2 - t1 + h / 2, kz(side))

    parts = {'hub_left': hub(-1), 'hub_right': hub(1), 'shaft_left': shaft(-1), 'shaft_right': shaft(1), 'key_left': key(-1), 'key_right': key(1)}
    for k, (x, y) in enumerate(bolt_xy):
        parts[f'bolt_{k + 1}'] = cyl(bt['d'] / 2, 2 * tf + bt['m'] + 2.0, -tf, x, y, 48) + hexagon(bt['s'], bt['k'], -tf - bt['k'], x, y)
        parts[f'nut_{k + 1}'] = hexagon(bt['s'], bt['m'], tf, x, y) - cyl(bt['d'] / 2, bt['m'] + 2, tf - 1, x, y, 48)
    derived = dict(hub_od=Dh, hub_len=L, flange_od=Df, flange_t=tf, pcd=pcd, spigot_d=sp_d, key=f'{b}x{h}', key_len=key_len,
                   keyway_shaft_t1=t1, keyway_hub_t2=t2, bore_fit=f"{d:g} {p['bore_fit']}", bore_limits_mm=[round(d + tol[0], 3), round(d + tol[1], 3)],
                   bolt=f"{p['bolt_count']} x {p['bolt_size']}", bolt_hole=bt['hole'])
    return parts, derived


def loops_at(m, z):
    return [np.asarray(l) for l in m.slice(z).to_polygons()]


def tm(m):
    mesh = m.to_mesh(); return trimesh.Trimesh(vertices=np.asarray(mesh.vert_properties)[:, :3], faces=np.asarray(mesh.tri_verts), process=False)


def main():
    pfile = sys.argv[1]; p = derive(load(pfile)); tag = f"d{int(p['shaft_d'])}"
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exports', tag); os.makedirs(out, exist_ok=True)
    with run('A_coupling', 'build', params=os.path.basename(pfile), kernel='manifold3d') as rec:
        parts, der = build(p); d = p['shaft_d']
        report = {'params': p, 'derived': der, 'kernel': 'manifold3d (mesh CSG, 128-gon circles)', 'parts': {}, 'checks': {}}
        scene, exploded = trimesh.Scene(), trimesh.Scene()
        gap = p['explode_gap']
        shift = lambda n: (-1 if n.endswith('left') else 1) * gap * (1.6 if n.startswith('shaft') else 1.0) if ('left' in n or 'right' in n) else 0
        for n, m in parts.items():
            t = tm(m); bb = m.bounding_box()
            report['parts'][n] = dict(status=str(m.status()).split('.')[-1], watertight=bool(t.is_watertight), genus=int(m.genus()),
                                      volume_mm3=round(m.volume(), 2), bbox_mm=[round(bb[3 + i] - bb[i], 3) for i in range(3)])
            t.export(os.path.join(out, f'{n}.stl'))
            scene.add_geometry(t, node_name=n, geom_name=n)
            te = t.copy(); dz = shift(n)
            if n.startswith('bolt'): dz = -gap * 0.9
            if n.startswith('nut'): dz = gap * 0.9
            te.apply_translation((0, 0, dz)); exploded.add_geometry(te, node_name=n, geom_name=n)
        scene.export(os.path.join(out, f'coupling_{tag}.glb')); exploded.export(os.path.join(out, f'coupling_{tag}_exploded.glb'))
        scene.export(os.path.join(out, f'coupling_{tag}.3mf'))
        # ---- checks measured on the solids ----
        mid = [l for l in loops_at(parts['hub_left'], -0.75 * der['hub_len'])]
        r_all = [np.hypot(l[:, 0], l[:, 1]) for l in mid]
        report['checks']['bore_measured_d'] = round(2 * min(r.min() for r in r_all), 3)
        report['checks']['hub_od_measured'] = round(2 * max(r.max() for r in r_all), 3)
        holes = []
        for l in loops_at(parts['hub_left'], -0.5 * der['flange_t']):
            c = l.mean(axis=0); rr = np.hypot(l[:, 0] - c[0], l[:, 1] - c[1])
            if 1 < np.hypot(*c) and rr.max() < d / 2: holes.append(dict(center_r=round(float(np.hypot(*c)), 3), d=round(float(2 * rr.max()), 3)))
        report['checks']['bolt_holes_measured'] = holes
        names = list(parts); clash = []
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                v = (parts[names[i]] ^ parts[names[j]]).volume()
                if v > 1e-3: clash.append([names[i], names[j], round(v, 4)])
        report['checks']['interference_pairs'] = clash
        report['checks']['all_manifold'] = all(v['status'] == 'NoError' and v['watertight'] for v in report['parts'].values())
        report['checks']['key_radial_clearance'] = round(der['keyway_shaft_t1'] + der['keyway_hub_t2'] - float(der['key'].split('x')[1]), 3)
        report['checks']['bolt_edge_distance'] = round(der['flange_od'] / 2 - der['pcd'] / 2 - der['bolt_hole'] / 2, 3)
        report['checks']['bolt_head_to_hub_clearance'] = round(der['pcd'] / 2 - BOLT[p['bolt_size']]['s'] / math.cos(math.radians(30)) / 2 - der['hub_od'] / 2, 3)
        save(os.path.join(out, 'report.json'), report)
        rec['outputs'] = out; rec['interference_pairs'] = len(clash); rec['all_manifold'] = report['checks']['all_manifold']
    print(json.dumps({'derived': der, 'checks': report['checks']}, indent=1))


if __name__ == '__main__':
    main()
