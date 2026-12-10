"""Copies the chosen Pexels photos (Pexels License) into assets/licensed and cuts each to a 1188x2112 JPEG (9:16 with
10 % room for the push-in) at its focus point, into public/img/<group>_<id>.jpg.   python scripts/prep_images.py"""
import json, pathlib, shutil, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageOps
R = pathlib.Path(__file__).resolve().parents[1]
DL = R.parent / '_dl_pexels_tawakkul'
# group -> [(pexels id, focus x 0..1, focus y 0..1)], in montage order
PICK = {
 'success': [(3364025, .5, .5), (2410769, .45, .5), (584179, .42, .5), (8093032, .55, .5), (15712479, .4, .5),
             (30769221, .62, .5), (2438189, .35, .5), (8646889, .4, .5), (4618595, .3, .5)],
 'peace':   [(16130589, .5, .5), (24713006, .5, .5), (28640154, .5, .5), (14024555, .45, .5), (19533133, .5, .5),
             (16837430, .5, .5), (28640147, .5, .5), (32093989, .55, .5), (18552412, .5, .5), (35091112, .5, .5)],
 'wisdom':  [(2233399, .5, .5), (18517005, .45, .5), (38433158, .5, .5), (18447674, .55, .5), (14020769, .5, .5),
             (32290329, .5, .5), (16514942, .5, .5), (38355083, .5, .5), (37186781, .5, .5)],
 'happy':   [(1000445, .5, .5), (40059814, .5, .5), (1129615, .5, .5), (16731353, .5, .5), (20464674, .5, .5),
             (1694649, .5, .5), (1228396, .5, .5)],
}
out = []
for g, items in PICK.items():
    for pid, fx, fy in items:
        src = DL / f'{g}_{pid}.jpg'
        lic = R / 'assets/licensed' / f'pexels_{pid}.jpg'
        if not lic.exists(): shutil.copy2(src, lic)
        im = ImageOps.fit(Image.open(src).convert('RGB'), (1188, 2112), Image.LANCZOS, centering=(fx, fy))
        name = f'{g}_{pid}.jpg'; im.save(R / 'public/img' / name, quality=90)
        out.append({'group': g, 'pexels': pid, 'img': f'img/{name}', 'focus': [fx, fy],
                    'page': f'https://www.pexels.com/photo/{pid}/'})
json.dump(out, open(R / 'assets/licensed/photos.json', 'w'), indent=1)
print(len(out), 'photos ->', 'public/img')
