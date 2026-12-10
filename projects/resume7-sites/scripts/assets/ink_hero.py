# Ghat Notes (site `ink`): derive the hero's ink proof, wash and brush-arrival map from William Daniell's
# "Bramha and Nursingdara Ghat, Varanasi" (1788-89, Yale Center for British Art, CC0 via Wikimedia Commons).
#   python -P scripts/assets/ink_hero.py <painting.jpg> <out_dir> [<preview.png>]
# Writes (all registered to the same artboard, painting scaled 1.125x -> 2160 px wide):
#   ink_hero_line.png    L   2160xH  line density (XDoG, two scales, specks removed), 255 = full ink
#   ink_hero_soft.png    RGB 1080xH/2  R = bled (wet) line, G = wash density, B = low-frequency noise (ragged
#                        edges for the reserve the page computes around the live headline)
#   ink_hero_arrival.png RGB 1080xH/2  R = line arrival, G = wash arrival, B = paper grain   (0..255 clock)
import sys, os
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
preview = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(14)            # fixed seed: the same map every run

im = cv2.imread(src, cv2.IMREAD_COLOR)
SCALE = 1.125
g8 = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
g8 = cv2.resize(g8, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_CUBIC)
H, W = g8.shape

# --- paper normalisation: divide by a local "brightest paper" estimate so the old sheet's tone and vignette vanish
lum = g8.astype(np.float32) / 255.0
paper = cv2.dilate(cv2.GaussianBlur(lum, (0, 0), 3), np.ones((41, 41), np.uint8))
paper = cv2.GaussianBlur(paper, (0, 0), 40)
norm = np.clip(lum / np.maximum(paper, 1e-3), 0, 1)

# --- line proof: XDoG on a denoised copy, a firm contour pass plus a lighter detail pass
den = cv2.fastNlMeansDenoising(g8, None, h=7, templateWindowSize=7, searchWindowSize=21)
cl = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(6, 6)).apply(den)
g = cl.astype(np.float32) / 255.0

def xdog(g, sigma, k=1.6, tau=0.99, eps=0.0, phi=150):
    a = cv2.GaussianBlur(g, (0, 0), sigma)
    b = cv2.GaussianBlur(g, (0, 0), sigma * k)
    d = a - tau * b
    return 1.0 - np.where(d >= eps, 1.0, 1.0 + np.tanh(phi * (d - eps))).clip(0, 1)   # ink density

def clean(ink, minarea, thr=0.35):
    m = (ink > thr).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros(n, np.float32)
    keep[1:] = st[1:, cv2.CC_STAT_AREA] >= minarea
    km = cv2.dilate(keep[lab], np.ones((3, 3), np.uint8))
    return ink * km

contour = clean(xdog(g, 1.6, tau=0.99, phi=140), 60)
detail = clean(xdog(g, 1.05, tau=0.993, phi=170), 45)
line = np.maximum(contour, detail * 0.72)

# remove the pencilled inscription at the top centre of the sheet (title + signature, not part of the view)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u, v = xx / W, yy / H
inscr = ((u > 0.36) & (u < 0.70) & (v < 0.085)).astype(np.float32)
line *= 1 - cv2.GaussianBlur(inscr, (0, 0), 6)

# --- wash: tone density from the normalised painting, edge-preserving smoothing + soft banding like pooled washes
wash = 1.0 - norm
wash = cv2.bilateralFilter(wash.astype(np.float32), 9, 0.08, 7)
wash = np.clip((wash - 0.05) / 0.62, 0, 1) ** 0.9
bands = np.round(wash * 6) / 6
wash = 0.55 * wash + 0.45 * cv2.GaussianBlur(bands.astype(np.float32), (0, 0), 1.6)
wash *= 1 - cv2.GaussianBlur(inscr, (0, 0), 10)

# --- low-res fields (half size): smooth noise helpers
h2, w2 = H // 2, W // 2
def fbm(h, w, scales, seed):
    r = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32); tot = 0
    for s, amp in scales:
        n = r.random((max(2, h // s), max(2, w // s))).astype(np.float32)
        acc += amp * cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); tot += amp
    return acc / tot
low = fbm(h2, w2, [(90, 1.0), (40, 0.5), (16, 0.25)], 3) - 0.5
Y2, X2 = np.mgrid[0:h2, 0:w2].astype(np.float32)
U2, V2 = X2 / w2, Y2 / h2
aspect = w2 / h2

# --- brush arrival map: a few broad overlapping strokes; each pixel records when the brush reaches it.
# (x0, y0) -> (x1, y1) in artboard fractions, half-width, start, duration (fractions of the line clock)
strokes = [
    ((-0.04, 0.80), (1.04, 0.77), 0.13, 0.00, 0.42),   # the ghat platforms and waterline, left to right
    ((0.30, 0.95), (0.62, 0.40), 0.11, 0.06, 0.34),    # up through the two sails
    ((1.04, 0.60), (-0.04, 0.64), 0.14, 0.14, 0.46),   # steps and lower houses, back right to left
    ((-0.04, 0.95), (1.04, 0.94), 0.08, 0.24, 0.38),   # the river
    ((0.42, 0.78), (1.04, 0.26), 0.16, 0.30, 0.42),    # the long stair and the right-hand terraces
    ((-0.04, 0.34), (1.04, 0.38), 0.19, 0.46, 0.44),   # towers and trees
    ((-0.04, 0.10), (1.04, 0.14), 0.13, 0.62, 0.36),   # roofline and sky
]
# bristles: fine streaks across the stroke (stable grain), so the advancing edge breaks into hairs
bristle_tab = rng.random(4096).astype(np.float32)
def bristle(d):   # d in pixels across the stroke -> 0..1 streak noise, period ~3-9 px
    i = (d * 0.33) % 4096
    i0 = np.floor(i).astype(int); f = i - i0
    a = bristle_tab[i0 % 4096]; b = bristle_tab[(i0 + 1) % 4096]
    fine = a + (b - a) * (f * f * (3 - 2 * f))
    return 0.6 * fine + 0.4 * (0.5 + 0.5 * np.sin(d * 0.21 + 1.3) * np.sin(d * 0.057))
arr = np.full((h2, w2), 1.0, np.float32)
for (x0, y0), (x1, y1), hw, st, du in strokes:
    dx, dy = (x1 - x0) * aspect, (y1 - y0)
    L = np.hypot(dx, dy); tx, ty = dx / L, dy / L
    px, py = (U2 - x0) * aspect, (V2 - y0)
    s = (px * tx + py * ty) / L                       # 0..1 along the stroke
    d = (-px * ty + py * tx)                          # across, in artboard heights
    dpx = d * h2
    edge = hw * (1 + 0.22 * (bristle(dpx * 0.15 + 900) - 0.5) + 0.35 * low)   # ragged sides
    inside = np.abs(d) < edge
    s_eff = s + 0.075 * (bristle(dpx) - 0.5) + 0.06 * low + 0.05 * (np.abs(d) / hw) ** 2
    t = st + du * np.clip(s_eff, 0, 1.08)
    arr = np.where(inside & (t < arr), t, arr)
arr = np.clip(arr, 0, 1)
wash_arr = np.clip(0.18 + 0.78 * cv2.GaussianBlur(arr, (0, 0), 9) + 0.10 * low, 0, 1)

reserve = np.clip(low + 0.5, 0, 1)   # the page reserves paper around the live type itself (shader uBox)

# --- paper grain for wash granulation
grain = fbm(h2, w2, [(3, 1.0), (7, 0.6), (18, 0.4)], 9)

bleed = cv2.GaussianBlur(line, (0, 0), 2.4)
bleed = np.clip(bleed * 2.1, 0, 1)
sm = lambda a: cv2.resize(a, (w2, h2), interpolation=cv2.INTER_AREA)
to8 = lambda a: np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(out, 'ink_hero_line.png'), to8(line), [cv2.IMWRITE_PNG_COMPRESSION, 9])
soft = np.dstack([to8(reserve), to8(sm(wash)), to8(sm(bleed))])   # BGR order on disk -> R=bleed G=wash B=noise
cv2.imwrite(os.path.join(out, 'ink_hero_soft.png'), soft, [cv2.IMWRITE_PNG_COMPRESSION, 9])
arrv = np.dstack([to8(grain), to8(wash_arr), to8(arr)])            # R=line arrival G=wash arrival B=grain
cv2.imwrite(os.path.join(out, 'ink_hero_arrival.png'), arrv, [cv2.IMWRITE_PNG_COMPRESSION, 9])
print('artboard', W, H, 'half', w2, h2)

if preview:   # finished state on paper, to judge the proof
    pap = np.array([226, 236, 243], np.float32) / 255  # BGR of #f3ece2
    r_up = np.ones((H, W), np.float32); w_up = cv2.resize(wash, (W, H)) if wash.shape != (H, W) else wash
    a_w = np.clip(w_up * 0.62 * r_up, 0, 1)[..., None]
    a_l = np.clip(line * (0.25 + 0.75 * r_up), 0, 1)[..., None]
    washc = np.array([60, 66, 74], np.float32) / 255; inkc = np.array([22, 24, 28], np.float32) / 255
    img = pap * (1 - a_w) + washc * a_w
    img = img * (1 - a_l) + inkc * a_l
    cv2.imwrite(preview, to8(img))
