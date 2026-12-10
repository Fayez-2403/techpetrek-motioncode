"""Café Mehr assets.  python -P scripts/assets/chai_prep.py <originals/chai> <public/chai>
- chai-cloud.png: the CC0 Irani chai photo cropped to the glass, graded (slate pushed down to espresso, chai kept),
  with an alpha that says how much each grain matters (the Three.js point cloud skips grains below a threshold).
- chai-poster.jpg: the same grade as a still, for reduced motion / no WebGL.
- fort-1914.jpg: the Fort sheet of the 1914 Admiralty chart, as espresso ink on cream (duotone).
- chair-1870.jpg: the Met bentwood side chair, duotone espresso/cream.
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

# --- chai glass
im = Image.open(os.path.join(src, 'irani-chai_amit-kumar-singh_wp-812649c1b0.jpg')).convert('RGB')
im = im.crop((560, 640, 2800, 3330))                     # the glass with a margin of slate
W, H = 380, int(380 * im.height / im.width)
a = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0
lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
mx, mn = a.max(2), a.min(2)
sat = (mx - mn) / np.maximum(mx, 1e-3)
chai = np.clip((sat - 0.22) / 0.25, 0, 1)                 # the orange liquid
glint = np.clip((lum - 0.62) / 0.25, 0, 1)                # rim and glass highlights
yy, xx = np.mgrid[0:H, 0:W]
cx, cy = W * 0.5, H * 0.52
vign = np.clip(1 - (((xx - cx) / (W * 0.62)) ** 2 + ((yy - cy) / (H * 0.6)) ** 2), 0, 1) ** 0.8
# the glass itself: rim ellipse + tapered body (measured on this crop); outside it a glint is the napkin, not glass
rim = ((xx - W * 0.505) / (W * 0.41)) ** 2 + ((yy - H * 0.17) / (H * 0.088)) ** 2 < 1
t = np.clip((yy - H * 0.17) / (H * 0.755), 0, 1)
body = (yy > H * 0.17) & (yy < H * 0.93) & (xx > W * (0.10 + 0.17 * t)) & (xx < W * (0.91 - 0.17 * t))
glass = np.asarray(Image.fromarray(((rim | body) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
keep = np.clip(np.maximum(chai, glint * 0.9) * glass, 0, 1)
# slate -> espresso: darken and warm everything that is not chai or glass
slate = (1 - keep)[..., None]
espresso = np.stack([a[..., 0] * 0.62 + 0.03, a[..., 1] * 0.5 + 0.018, a[..., 2] * 0.38 + 0.01], -1) * 0.62
graded = a * (1 - slate) + espresso * slate
graded = np.clip((graded - 0.02) * 1.08, 0, 1) ** 0.95
soft = np.asarray(Image.fromarray(((rim | body) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
alpha = np.clip(keep * 1.0 + (1 - keep) * 0.88 * np.minimum(lum, 0.06 + 0.5 * soft), 0, 1) * vign
rgba = np.dstack([graded, alpha])
Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').save(os.path.join(out, 'chai-cloud.png'), optimize=True)
bg = np.array([0x1a, 0x11, 0x0c], np.float32) / 255
poster = graded * alpha[..., None] + bg * (1 - alpha[..., None])
Image.fromarray((poster * 255).astype(np.uint8)).resize((W * 2, H * 2), Image.LANCZOS).save(os.path.join(out, 'chai-poster.jpg'), quality=86)
print('cloud', W, H, int((alpha > 0.05).sum()), 'grains')

def duotone(g, dark, light, gamma=1.0):
    g = np.asarray(g.convert('L')).astype(np.float32) / 255.0
    g = g ** gamma
    d, l = np.array(dark, np.float32) / 255, np.array(light, np.float32) / 255
    return Image.fromarray(((d + (l - d) * g[..., None]) * 255).astype(np.uint8))

# --- the Fort, 1914: dark ink on cream
m = Image.open(os.path.join(src, 'port-of-bombay-1914_fort-crop.png'))
m = m.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
duotone(m, (0x2a, 0x1b, 0x13), (0xef, 0xe3, 0xcb), 1.25).save(os.path.join(out, 'fort-1914.jpg'), quality=86)

# --- bentwood side chair, 1870-78 (Met 504): espresso / cream duotone, cropped to the chair
c = Image.open(os.path.join(src, 'met-504_bentwood-side-chair_seymour.jpg'))
c = c.crop((int(c.width * 0.18), int(c.height * 0.08), int(c.width * 0.86), int(c.height * 0.95)))
c = c.resize((int(c.width * 900 / c.height), 900), Image.LANCZOS)
duotone(c, (0x1f, 0x14, 0x0e), (0xe9, 0xdb, 0xbf), 1.6).save(os.path.join(out, 'chair-1870.jpg'), quality=86)
print('ok')
