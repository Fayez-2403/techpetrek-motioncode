"""Turn the downloaded NASA / ESA files (projects/_dl_space_mominun, read only) into the textures and plates the page uses.
    python -I scripts/prep_assets.py            (user site-packages are added below for numpy / Pillow / OpenCV)
Writes web/public/tex/*  (Earth maps, Milky Way, real star list) and web/public/img/* (the photo plates). Nothing is
generated: every pixel comes from the source files listed in docs/asset_manifest.csv; we only resize, mask and tone-map.
"""
import json, os, site, sys
sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import exr_zip   # OpenCV on this machine is built without OpenEXR
Image.MAX_IMAGE_PIXELS = None

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, '..', '_dl_space_mominun')
TEX = os.path.join(ROOT, 'web', 'public', 'tex')
IMG = os.path.join(ROOT, 'web', 'public', 'img')
os.makedirs(TEX, exist_ok=True); os.makedirs(IMG, exist_ok=True)
src = lambda f: os.path.join(SRC, f)


def done(p):
    print('wrote', os.path.relpath(p, ROOT), Image.open(p).size)


# 1. Day map: NASA Blue Marble Next Generation, December 2004, topography (flat ocean), 21600 -> 8192 (WebGL limit).
day_p = os.path.join(TEX, 'day.jpg')
if not os.path.exists(day_p):
    im = Image.open(src('world.topo.200412.3x21600x10800.jpg')).convert('RGB')
    day = im.resize((8192, 4096), Image.LANCZOS); day.save(day_p, quality=92); done(day_p)
    # 2. Ocean mask from the same map: BMNG paints open water one flat navy (2, 5, 20).
    a = np.asarray(day.resize((4096, 2048), Image.BILINEAR)).astype(np.int16)
    ocean = ((a[..., 2] > a[..., 0] + 8) & (a[..., 2] > a[..., 1] + 6) & (a[..., 0] < 40)).astype(np.uint8) * 255
    ocean = cv2.GaussianBlur(ocean, (5, 5), 0)
    Image.fromarray(ocean).save(os.path.join(TEX, 'ocean.png')); done(os.path.join(TEX, 'ocean.png'))

# 3. City lights: NASA Black Marble 2016. The map also shows dim bluish land and ice; lights are where red beats blue.
li_p = os.path.join(TEX, 'lights.jpg')
if not os.path.exists(li_p):
    bm = np.asarray(Image.open(src('BlackMarble_2016_3km.jpg')).convert('RGB').resize((8192, 4096), Image.LANCZOS)).astype(np.float32)
    L = np.clip((bm[..., 0] - 0.5 * bm[..., 2] - 4.0) / 165.0, 0, 1)           # linear, unclipped city cores
    Image.fromarray((L * 255).astype(np.uint8)).save(li_p, quality=92); done(li_p)

# 4. Clouds: NASA Blue Marble (2002) cloud_combined_2048, the largest copy NASA still serves.
cl_p = os.path.join(TEX, 'clouds.jpg')
if not os.path.exists(cl_p):
    Image.open(src('cloud_combined_2048.jpg')).convert('L').save(cl_p, quality=94); done(cl_p)

# 5. Sky: NASA SVS Deep Star Maps 2020 (equatorial, equirectangular). Milky Way glow tone-mapped to sRGB; the stars are
#    taken out of the star map as points (position, brightness, colour) so they draw sharp at any size.
mw_p = os.path.join(TEX, 'milkyway.jpg')
if not os.path.exists(mw_p):
    mw = exr_zip.read(src('milkyway_2020_4k.exr'))[0][..., ::-1]    # B,G,R -> R,G,B
    m = mw.mean(-1); lo, hi = np.percentile(m, 35), np.percentile(m, 99.8)   # drop the sky floor, keep the band
    mw = np.clip((np.maximum(mw, 0) - lo) / (hi - lo), 0, None)
    mw = (1 - np.exp(-mw * 1.8)) ** (1 / 2.2)            # soft shoulder, then sRGB
    Image.fromarray((mw * 255).astype(np.uint8)).save(mw_p, quality=93); done(mw_p)
st_p = os.path.join(TEX, 'stars.json')
if not os.path.exists(st_p):
    sm = exr_zip.read(src('starmap_2020_4k.exr'))[0][..., ::-1]
    lum = sm.mean(-1); h, w = lum.shape
    # a star is a point well above its own neighbourhood (the Milky Way band is bright everywhere, so use local contrast)
    contrast = lum - cv2.GaussianBlur(lum, (0, 0), 3.0)
    peak = (lum == cv2.dilate(lum, np.ones((3, 3), np.uint8))) & (contrast > np.percentile(contrast, 99.0))
    ys, xs = np.nonzero(peak); v = contrast[ys, xs]; order = np.argsort(-v)[:7000]
    ys, xs, v = ys[order], xs[order], v[order]
    col = sm[ys, xs] / np.maximum(sm[ys, xs].max(-1, keepdims=True), 1e-6)
    ref = np.percentile(v, 99.5)
    stars = [[round((x + .5) / w, 5), round((y + .5) / h, 5), round(float(min(vv / ref, 4.0)), 4),
              round(float(c[0]), 3), round(float(c[1]), 3), round(float(c[2]), 3)] for x, y, vv, c in zip(xs, ys, v, col)]
    json.dump({'source': 'NASA SVS 4851 starmap_2020_4k.exr (equatorial)', 'stars': stars}, open(st_p, 'w'))
    print('wrote', os.path.relpath(st_p, ROOT), len(stars), 'stars')

# 6. Photo plates (JPEG, sRGB). Only resized; never retouched.
plates = {
    'earthrise.jpg': ('earthrise_as08-14-2383.jpg', None),
    'saturn.jpg': ('saturn_PIA17474.jpg', None),
    'pillars.jpg': ('webb_weic2216b_pillars_full.jpg', None),
    'm51.jpg': ('hubble_heic0506a_m51.jpg', 5200),
    'deepfield.jpg': ('webb_weic2209a_first_deep_field.jpg', 3600),
}
for out, (f, wmax) in plates.items():
    p = os.path.join(IMG, out)
    if os.path.exists(p): continue
    im = Image.open(src(f)).convert('RGB')
    if wmax and im.width > wmax: im = im.resize((wmax, round(im.height * wmax / im.width)), Image.LANCZOS)
    im.save(p, quality=93); done(p)
