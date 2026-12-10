# Ghat Notes (site `ink`): ink line proofs for the scroll drawing (boats) and the hover plate (kettles).
#   python -P scripts/assets/ink_proofs.py boats   <photo.jpg> <out.png>
#   python -P scripts/assets/ink_proofs.py kettles <photo.jpg> <out_color.webp> <out_ink.webp>
# The proofs are XDoG (difference-of-Gaussians with a soft threshold) on a denoised copy of each photograph,
# with tiny specks removed by connected-component area. Nothing is drawn by hand or generated.
import sys
import cv2
import numpy as np

PAPER = np.array([220, 234, 241], np.float32) / 255   # BGR of #f1eadc
INK = np.array([20, 23, 25], np.float32) / 255        # BGR of #191714


def xdog(g, sigma, k=1.6, tau=0.99, eps=0.0, phi=150):
    a = cv2.GaussianBlur(g, (0, 0), sigma)
    b = cv2.GaussianBlur(g, (0, 0), sigma * k)
    d = a - tau * b
    return 1.0 - np.where(d >= eps, 1.0, 1.0 + np.tanh(phi * (d - eps))).clip(0, 1)


def clean(ink, minarea, thr=0.35):
    m = (ink > thr).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros(n, np.float32)
    keep[1:] = st[1:, cv2.CC_STAT_AREA] >= minarea
    return ink * cv2.dilate(keep[lab], np.ones((3, 3), np.uint8))


def prep(im, h=8, clip=2.0):
    g8 = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    den = cv2.fastNlMeansDenoising(g8, None, h=h, templateWindowSize=7, searchWindowSize=21)
    cl = cv2.createCLAHE(clipLimit=clip, tileGridSize=(8, 8)).apply(den)
    return cl.astype(np.float32) / 255.0, g8.astype(np.float32) / 255.0


def fit(im, w, h):   # cover-crop to w x h, centred
    ih, iw = im.shape[:2]
    s = max(w / iw, h / ih)
    r = cv2.resize(im, (round(iw * s), round(ih * s)), interpolation=cv2.INTER_AREA)
    y0 = (r.shape[0] - h) // 2
    x0 = (r.shape[1] - w) // 2
    return r[y0:y0 + h, x0:x0 + w]


mode = sys.argv[1]
if mode == 'boats':
    src, out = sys.argv[2], sys.argv[3]
    im = fit(cv2.imread(src, cv2.IMREAD_COLOR), 1200, 800)
    g, _ = prep(im, h=7)
    line = np.maximum(clean(xdog(g, 1.9, tau=0.99, phi=130), 70), 0.75 * clean(xdog(g, 1.2, tau=0.995, phi=160), 50))
    line = cv2.resize(line, (960, 640), interpolation=cv2.INTER_AREA)
    a = np.clip(line * 1.08, 0, 1)
    rgba = np.dstack([np.full_like(a, INK[0]), np.full_like(a, INK[1]), np.full_like(a, INK[2]), a])
    cv2.imwrite(out, np.clip(rgba * 255 + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
elif mode == 'kettles':
    src, out_c, out_i = sys.argv[2], sys.argv[3], sys.argv[4]
    im = fit(cv2.imread(src, cv2.IMREAD_COLOR), 1800, 1200)
    g, lum = prep(im, h=12, clip=1.6)
    line = np.maximum(clean(xdog(g, 2.1, tau=0.99, phi=120), 90), 0.6 * clean(xdog(g, 1.4, tau=0.99, phi=140), 80))
    # a light tonal wash where the metal catches light (the black stall behind stays open paper)
    tone = cv2.GaussianBlur(lum, (0, 0), 3)
    shade = np.clip((tone - 0.12) / 0.5, 0, 1) ** 1.2
    shade = np.round(shade * 4) / 4
    shade = cv2.GaussianBlur(shade.astype(np.float32), (0, 0), 2.0) * 0.16
    img = PAPER * (1 - shade[..., None]) + np.array([70, 74, 78], np.float32) / 255 * shade[..., None]
    a = np.clip(line, 0, 1)[..., None]
    img = img * (1 - a) + INK * a
    cv2.imwrite(out_i, np.clip(img * 255 + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
    # the colour plate: same crop, a touch warmer and less blue in the shadows so it sits on the paper page
    c = im.astype(np.float32) / 255
    c[..., 0] *= 0.94; c[..., 2] = np.clip(c[..., 2] * 1.03, 0, 1)
    cv2.imwrite(out_c, np.clip(c * 255 + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
else:
    raise SystemExit('mode: boats | kettles')
print('ok', mode)
