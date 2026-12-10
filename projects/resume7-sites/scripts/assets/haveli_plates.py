# Haveli Sarang (site `haveli`): tone the plates to the house palette and split the hero arcade into two layers.
#   python -P scripts/assets/haveli_plates.py <originals_dir> <out_dir> [<preview_dir>]
# Hero: Jose Varghese's photograph of the arcade at Sisodia Rani ka Bagh, Jaipur (CC0). The painted arcade (wall,
# cusped arches, columns, parapet) is cut out with GrabCut from fixed geometric seeds; the garden behind it is filled
# under the arcade with a push-pull pyramid so the two layers can slide past each other for parallax.
# Toning: a gradient map in the house colours (oxblood shadow, sandstone mid, limestone light) with a little of the
# original colour kept; the garden layer gets a lifted, softer tone so the arcade reads in front of it.
# Writes arch_bg.webp, arch_fg.webp (RGBA), reg_rooms.webp, reg_court.webp, reg_kitchen.webp.
import sys, os
import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
prev = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(out, exist_ok=True)
if prev: os.makedirs(prev, exist_ok=True)

def hexf(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255.0
# gradient-map stops (RGB): ink-oxblood shadow -> oxblood -> sandstone -> warm sand -> limestone paper
STOPS = [(0.00, hexf('#2a1512')), (0.20, hexf('#5c231c')), (0.42, hexf('#94603f')),
         (0.66, hexf('#c9a57a')), (0.86, hexf('#e9d8b8')), (1.00, hexf('#f7eedb'))]

# the garden seen through the arches: paler, cooler stone haze (aerial perspective), so the arcade reads in front
STOPS_FAR = [(0.00, hexf('#4b4337')), (0.34, hexf('#857a66')), (0.66, hexf('#c8bba0')), (0.88, hexf('#e6dcc6')), (1.00, hexf('#f5eedf'))]

def gradmap(lum, stops=STOPS):
    xs = np.array([s[0] for s in stops], np.float32); cs = np.stack([s[1] for s in stops])
    out_ = np.zeros(lum.shape + (3,), np.float32)
    for c in range(3): out_[..., c] = np.interp(lum, xs, cs[:, c])
    return out_

def tone(rgb, keep=0.18, lift=0.0, contrast=1.0, gamma=1.0, stops=STOPS):
    """rgb float 0..1 -> house tone. keep = share of the original colour (warmed) mixed back in."""
    lum = 0.30 * rgb[..., 0] + 0.56 * rgb[..., 1] + 0.14 * rgb[..., 2]
    lum = np.clip((lum - 0.5) * contrast + 0.5, 0, 1) ** gamma
    lum = lift + (1 - lift) * lum
    g = gradmap(lum, stops)
    warm = rgb * np.array([1.04, 0.97, 0.86], np.float32)
    return np.clip(g * (1 - keep) + warm * keep, 0, 1)

def rgbf(path, width=None):
    im = cv2.imread(path, cv2.IMREAD_COLOR)
    if width: im = cv2.resize(im, (width, round(im.shape[0] * width / im.shape[1])), interpolation=cv2.INTER_AREA)
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0

def save_webp(arr, path, q=84):
    a = np.clip(arr * 255 + 0.5, 0, 255).astype(np.uint8)
    Image.fromarray(a).save(path, 'WEBP', quality=q, method=6)
    print('wrote', path, a.shape, os.path.getsize(path) // 1024, 'KB')

# ---------------------------------------------------------------- hero arcade
W = 2400
hero = rgbf(os.path.join(src, 'raw_sisodia_arches.jpeg'), W)
H = hero.shape[0]
# segmentation at 1400 px wide, seeds in normalised coordinates of the frame
sw = 1400; sh = round(H * sw / W)
small8 = cv2.resize((hero * 255).astype(np.uint8), (sw, sh), interpolation=cv2.INTER_AREA)
small8 = cv2.cvtColor(small8, cv2.COLOR_RGB2BGR)
mask = np.full((sh, sw), cv2.GC_PR_FGD, np.uint8)
def rect(m, x0, y0, x1, y1, v):
    m[round(y0 * sh):round(y1 * sh), round(x0 * sw):round(x1 * sw)] = v
# probable background: the three openings
for r in [(0.085, 0.26, 0.322, 0.925), (0.37, 0.23, 0.65, 0.925), (0.698, 0.26, 0.932, 0.925)]:
    rect(mask, *r, cv2.GC_PR_BGD)
# sure foreground: wall band, parapet, piers and columns, frame edges
for r in [(0, 0, 1, 0.19), (0, 0.935, 1, 1), (0.338, 0.60, 0.368, 0.935), (0.327, 0.535, 0.374, 0.60), (0.652, 0.60, 0.684, 0.935), (0.644, 0.535, 0.696, 0.60),
          (0, 0.56, 0.082, 0.935), (0.932, 0.56, 1, 0.935), (0.315, 0, 0.38, 0.47), (0.648, 0, 0.71, 0.47),
          (0, 0, 0.03, 1), (0.982, 0, 1, 1)]:
    rect(mask, *r, cv2.GC_FGD)
# sure background: well inside each opening (sky, hills, garden)
for r in [(0.15, 0.36, 0.29, 0.88), (0.11, 0.58, 0.31, 0.90), (0.42, 0.30, 0.61, 0.89), (0.39, 0.58, 0.64, 0.905),
          (0.75, 0.38, 0.90, 0.88), (0.715, 0.58, 0.92, 0.90)]:
    rect(mask, *r, cv2.GC_BGD)
bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(small8, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1.0, 0.0).astype(np.float32)
# tidy: drop small islands on either side
def keep_big(m, minarea):
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    k = np.zeros(n, np.float32); k[1:] = st[1:, cv2.CC_STAT_AREA] >= minarea
    return k[lab]
fg = keep_big(fg, 1500)
fg = 1 - keep_big(1 - fg, 400)
# upsample with a soft edge (about 1.5 px at full size), then pull the edge a hair inward to avoid a garden halo
fgu = cv2.resize(fg, (W, H), interpolation=cv2.INTER_LINEAR)
fgu = cv2.GaussianBlur(fgu, (0, 0), 1.6)
alpha = np.clip((fgu - 0.42) / 0.30, 0, 1)

# background fill under the arcade: push-pull (pyramid of alpha-weighted averages)
def push_pull(img, w):
    levels = []
    cur, cw = img * w[..., None], w.copy()
    while min(cur.shape[:2]) > 8:
        levels.append((cur, cw))
        cur = cv2.pyrDown(cur); cw = cv2.pyrDown(cw)
    fill = cur / np.maximum(cw[..., None], 1e-4)
    for c, w_ in reversed(levels):
        up = cv2.resize(fill, (c.shape[1], c.shape[0]), interpolation=cv2.INTER_LINEAR)
        ww = np.clip(w_ * 4, 0, 1)[..., None]
        fill = (c / np.maximum(w_[..., None], 1e-4)) * ww + up * (1 - ww)
    return fill
bgw = (1 - cv2.dilate(alpha, np.ones((9, 9), np.uint8))).astype(np.float32)   # trust only clean garden pixels
bg_fill = push_pull(hero, bgw)
bg = hero * bgw[..., None] + bg_fill * (1 - bgw[..., None])

# tone: the arcade warm and firm; the garden lifted and softened (it is 40 m away in morning haze)
fg_t = tone(hero, keep=0.10, contrast=1.04, gamma=0.82)
bg_t = tone(cv2.GaussianBlur(bg, (0, 0), 1.1), keep=0.07, lift=0.22, contrast=0.86, gamma=0.85, stops=STOPS_FAR)
save_webp(bg_t, os.path.join(out, 'arch_bg.webp'), 82)
save_webp(np.dstack([fg_t, alpha]), os.path.join(out, 'arch_fg.webp'), 86)
if prev:
    comp = bg_t * (1 - alpha[..., None]) + fg_t * alpha[..., None]
    cv2.imwrite(os.path.join(prev, 'hv_comp.jpg'), cv2.cvtColor((cv2.resize(comp, (1400, sh)) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR))
    chk = np.where(alpha[..., None] > 0.5, fg_t, np.array([0.1, 0.6, 0.9], np.float32))
    cv2.imwrite(os.path.join(prev, 'hv_mask.jpg'), cv2.cvtColor((cv2.resize(chk, (1400, sh)) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR))

# ---------------------------------------------------------------- register plates (4:5, toned)
def crop45(img, cy=0.5, cx=0.5):
    h, w = img.shape[:2]
    if w / h > 0.8: nw = round(h * 0.8); x0 = int(np.clip(cx * w - nw / 2, 0, w - nw)); return img[:, x0:x0 + nw]
    nh = round(w / 0.8); y0 = int(np.clip(cy * h - nh / 2, 0, h - nh)); return img[y0:y0 + nh]
for name, f, cy, keep, gam in [('reg_rooms', 'raw_window_aravalli.jpeg', 0.45, 0.20, 0.95), ('reg_court', 'raw_bagore_court.jpg', 0.55, 0.16, 0.58),
                               ('reg_kitchen', 'raw_spices_mortar.jpeg', 0.5, 0.30, 0.95)]:
    im = crop45(rgbf(os.path.join(src, f)), cy)
    im = cv2.resize(im, (1000, 1250), interpolation=cv2.INTER_AREA)
    save_webp(tone(im, keep=keep, contrast=1.04, gamma=gam), os.path.join(out, name + '.webp'), 84)
