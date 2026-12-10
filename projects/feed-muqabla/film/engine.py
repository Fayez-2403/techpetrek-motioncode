"""Feed ka Muqabla film engine (from the Berth 42 / film-prints ink engine): timeline access, easing/acting helpers, camera, frame compositing (layers with depth of
field, raster text overlays, finish, impact flash, whips, captions). Every frame is a pure function of t."""
from __future__ import annotations
import json, math, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

from ink.core import Pic, render, affine, apply, rng
from ink.finish import finish
from ink import palette as K

ROOT = pathlib.Path(__file__).resolve().parents[1]
import os
VER = os.environ.get("BERTH_VER", "v1")
SUFFIX = "" if VER == "v1" else f"_{VER}"
TL = json.loads((ROOT / ("SCENE_TIMINGS.json" if VER == "v1" else f"SCENE_TIMINGS.{VER}.json")).read_text(encoding="utf-8"))
LINES = {l["id"]: l for l in TL["lines"]}
TOTAL = TL["total"]
DFPS = 30                     # drawing rate (cel on twos inside the 60 fps master)
FW, FH = 1080, 1920           # frame space


# ---------------- timeline ----------------
def S(i, d=0.0):
    return LINES[i]["start"] + d


def E(i, d=0.0):
    return LINES[i]["end"] + d


def P(i, k, d=0.0, edge="t0"):
    return LINES[i]["phrases"][k][edge] + d


def Wd(i, k, j, d=0.0, edge="t0"):
    return LINES[i]["phrases"][k]["words"][j][edge] + d


# ---------------- easing + acting ----------------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def prog(t, t0, t1):
    return clamp((t - t0) / max(1e-6, t1 - t0))


def eout(x):                   # land decelerates: most travel early, long tail
    x = clamp(x)
    return 1 - (1 - x) ** 4


def ein(x):                    # leave accelerates
    x = clamp(x)
    return x ** 3


def spring(x, k=7.0, z=0.5):
    """0 -> 1 with one visible overshoot (snap poses)."""
    x = clamp(x, 0, 4)
    return 1 - math.exp(-z * k * x * 3) * math.cos(k * x * 3 * math.sqrt(1 - z * z))


def lerp(a, b, u):
    if isinstance(a, (tuple, list)):
        return tuple(lerp(x, y, u) for x, y in zip(a, b))
    return a + (b - a) * u


def keys(t, ks, dur=0.16, kind="spring"):
    """Piecewise keyed value: ks = [(t, value), ...]. Each change snaps in `dur` with one overshoot (or an ease)."""
    v = ks[0][1]
    for tk, vk in ks[1:]:
        if t < tk:
            break
        u = (t - tk) / dur
        if u >= 1:
            v = vk
        else:
            v = lerp(v, vk, spring(u) if kind == "spring" else eout(u))
    return v


def glide(t, ks):
    """Camera-style keyed value: eased (decelerating) between keys (t, value)."""
    if t <= ks[0][0]:
        return ks[0][1]
    for (t0, a), (t1, b) in zip(ks[:-1], ks[1:]):
        if t <= t1:
            return lerp(a, b, eout(prog(t, t0, t1)) if t1 > t0 else 1)
    return ks[-1][1]


def step(t, ks):
    v = ks[0][1]
    for tk, vk in ks:
        if t >= tk:
            v = vk
    return v


def blinking(t, seed=0, period=2.7):
    ph = (t + (seed % 97) * 0.37) % period
    return ph < 0.1


def shake(t, t0, dur=0.28, amp=14.0, seed=0):
    if not (t0 <= t < t0 + dur):
        return 0.0, 0.0
    a = amp * (1 - (t - t0) / dur) ** 2
    r = rng(seed + int((t - t0) * 60))
    return float(r.uniform(-a, a)), float(r.uniform(-a, a))


def breathe(t, seed=0, amp=0.006, f=0.75):
    return 1 + amp * math.sin(2 * math.pi * f * t + seed)


# ---------------- camera ----------------
def cam(cx, cy, zoom=1.0, rot=0.0, sx=0.0, sy=0.0):
    """World (frame-space set coords) -> screen. (cx, cy) lands at the frame centre."""
    return affine(tx=FW / 2 + sx, ty=FH / 2 + sy) @ affine(rot=rot, sx=zoom) @ affine(tx=-cx, ty=-cy)


def place(M, x, y, s, sy=None, rot=0.0):
    return M @ affine(tx=x, ty=y, sx=s, sy=sy if sy is not None else s, rot=rot)


# ---------------- frame ----------------
class Frame:
    def __init__(self):
        self.layers = []      # (Pic in screen space, blur_px)
        self.texts = []       # (text, x, y, size, color, rot, font, weight, stroke, alpha)
        self.flash = 0.0      # impact flash opacity (<= 0.12)
        self.post = []        # fn(img, scale) after the finish (e.g. the logo)
        self.porthole = None  # (cx, cy, r) screen-space: the bioscope window / iris; outside = painted tin + brass ring

    def layer(self, pic, blur=0.0):
        self.layers.append((pic, blur))

    def image(self, path, M, rect_world, clip_world=None, alpha=255):
        """A real screenshot placed into the world rect (x0, y0, x1, y1), seen through camera M, optionally clipped
        to another world rect (the phone's screen). It composites in layer order, so hands can be drawn over it."""
        self.layers.append(("img", str(path), M, rect_world, clip_world, alpha))

    def text(self, s, x, y, size, color=K.INK, rot=0.0, font="archivo", weight=900, stroke=0, alpha=255, M=None,
             reveal=1.0):
        if M is not None:
            (x, y), = apply(M, [[x, y]])
            size = size * math.sqrt(abs(np.linalg.det(M[:2, :2])))
            rot = rot - math.degrees(math.atan2(M[1, 0], M[0, 0]))
        self.texts.append((s, x, y, size, color, rot, font, weight, stroke, alpha, reveal))


FONTS = {"archivo": ROOT / "public/fonts/Archivo-VF.ttf", "fredoka": ROOT / "public/fonts/fredoka/Fredoka-VF.ttf",
         "kalam": ROOT / "public/fonts/kalam/Kalam-Bold.ttf", "mono": ROOT / "public/fonts/JetBrainsMono-VF.ttf"}
_fc = {}


def font(name, size, weight=900, width=100):
    k = (name, int(size), weight, width)
    if k not in _fc:
        f = ImageFont.truetype(str(FONTS[name]), max(4, int(size)))
        try:
            ax = f.get_variation_axes()
            vals = []
            for a in ax:
                n = a["name"].decode() if isinstance(a["name"], bytes) else a["name"]
                vals.append(clamp(weight, a["minimum"], a["maximum"]) if n.lower().startswith("weight")
                            else clamp(width, a["minimum"], a["maximum"]))
            f.set_variation_by_axes(vals)
        except Exception:
            pass
        _fc[k] = f
    return _fc[k]


def draw_text(img, s, x, y, size, color, rot=0.0, fname="archivo", weight=900, stroke=0, alpha=255, scale=1.0,
              stroke_color=K.INK, reveal=1.0, anchor="c"):
    f = font(fname, size * scale, weight)
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    sw = int(round(stroke * scale))
    x0, y0, x1, y1 = d.textbbox((0, 0), s, font=f, stroke_width=sw)
    im = Image.new("RGBA", (x1 - x0 + 10, y1 - y0 + 10), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((5 - x0, 5 - y0), s, font=f, fill=tuple(color) + (alpha,), stroke_width=sw,
                            stroke_fill=tuple(stroke_color) + (alpha,))
    full_w = im.width
    if reveal < 1.0:                                   # handwriting reveal, left to right
        cut = Image.new("RGBA", im.size, (0, 0, 0, 0))
        wv = max(1, int(full_w * max(0.0, reveal)))
        cut.paste(im.crop((0, 0, wv, im.height)), (0, 0))
        im = cut
    if rot:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    ox = 0 if anchor == "l" else im.width / 2
    pos = (int(x * scale - ox), int(y * scale - im.height / 2))
    if img.mode == "RGBA":
        img.alpha_composite(im, (max(0, pos[0]), max(0, pos[1])) if min(pos) >= 0 else (0, 0)) if min(pos) >= 0 else img.paste(im, pos, im)
    else:
        img.paste(im, pos, im)


# ---------------- captions (the prompt's style) ----------------
def _chunks():
    out = []
    for l in TL["lines"]:
        if l.get("with"):              # sung in unison: its partner line carries the caption
            continue
        for ph in l["phrases"]:
            ws = ph["words"]
            cur = []
            for w in ws:
                cur.append(w)
                if len(cur) == 3 or (len(cur) >= 2 and w is ws[-1]) or w is ws[-1]:
                    out.append(cur)
                    cur = []
            if cur:
                out.append(cur)
    res = []
    for i, c in enumerate(out):
        t0 = c[0]["t0"] - 0.03
        t1 = min(out[i + 1][0]["t0"] - 0.03 if i + 1 < len(out) else c[-1]["t1"] + 0.4, c[-1]["t1"] + 0.45)
        res.append((t0, t1, " ".join(w["w"] for w in c)))
    return res


CHUNKS = _chunks()


KARAOKE = bool(TL.get("karaoke"))
CAP_Y = TL.get("cap_y", 1430)
PILL = {"bhejo": K.RED, "maango": K.GREEN, "group": K.GOLD_SH, "liam": K.RED, "amogh": K.GREEN}


def _norm(w):
    return "".join(ch for ch in w.lower() if ch.isalnum())


def _kchunks():
    out = []
    for l in TL["lines"]:
        if l.get("with"):
            continue
        for ph in l["phrases"]:
            ws = ph["words"]
            pill = [_norm(x) for x in (ph.get("pill") or "").split()]
            pi = None                                          # index of the pill's first word in this phrase
            for i in range(len(ws) - len(pill) + 1 if pill else 0):
                if [_norm(w["w"]) for w in ws[i:i + len(pill)]] == pill:
                    pi = i
                    break
            groups, cur = [], []
            for i, w in enumerate(ws):
                cur.append(i)
                inside = pi is not None and pi <= i < pi + len(pill) - 1
                if len(cur) >= 4 and not inside or i == len(ws) - 1:
                    groups.append(cur)
                    cur = []
            for g in groups:
                pw = set(range(pi, pi + len(pill))) if pi is not None else set()
                out.append({"t0": ws[g[0]]["t0"] - 0.05, "t1": ws[g[-1]]["t1"] + 0.35, "words": [ws[i] for i in g],
                            "pill": [i in pw for i in g], "who": l.get("who")})
    for i in range(len(out) - 1):
        out[i]["t1"] = min(out[i]["t1"], out[i + 1]["t0"])
    return out


KCH = _kchunks() if KARAOKE else []


def caption_k(img, t, scale):
    """Karaoke captions on the seam: up to 4 words, the line's keyword in a pill (the singer's party colour)."""
    for c in KCH:
        if not (c["t0"] <= t < c["t1"]):
            continue
        size = 60
        f = font("fredoka", size * scale, 700)
        d = ImageDraw.Draw(img)
        gap = 0.32 * size * scale
        ws = [w["w"] for w in c["words"]]
        wd = [d.textbbox((0, 0), w, font=f, stroke_width=int(8 * scale))[2] for w in ws]
        tot = sum(wd) + gap * (len(ws) - 1)
        if tot > 1000 * scale:
            k = 1000 * scale / tot
            size *= k
            f = font("fredoka", size * scale, 700)
            gap *= k
            wd = [d.textbbox((0, 0), w, font=f, stroke_width=int(8 * scale))[2] for w in ws]
            tot = sum(wd) + gap * (len(ws) - 1)
        x = 540 * scale - tot / 2
        y = CAP_Y * scale
        col = PILL.get(c["who"], K.GOLD_SH)
        pills = [i for i, q in enumerate(c["pill"]) if q]
        if pills:
            px0 = x + sum(wd[:pills[0]]) + gap * pills[0]
            px1 = x + sum(wd[:pills[-1] + 1]) + gap * pills[-1]
            pad = 14 * scale
            d.rounded_rectangle([px0 - pad, y - size * scale * 0.62, px1 + pad, y + size * scale * 0.62], radius=int(22 * scale),
                                fill=tuple(col), outline=tuple(K.INK), width=max(1, int(4 * scale)))
        for i, w in enumerate(ws):
            active = c["words"][i]["t0"] - 0.03 <= t
            fill = K.CREAM if c["pill"][i] else ((255, 226, 26) if active else K.mix((255, 226, 26), K.CREAM_SH, 0.45))
            d.text((x, y), w, font=f, fill=tuple(fill), stroke_width=int(8 * scale), stroke_fill=tuple(K.INK), anchor="lm")
            x += wd[i] + gap
        return


def caption(img, t, scale, y=1430):
    if KARAOKE:
        return caption_k(img, t, scale)
    for t0, t1, s in CHUNKS:
        if t0 <= t < t1:
            dim = (t - t0) < 3 / DFPS                       # arrives dim for 3 frames, then full
            col = K.mix((255, 226, 26), K.CREAM_SH, 0.55) if dim else (255, 226, 26)
            size = 96 if len(s) < 14 else (84 if len(s) < 20 else 72)
            draw_text(img, s, FW / 2 + 3, y + 6, size, K.INK, fname="fredoka", weight=700, stroke=9, alpha=150,
                      scale=scale)                           # soft drop
            draw_text(img, s, FW / 2, y, size, col, fname="fredoka", weight=700, stroke=9, scale=scale)
            return


# ---------------- whips ----------------
def whip(img, amount, direction=1):
    """Blur-whip: directional smear (averaged shifted copies). amount 0..1."""
    if amount <= 0.01:
        return img
    a = np.asarray(img).astype(np.float32)
    W = a.shape[1]
    n = 9
    span = amount * W * 0.16
    acc = np.zeros_like(a)
    for k in range(n):
        dx = int(direction * (k / (n - 1) - 0.5) * span + direction * amount * W * 0.06)
        acc += np.roll(a, dx, axis=1)
    return Image.fromarray(np.clip(acc / n, 0, 255).astype(np.uint8))


_imgc = {}


def _place_image(entry, W, H, Mout):
    _, path, M, (x0, y0, x1, y1), clip, alpha = entry
    if path not in _imgc:
        _imgc[path] = Image.open(path).convert("RGBA")
    src = _imgc[path]
    iw, ih = src.size
    A = Mout @ M @ np.array([[(x1 - x0) / iw, 0, x0], [0, (y1 - y0) / ih, y0], [0, 0, 1]], float)
    inv = np.linalg.inv(A)
    out = src.transform((W, H), Image.AFFINE, data=(inv[0, 0], inv[0, 1], inv[0, 2], inv[1, 0], inv[1, 1], inv[1, 2]),
                        resample=Image.BICUBIC, fillcolor=(0, 0, 0, 0))
    if clip is not None or alpha < 255:
        m = Image.new("L", (W, H), 0)
        if clip is not None:
            cx0, cy0, cx1, cy1 = clip
            q = apply(Mout @ M, [[cx0, cy0], [cx1, cy0], [cx1, cy1], [cx0, cy1]])
            ImageDraw.Draw(m).polygon([tuple(v) for v in q], fill=alpha)
        else:
            m = Image.new("L", (W, H), alpha)
        a_ = np.minimum(np.asarray(out.getchannel("A")), np.asarray(m))
        out.putalpha(Image.fromarray(a_))
    return out


def _porthole(img, ph, W, H, S, scale, lm):
    """The jharokha: the scene is seen through a cusped-arch window (cx, cy, a = half width); outside it, a carved ivory
    marble wall with jaali; on the edge, a gold rim and a small ledge (chhajja) under the sill."""
    from sets.mehfil import arch, _jaali
    cx, cy, a = ph
    if a * scale > math.hypot(W, H) * 0.9:
        return img
    ys, yb = cy - 0.1 * a, cy + 1.25 * a
    O = arch(cx, ys, a, yb, foils=7)
    wall = Pic()
    wall.fill([[-40, -40], [FW + 40, -40], [FW + 40, FH + 40], [-40, FH + 40]], K.CREAM, smooth=False)
    for k in range(2):                                             # carved jaali panels either side
        x0 = cx - a - 360 if k == 0 else cx + a + 60
        sub = Pic()
        _jaali(sub, x0, cy - 600, x0 + 300, cy + 600, step=52)
        wall.clip([[x0, cy - 600], [x0 + 300, cy - 600], [x0 + 300, cy + 600], [x0, cy + 600]], sub, smooth=False)
        wall.ink([[x0, cy - 600], [x0 + 300, cy - 600], [x0 + 300, cy + 600], [x0, cy + 600], [x0, cy - 600]], w=4, color=K.GOLD_SH,
                 taper=(0, 0), seed=700 + k, smooth=False)
    wall.fill([[-40, yb + 30], [FW + 40, yb + 30], [FW + 40, FH + 40], [-40, FH + 40]], K.MARBLE_SH, smooth=False)
    wall.fill([[cx - a - 70, yb], [cx + a + 70, yb], [cx + a + 40, yb + 60], [cx - a - 40, yb + 60]], K.mix(K.CREAM, K.GOLD, 0.25), smooth=False)
    T = render(wall.transformed(affine(sx=scale)), W, H, S, line_mul=lm)
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon([(float(x) * scale, float(y) * scale) for x, y in O], fill=255)
    out = Image.composite(img, T, m)
    ring = Pic()
    ring.ink(np.vstack([O, O[:1]]).tolist(), w=26, color=K.GOLD, taper=(0, 0), pressure=0.02, wobble=0.3, seed=900, smooth=False)
    ring.ink(np.vstack([O, O[:1]]).tolist(), w=5, color=K.GOLD_LI, taper=(0, 0), pressure=0.02, wobble=0.3, seed=901, smooth=False)
    for k in range(9):
        q = O[1 + k * (len(O) - 3) // 8]
        ring.dot((q[0], q[1]), 7, K.RED if k % 2 else K.GREEN)
    R = render(ring.transformed(affine(sx=scale)), W, H, S, line_mul=lm)
    return Image.alpha_composite(out.convert("RGBA"), R)


def talk(t, lines=None, ids=None):
    """Mouth opening 0..1 from the voice's word times (lip-flap for the on-screen narrator)."""
    for l in TL["lines"]:
        if ids and l["id"] not in ids:
            continue
        if not (l["start"] - 0.05 <= t <= l["end"] + 0.05):
            continue
        for ph in l["phrases"]:
            for w in ph["words"]:
                if w["t0"] <= t < w["t1"]:
                    u = (t - w["t0"]) / max(0.05, w["t1"] - w["t0"])
                    return 0.25 + 0.75 * abs(math.sin(u * math.pi * max(1, round(len(w["w"]) / 3))))
    return 0.0


def compose(fr: Frame, t, W, H, S, scale):
    """Frame -> finished RGB image (before whips/captions)."""
    Mout = affine(sx=scale)
    lm = scale / (scale ** 0.3) if scale != 1 else 1.0
    img = None
    for entry in fr.layers:
        if isinstance(entry[0], str) and entry[0] == "img":
            L = _place_image(entry, W, H, Mout)
        else:
            pic, blur = entry
            L = render(pic.transformed(Mout), W, H, S, line_mul=lm)
            if blur:
                L = L.filter(ImageFilter.GaussianBlur(blur * scale))
        img = L if img is None else Image.alpha_composite(img, L)
    if img is None:
        img = Image.new("RGBA", (W, H), K.CREAM + (255,))
    if fr.porthole is not None:
        img = _porthole(img, fr.porthole, W, H, S, scale, lm)
    for (s, x, y, size, color, rot, fname, weight, stroke, alpha, reveal) in fr.texts:
        draw_text(img, s, x, y, size, color, rot, fname, weight, stroke, alpha, scale, reveal=reveal)
    out = finish(img, frame=int(round(t * 60)))
    if fr.flash > 0:
        a = np.asarray(out).astype(np.float32)
        a = a * (1 - fr.flash) + np.array(K.CREAM, np.float32) * fr.flash
        out = Image.fromarray(a.astype(np.uint8))
    for fn in fr.post:
        fn(out, scale)
    return out
