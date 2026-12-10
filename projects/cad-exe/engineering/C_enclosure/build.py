"""Project C: parametric electronics enclosure (base + press-fit lid with a lip) around a FICTIONAL board, built with Manifold.
    python -P build.py params_v1.json   -> exports/v1/ (base.stl, lid.stl, board.stl, assembly GLB + 3MF, exploded GLB, report.json)
Same kernel note as Project A: Windows Application Control blocks OpenCascade here, so no STEP; Manifold solids are watertight meshes.
Every clearance below is OUR design value (rule of thumb for FDM printing), not a standard. Connector and component boxes are
simplified envelopes: check them against the real datasheets. Educational prototype."""
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import load, save, run
from manifold3d import Manifold
import trimesh

SEG = 64
cyl = lambda r, h, x, y, z0, seg=SEG: Manifold.cylinder(h, r, circular_segments=seg).translate((x, y, z0))
box = lambda x0, y0, z0, x1, y1, z1: Manifold.cube((x1 - x0, y1 - y0, z1 - z0)).translate((x0, y0, z0))


def rbox(x0, y0, x1, y1, z0, h, r):
    """Box with vertical edges rounded to r (hull of four cylinders)."""
    r = max(r, 0.05)
    cs = [cyl(r, h, x, y, z0) for x in (x0 + r, x1 - r) for y in (y0 + r, y1 - r)]
    return Manifold.batch_hull(cs)


def build(p):
    B = p['board']; g = p['board_gap']; t = p['wall']; fl = p['floor']; R = p['corner_r']
    ix0, iy0, ix1, iy1 = -g, -g, B['w'] + g, B['d'] + g                       # interior (board frame: board corner at 0,0)
    ih = p['standoff_h'] + B['t'] + p['comp_h'] + p['top_clear']               # interior height
    zb = fl + p['standoff_h']; ztop = zb + B['t']                              # board bottom / top
    H = fl + ih                                                                # base outer height (lid sits on top)
    ri = max(R - t, 0.5)
    base = rbox(ix0 - t, iy0 - t, ix1 + t, iy1 + t, 0, H, R) - rbox(ix0, iy0, ix1, iy1, fl, ih + 1, ri)
    hx = [B['hole_inset'], B['w'] - B['hole_inset']]; hy = [B['hole_inset'], B['d'] - B['hole_inset']]
    holes = [(x, y) for x in hx for y in hy]
    for x, y in holes:
        base += cyl(p['standoff_od'] / 2, p['standoff_h'] + 0.01, x, y, fl - 0.01)
        base -= cyl(p['insert_hole_d'] / 2, p['standoff_h'] - 0.8, x, y, zb - (p['standoff_h'] - 0.8) + 0.01)
    board = box(0, 0, zb, B['w'], B['d'], ztop)
    for x, y in holes: board -= cyl(B['hole_d'] / 2, B['t'] + 2, x, y, zb - 1)
    # lid: plate on the walls + a lip ring inside them
    lc = p['lip_clear']
    lid = rbox(ix0 - t, iy0 - t, ix1 + t, iy1 + t, H, p['lid_t'], R)
    lip_o = rbox(ix0 + lc, iy0 + lc, ix1 - lc, iy1 - lc, H - p['lip_h'], p['lip_h'] + 0.01, max(ri - lc, 0.3))
    lip_i = rbox(ix0 + lc + p['lip_t'], iy0 + lc + p['lip_t'], ix1 - lc - p['lip_t'], iy1 - lc - p['lip_t'], H - p['lip_h'] - 1, p['lip_h'] + 2, 0.3)
    lid += lip_o - lip_i
    comps, paths, cuts = {}, {}, []
    lid_top = H + p['lid_t']
    for c in p['components']:
        if c['kind'] == 'connector':
            sgn = -1 if c['wall'] == '-x' else 1
            xf = c['x'] + sgn * c['overhang']                                          # connector front face x
            xa, xb = sorted([xf, xf - sgn * c['w']])
            comps[c['id']] = box(xa, c['y'] - c['d'] / 2, ztop, xb, c['y'] + c['d'] / 2, ztop + c['h'])
            zc = ztop + c['h'] / 2; cc = p['cut_clear']
            wx0, wx1 = sorted([xf - sgn * 0.5, (ix0 - t - 1) if sgn < 0 else (ix1 + t + 1)])
            if 'round_cut_d' in c:
                cut = Manifold.cylinder(wx1 - wx0, c['round_cut_d'] / 2 + cc, circular_segments=SEG).rotate((0, 90, 0)).translate((wx0, c['y'], zc))
                plug = Manifold.cylinder(wx1 - wx0 + 20, c['round_cut_d'] / 2, circular_segments=SEG).rotate((0, 90, 0)).translate((min(wx0, wx0 - 10), c['y'], zc))
            else:
                cut = box(wx0, c['y'] - c['d'] / 2 - cc, zc - c['h'] / 2 - cc, wx1, c['y'] + c['d'] / 2 + cc, zc + c['h'] / 2 + cc)
                plug = box(wx0 - (10 if sgn < 0 else 0), c['y'] - c['d'] / 2, zc - c['h'] / 2, wx1 + (10 if sgn > 0 else 0), c['y'] + c['d'] / 2, zc + c['h'] / 2)
            base -= cut; paths[c['id']] = plug
            cuts.append(dict(id=c['id'], wall=c['wall'], body_mm=[c['d'], c['h']] if 'round_cut_d' not in c else [c['round_cut_d']],
                             cut_mm=[round(c['d'] + 2 * cc, 2), round(c['h'] + 2 * cc, 2)] if 'round_cut_d' not in c else [round(c['round_cut_d'] + 2 * cc, 2)], clearance_per_side=cc))
        elif c['kind'] == 'led':
            comps[c['id']] = cyl(c['dia'] / 2, c['h'], c['x'], c['y'], ztop)
            lid -= cyl(c['lid_hole_d'] / 2, p['lid_t'] + 2, c['x'], c['y'], H - 1)
            paths[c['id']] = cyl(c['dia'] / 2, lid_top + 5 - (ztop + c['h']), c['x'], c['y'], ztop + c['h'])          # line of sight
        elif c['kind'] == 'button':
            body = box(c['x'] - c['w'] / 2, c['y'] - c['d'] / 2, ztop, c['x'] + c['w'] / 2, c['y'] + c['d'] / 2, ztop + c['h'])
            cap = cyl(c['cap_d'] / 2, lid_top + 1.0 - (ztop + c['h']), c['x'], c['y'], ztop + c['h'])
            comps[c['id']] = body + cap
            lid -= cyl(c['lid_hole_d'] / 2, p['lid_t'] + 2, c['x'], c['y'], H - 1)
            paths[c['id']] = cap
        else:
            comps[c['id']] = box(c['x'] - c['w'] / 2, c['y'] - c['d'] / 2, ztop, c['x'] + c['w'] / 2, c['y'] + c['d'] / 2, ztop + c['h'])
    if p.get('vents'):
        v = p['vents']
        for k in range(v['n']):
            x = v['cx'] + (k - (v['n'] - 1) / 2) * v['pitch']
            lid -= rbox(x - v['slot_w'] / 2, v['cy'] - v['slot_l'] / 2, x + v['slot_w'] / 2, v['cy'] + v['slot_l'] / 2, H - 1, p['lid_t'] + 2, v['slot_w'] / 2 - 0.01)
    derived = dict(outer_mm=[round(ix1 - ix0 + 2 * t, 2), round(iy1 - iy0 + 2 * t, 2), round(lid_top, 2)], interior_mm=[ix1 - ix0, iy1 - iy0, round(ih, 2)],
                   base_h=round(H, 2), board_top_z=round(ztop, 2), holes=holes, cuts=cuts)
    return dict(base=base, lid=lid, board=board, **comps), paths, derived


def tm(m):
    mesh = m.to_mesh(); return trimesh.Trimesh(vertices=np.asarray(mesh.vert_properties)[:, :3], faces=np.asarray(mesh.tri_verts), process=False)


def wall_measured(base, z, x_mid, y_mid):
    """Measure wall thickness on a slice at height z: distance from outer to inner loop along the two mid-lines."""
    loops = [np.asarray(l) for l in base.slice(z).to_polygons()]
    def along(axis, c):
        pts = []
        for l in loops:
            a, b = l, np.roll(l, -1, axis=0)
            for p0, p1 in zip(a, b):
                q0, q1 = p0[1 - axis] - c, p1[1 - axis] - c
                if q0 == q1 or q0 * q1 > 0: continue
                s = q0 / (q0 - q1); pts.append(p0[axis] + s * (p1[axis] - p0[axis]))
        pts = sorted(pts); return round(pts[1] - pts[0], 3), round(pts[-1] - pts[-2], 3)
    return dict(x_walls=along(0, y_mid), y_walls=along(1, x_mid))


def main():
    pfile = sys.argv[1]; p = load(pfile); tag = p['rev']
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exports', tag); os.makedirs(out, exist_ok=True)
    with run('C_enclosure', 'build', params=os.path.basename(pfile), kernel='manifold3d') as rec:
        parts, paths, der = build(p)
        rep = dict(params=p, derived=der, parts={}, checks={})
        scene, exploded = trimesh.Scene(), trimesh.Scene()
        for n, m in parts.items():
            t = tm(m); bb = m.bounding_box()
            rep['parts'][n] = dict(status=str(m.status()).split('.')[-1], watertight=bool(t.is_watertight), genus=int(m.genus()),
                                   volume_mm3=round(m.volume(), 1), bbox_mm=[round(bb[3 + i] - bb[i], 2) for i in range(3)])
            if n in ('base', 'lid', 'board'): t.export(os.path.join(out, f'{n}.stl'))
            scene.add_geometry(t, node_name=n, geom_name=n)
            te = t.copy(); te.apply_translation((0, 0, 2 * p['explode'] if n == 'lid' else (0 if n == 'base' else p['explode'])))
            exploded.add_geometry(te, node_name=n, geom_name=n)
        scene.export(os.path.join(out, f'enclosure_{tag}.glb')); exploded.export(os.path.join(out, f'enclosure_{tag}_exploded.glb'))
        # print plate: base as built, lid flipped (plate face down) and placed beside the base, both on z = 0
        lid_p = parts['lid'].rotate((180, 0, 0)); lb = lid_p.bounding_box(); bb0 = parts['base'].bounding_box()
        lid_p = lid_p.translate((bb0[3] + 10 - lb[0], bb0[1] - lb[1], -lb[2]))
        pr = trimesh.Scene(); pr.add_geometry(tm(parts['base']), node_name='base'); pr.add_geometry(tm(lid_p), node_name='lid_flipped')
        pr.export(os.path.join(out, f'enclosure_{tag}_print.3mf'))
        names = list(parts); clash = []
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                v = (parts[names[i]] ^ parts[names[j]]).volume()
                if v > 1e-3: clash.append([names[i], names[j], round(v, 4)])
        c = rep['checks']; c['interference_pairs'] = clash
        c['clear_paths'] = {k: round(sum((m ^ parts[q]).volume() for q in ('base', 'lid', 'board')), 4) for k, m in paths.items()}   # plug path / sight line / cap through lid
        c['clear_paths_ok'] = all(v < 1e-3 for v in c['clear_paths'].values())
        B = p['board']; c['wall_measured'] = wall_measured(parts['base'], p['floor'] + 1.0, B['w'] / 2, B['d'] / 2 + 6)
        c['wall_ok'] = all(abs(v - p['wall']) < 0.02 for pair in c['wall_measured'].values() for v in pair)
        hb = [np.asarray(l) for l in parts['board'].slice(der['board_top_z'] - B['t'] / 2).to_polygons()]
        centres = sorted([tuple(np.round(l.mean(axis=0), 2)) for l in hb if np.ptp(l[:, 0]) < B['hole_d'] + 0.1])
        c['board_hole_centres'] = centres; c['holes_on_standoffs'] = sorted(tuple(np.round(h, 2)) for h in der['holes']) == centres
        c['lid_lip_gap'] = p['lip_clear']; c['lid_rests_on_walls'] = round(parts['lid'].bounding_box()[2] , 2) == round(der['base_h'] - p['lip_h'], 2)
        c['all_manifold'] = all(v['status'] == 'NoError' and v['watertight'] for v in rep['parts'].values())
        c['print_volume_cm3'] = round((parts['base'].volume() + parts['lid'].volume()) / 1000, 2)
        c['all_pass'] = not clash and c['clear_paths_ok'] and c['wall_ok'] and c['holes_on_standoffs'] and c['all_manifold']
        save(os.path.join(out, 'report.json'), rep)
        rec.update(outputs=out, interference_pairs=len(clash), all_pass=c['all_pass'])
    print(json.dumps(dict(derived={k: v for k, v in der.items() if k != 'holes'}, checks=rep['checks']), indent=1))


if __name__ == '__main__':
    main()
