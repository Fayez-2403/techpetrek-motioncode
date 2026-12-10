"""Copy the real CAD exports into web/public and write the printed sheets (code, params, check output) FROM the real files,
so every line the reel shows traces to engineering/. Re-run after any engineering change.
    python -P scripts/prep_web.py"""
import json, os, re, shutil, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]; E = ROOT / 'engineering'; P = ROOT / 'web' / 'public'
(P / 'models').mkdir(parents=True, exist_ok=True); (P / 'sheets').mkdir(exist_ok=True); (P / 'shots').mkdir(exist_ok=True)
for src, dst in [('A_coupling/exports/d20/coupling_d20.glb', 'coupling_d20.glb'), ('A_coupling/exports/d30/coupling_d30.glb', 'coupling_d30.glb'),
                 ('B_plan_bim/exports/house.glb', 'house.glb'), ('C_enclosure/exports/v1/enclosure_v1.glb', 'enclosure_v1.glb'),
                 ('C_enclosure/exports/v2/enclosure_v2.glb', 'enclosure_v2.glb')]:
    shutil.copy(E / src, P / 'models' / dst)
shutil.copy(E / 'B_plan_bim/exports/plan.png', P / 'sheets' / 'plan.png')
# GitHub cards: the repo name + branch row + top files (left 880 x 360 px), mid-tones darkened a little so the lit white page holds its text
from PIL import ImageOps
for k in ('freecad', 'build123d', 'openscad', 'ifcopenshell', 'cadquery', 'ezdxf', 'manifold'):
    g = Image.open(ROOT / f'assets/screenshots/{k}.png').convert('RGB').crop((0, 172, 880, 532))
    ImageOps.autocontrast(g, cutoff=1).point(lambda v: int(255 * (v / 255) ** 1.35)).save(P / f'shots/{k}.jpg', quality=92)
Image.open(ROOT / 'assets/screenshots/bonsai.png').convert('RGB').crop((0, 372, 1280, 1080)).save(P / 'shots/bonsai.jpg', quality=92)

src = (E / 'A_coupling/build.py').read_text(encoding='utf-8').splitlines()
pick = lambda pat: next(i for i, l in enumerate(src) if re.search(pat, l))
a = pick(r'^H7 = '); b = pick(r'^BOLT = ') + 2
d0 = pick(r'^def derive'); d1 = pick(r'^def build') + 4
code = src[a:b] + [''] + src[d0:d0 + 5] + [''] + src[d1 - 4:d1]
lines = {'A_code': code}
lines['A_params'] = (E / 'A_coupling/params_d20.json').read_text(encoding='utf-8').splitlines()
rep = lambda p: json.loads((E / p).read_text(encoding='utf-8'))
runs = [json.loads(l) for l in (E / 'runs.jsonl').read_text(encoding='utf-8').splitlines() if l.strip()]
last = lambda proj, step, key=None: [r for r in runs if r.get('project') == proj and r.get('step') == step and (key is None or r.get('params') == key)][-1]
for tag in ('d20', 'd30'):
    r = rep(f'A_coupling/exports/{tag}/report.json'); c, d = r['checks'], r['derived']; run = last('A_coupling', 'build', f'params_{tag}.json')
    lines[f'A_run_{tag}'] = [f'$ python build.py params_{tag}.json', f"[A_coupling/build] OK in {run['seconds']} s",
                             f"bore      {d['bore_fit']}  limits {d['bore_limits_mm'][0]:.3f}-{d['bore_limits_mm'][1]:.3f}",
                             f"key       {d['key']}  (DIN 6885-1)", f"bolts     {d['bolt']}  holes {d['bolt_hole']} (ISO 273)",
                             f"hub OD    {d['hub_od']:g}   flange {d['flange_od']:g}   PCD {d['pcd']:g}",
                             f"interference pairs: {len(c['interference_pairs'])}", f"all manifold: {str(c['all_manifold']).lower()}"]
vb = rep('B_plan_bim/exports/validation_b.json'); ck = vb['checks']
lines['B_run'] = ['$ python validate_b.py', '[B_plan_bim/validate] OK',
                  f"doors  dxf {vb['dxf']['doors']}  ifc {vb['ifc']['doors']}   windows {vb['dxf']['windows']} / {vb['ifc']['windows']}",
                  *[f"{k:16s} dxf {vb['dxf']['room_areas'][k]:6.2f}  ifc {v:6.2f} m2" for k, v in vb['ifc']['spaces'].items()],
                  f"wall volume  {ck['wall_volume_m3_ifc']} m3 = hand {ck['wall_volume_m3_hand']}", f"all pass: {str(ck['all_pass']).lower()}"]
lines['B_bug'] = ['IfcDoor "Main door"', '  OverallWidth   1000 mm', '  body width       99 mm   <- 10x small',
                  'cause: add_door_representation takes mm,', '       the script passed metres']
for v in ('v1', 'v2'):
    r = rep(f'C_enclosure/exports/{v}/report.json'); c, d = r['checks'], r['derived']
    lines[f'C_run_{v}'] = [f'$ python build.py params_{v}.json', f"outer {d['outer_mm'][0]:g} x {d['outer_mm'][1]:g} x {d['outer_mm'][2]:g} mm",
                           f"walls measured {c['wall_measured']['x_walls'][0]} mm", *[f"path {k:9s} clear ({v2} mm3)" for k, v2 in c['clear_paths'].items()],
                           f"interference pairs: {len(c['interference_pairs'])}", f"all pass: {str(c['all_pass']).lower()}"]
p1, p2 = rep('C_enclosure/params_v1.json'), rep('C_enclosure/params_v2.json')
diff = [f"board   {p1['board']['w']:g} x {p1['board']['d']:g}  ->  {p2['board']['w']:g} x {p2['board']['d']:g}",
        f"wall    {p1['wall']}  ->  {p2['wall']}", f"standoff {p1['standoff_h']}  ->  {p2['standoff_h']}",
        f"+ {[c['id'] for c in p2['components'] if c['id'] not in {x['id'] for x in p1['components']}]}",
        f"+ vents x {p2['vents']['n']}"]
lines['C_diff'] = ['params_v1.json -> params_v2.json', *diff]
neg = json.loads((E / 'VALIDATION.json').read_text(encoding='utf-8'))['negative_tests']
lines['neg'] = ['negative tests (broken on purpose):', *[f"{k[:34]:34s} {'caught' if v['detected'] else 'MISSED'}" for k, v in neg.items()]]
(P / 'sheets' / 'text.json').write_text(json.dumps(lines, ensure_ascii=False, indent=1), encoding='utf-8')
print({k: len(v) for k, v in lines.items()})

# plan.png -> plan mm: the black wall hatch spans the outer faces (-115..9115, -115..7115 mm); measure it in pixels
import numpy as np
from scipy.ndimage import binary_erosion
im = np.asarray(Image.open(P / 'sheets' / 'plan.png').convert('L')); dark = binary_erosion(im < 60, np.ones((7, 7)))   # walls only (dim lines are 1-2 px)
rows, cols = np.where(dark.any(1))[0], np.where(dark.any(0))[0]
x0, x1, y0, y1 = int(cols.min()) - 3, int(cols.max()) + 3, int(rows.min()) - 3, int(rows.max()) + 3   # undo the 7x7 erosion
pm = dict(img_w=im.shape[1], img_h=im.shape[0], px=[x0, y0, x1, y1], mm=[-115, 7115, 9115, -115],
          note='pixel box of the outer wall faces; mm box = [x_left, y_top, x_right, y_bottom] in plan mm (y up)')
(P / 'sheets' / 'plan_map.json').write_text(json.dumps(pm, indent=1)); print('plan map', pm['px'], im.shape, (x1 - x0) / (y1 - y0), 9230 / 7230)
