"""ALLAH MOVES MOUNTAINS (Journals of Sunnah): a 12.1 s 9:16 edit timed to the reference reel's song (instagram.com/reel/DgILZ99IiAF,
@zenabkamil64). Its three caption lines are kept word for word. Each line lands on a scene that fits it, and the song is never
baked into the post file: it is added in Instagram ("Use audio").
Every frame is a pure function of t: real Free-licence Mixkit footage (assets/licensed/sources.json), cropped to 9:16 with a slow push,
a warm grade, a vignette and seeded grain; Cormorant Garamond type, each word landing on a sung syllable (Scribe word times of
the reference, docs/timing.json).
    python scripts/build.py --stills 1.5,5.5,9.0,11.5            -> out/stills/*.png (1080x1920)
    python scripts/build.py --out out/preview/x.mp4 --w 540 --fps 30   (picture only; add --audio <wav> for a review copy)
"""
import argparse, json, math, pathlib, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[1]
LIC = ROOT / "assets/licensed"
FONTS = ROOT / "public/fonts"
DUR = 12.1
GOLD, CREAM, ROSE = (233, 201, 140), (255, 246, 228), (242, 190, 170)

cl = lambda x: max(0.0, min(1.0, x))
out3 = lambda x: 1 - (1 - cl(x)) ** 3
out5 = lambda x: 1 - (1 - cl(x)) ** 5
io = lambda x: (lambda y: 4 * y ** 3 if y < 0.5 else 1 - (-2 * y + 2) ** 3 / 2)(cl(x))

# the song's phrases (Scribe, docs/timing.json): cuts land on them
CUT1, CUT2, CUT3 = 3.62, 6.95, 10.42                      # 6.95: the measured onset at 6.93 (look.py), not the Scribe word start
XF = 0.2                                                   # a short dissolve centred on each cut
# the bird's x in the seabird clip (fraction of width, read by eye at 0.5 s steps; it flies right to left)
BIRD = [(5.0, .70), (5.5, .68), (6.0, .62), (6.5, .57), (7.0, .52), (7.5, .45), (8.0, .36), (8.5, .29), (9.0, .20), (9.5, .08)]
def bird_x(s): return float(np.interp(s, [b[0] for b in BIRD], [b[1] for b in BIRD]))

# shots: clip, output in/out, source start, crop centre (function of source time), push from/to
SHOTS = [
    dict(clip="4119", a=0.0, b=CUT1 + XF / 2, s0=0.3, cx=lambda s: 0.53, z=(1.0, 1.07)),            # sun on the sea
    dict(clip="4396", a=CUT1 - XF / 2, b=CUT2 + XF / 2, s0=7.6, cx=lambda s: 0.46, z=(1.04, 1.12)),  # clouds over the peaks
    dict(clip="1926", a=CUT2 - XF / 2, b=CUT3 + XF / 2, s0=5.6, cx=lambda s: bird_x(s) - 0.035, z=(1.06, 1.12)),  # the bird
    dict(clip="4119", a=CUT3 - XF / 2, b=DUR + 0.1, s0=6.2, cx=lambda s: 0.50, z=(1.10, 1.14)),      # the sun going down
]

class Clip:
    """Sequential reader of one shot's source frames at the output fps (full 1920x1080)."""
    def __init__(self, sh, fps):
        n = int(math.ceil((sh["b"] - sh["a"]) * fps)) + 2
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{sh['s0']:.3f}", "-i", str(LIC / f"mixkit_{sh['clip']}.mp4"),
                                   "-vf", f"fps={fps}", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.i = -1; self.img = None; self.fps = fps
    def at(self, k):
        while self.i < k:
            buf = self.p.stdout.read(1920 * 1080 * 3)
            if len(buf) < 1920 * 1080 * 3: break
            self.img = Image.frombuffer("RGB", (1920, 1080), buf, "raw", "RGB", 0, 1); self.i += 1
        return self.img

def frame_of(sh, clip, t, W, H):
    k = int(round((t - sh["a"]) * clip.fps)); img = clip.at(k)
    s = sh["s0"] + (t - sh["a"]); u = (t - sh["a"]) / (sh["b"] - sh["a"])
    z = sh["z"][0] + (sh["z"][1] - sh["z"][0]) * io(u)
    ch = 1080 / z; cw = ch * 9 / 16; cx = sh["cx"](s) * 1920
    x0 = min(max(cx - cw / 2, 0), 1920 - cw); y0 = (1080 - ch) / 2
    return img.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))

def grade(im, t, W, H, fi):
    a = np.asarray(im).astype(np.float32) / 255
    a = a ** 0.95; a = a * np.array([1.03, 1.0, 0.95])                     # a little lift, warm
    a = 0.5 + (a - 0.5) * 1.06
    yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W * 0.62), (yy - H * 0.47) / (H * 0.58))
    a *= (1 - 0.38 * np.clip(r - 0.35, 0, 1) ** 1.6)[..., None]              # vignette
    a += np.random.default_rng(1000 + fi).normal(0, 0.012, (H, W, 1))       # grain (seeded per frame)
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

# ---- type -----------------------------------------------------------------------------------------------------------
_fc = {}
def font(px, italic=False, w=560):
    k = (px, italic, w)
    if k not in _fc:
        f = ImageFont.truetype(str(FONTS / ("italic.ttf" if italic else "serif.ttf")), px); f.set_variation_by_axes([w]); _fc[k] = f
    return _fc[k]

def layer_text(W, H, items, S):
    """items: (text, font, centre x, baseline y, colour, alpha, dy, glow). Drawn on an RGBA layer with a soft glow and shadow."""
    L = Image.new("RGBA", (W, H)); G = Image.new("L", (W, H)); Sh = Image.new("L", (W, H))
    d, dg, ds = ImageDraw.Draw(L), ImageDraw.Draw(G), ImageDraw.Draw(Sh)
    for txt, f, cx, y, col, a, dy, glow in items:
        if a <= 0.01: continue
        x = cx * S - d.textlength(txt, font=f) / 2; yy = (y + dy) * S
        ds.text((x + 2 * S, yy + 3 * S), txt, font=f, fill=int(150 * a), anchor="ls")
        if glow: dg.text((x, yy), txt, font=f, fill=int(255 * a * glow), anchor="ls")
        d.text((x, yy), txt, font=f, fill=col + (int(255 * a),), anchor="ls")
    sh = Sh.filter(ImageFilter.GaussianBlur(6 * S)); gl = G.filter(ImageFilter.GaussianBlur(14 * S))
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.paste((10, 6, 4, 255), mask=sh)
    glo = Image.new("RGBA", (W, H), GOLD + (0,)); glo.putalpha(gl.point(lambda v: int(v * 0.75))); out = Image.alpha_composite(out, glo)
    return Image.alpha_composite(out, L)

def words_in(ws, times, t, f, y, cx=540, col=CREAM, gap=None, glow=0.0):
    """Lay one line of words centred at cx; each word rises in on its time."""
    S = 1; d = ImageDraw.Draw(Image.new("L", (1, 1))); sp = d.textlength(" ", font=f)
    wd = [d.textlength(w, font=f) for w in ws]; tot = sum(wd) + sp * (len(ws) - 1); x = cx - tot / 2; items = []
    for w, ww, t0 in zip(ws, wd, times):
        k = out3((t - t0) / 0.45); a = cl((t - t0) / 0.22)
        items.append((w, f, x + ww / 2, y, col, a, 14 * (1 - k), glow)); x += ww + sp
    return items

def scene_text(t):
    it = []
    out1 = 1 - cl((t - (CUT1 - 0.32)) / 0.28)
    if t < CUT1 + 0.05:                                   # 1: "I will tell you again and again,"
        f = font(84, True, 520)
        it += [(a, b, c, d, e, g * out1, h, i) for a, b, c, d, e, g, h, i in
               words_in(["I", "will", "tell", "you"], [0.14, 0.40, 0.80, 1.05], t, f, 820) +
               words_in(["again", "and", "again,"], [1.76, 2.00, 2.24], t, f, 925)]
    if CUT1 - 0.05 <= t < CUT2 + 0.05:                    # 2: "ALLAH MOVES MOUNTAINS" + 16 marks
        o = 1 - cl((t - (CUT2 - 0.3)) / 0.26)
        for w, y, t0, px in (("ALLAH", 330, 3.62, 150), ("MOVES", 475, 4.26, 150), ("MOUNTAINS", 600, 5.16, 118)):
            k = out5((t - t0) / 0.5); a = cl((t - t0) / 0.18)
            f = font(int(px * (1.18 - 0.18 * k)), False, 640)
            it.append((w, f, 540, y, GOLD, a * o, 0, 0.55))
        f = font(64, False, 640); n = 16; d = ImageDraw.Draw(Image.new("L", (1, 1))); wch = d.textlength("!", font=f) + 6
        for i in range(n):
            t0 = 5.5 + i * 0.075; a = cl((t - t0) / 0.1); k = out5((t - t0) / 0.3)
            it.append(("!", f, 540 + (i - (n - 1) / 2) * wch, 690 - 10 * (1 - k), GOLD, a * o, 0, 0.5))
    if CUT2 - 0.05 <= t < CUT3 + 0.05:                    # 3: "Just prayyyyyyy and have Tawakkul" + 15 marks
        o = 1 - cl((t - (CUT3 - 0.3)) / 0.26)
        f = font(96, False, 560); d = ImageDraw.Draw(Image.new("L", (1, 1)))
        ny = int(cl((t - 7.70) / 0.85) * 7 + 0.999) if t > 7.66 else 0           # the 7 y's stretch on the held note
        word = "pra" + "y" * ny
        full = d.textlength("Just prayyyyyyy", font=f); x0 = 540 - full / 2; jw = d.textlength("Just ", font=f)
        aJ = cl((t - 7.04) / 0.22); kJ = out3((t - 7.04) / 0.45); aP = cl((t - 7.62) / 0.2)
        it.append(("Just", f, x0 + d.textlength("Just", font=f) / 2, 640, CREAM, aJ * o, 14 * (1 - kJ), 0))
        it.append((word, f, x0 + jw + d.textlength(word, font=f) / 2, 640, CREAM, aP * o, 0, 0))
        it += [(a, b, c, dd, e, g * o, h, i) for a, b, c, dd, e, g, h, i in words_in(["and", "have"], [8.66, 9.0], t, font(80, True, 520), 750)]
        k = out5((t - 9.56) / 0.55); a = cl((t - 9.56) / 0.2)
        it.append(("Tawakkul", font(int(150 * (1.15 - 0.15 * k)), True, 600), 540, 895, GOLD, a * o, 0, 0.6))
        f2 = font(60, False, 640); n = 15; wch = d.textlength("!", font=f2) + 6
        for i in range(n):
            t0 = 9.85 + i * 0.035; a2 = cl((t - t0) / 0.08)
            it.append(("!", f2, 540 + (i - (n - 1) / 2) * wch, 985, GOLD, a2 * o, 0, 0.5))
    if t >= CUT3 - 0.05:                                  # the poster: all three lines, word for word
        p = lambda d0: cl((t - CUT3 - d0) / 0.35); k = lambda d0: out3((t - CUT3 - d0) / 0.5)
        it.append(("I will tell you again and again,", font(58, True, 520), 540, 450, CREAM, p(0), 10 * (1 - k(0)), 0))
        it.append(("ALLAH MOVES", font(104, False, 640), 540, 575, GOLD, p(0.12), 10 * (1 - k(0.12)), 0.5))
        it.append(("MOUNTAINS", font(104, False, 640), 540, 680, GOLD, p(0.18), 10 * (1 - k(0.18)), 0.5))
        it.append(("!!!!!!!!!!!!!!!!", font(50, False, 640), 540, 745, GOLD, p(0.24), 10 * (1 - k(0.24)), 0.4))
        it.append(("Just prayyyyyyy and have", font(64, False, 540), 540, 850, CREAM, p(0.32), 10 * (1 - k(0.32)), 0))
        it.append(("Tawakkul!!!!!!!!!!!!!!!", font(92, True, 600), 540, 955, GOLD, p(0.4), 10 * (1 - k(0.4)), 0.5))
        it.append(("Journals of Sunnah", font(46, False, 560), 540, 1560, CREAM, p(0.6), 8 * (1 - k(0.6)), 0))
        it.append(("@journals_of_sunnah", font(30, False, 600), 540, 1606, GOLD, 0.9 * p(0.68), 8 * (1 - k(0.68)), 0))
    return it

LOGO = None
def logo(W, S):
    global LOGO
    if LOGO is None:
        png = ROOT / "public/logo/journals-of-sunnah_512.png"      # rasterised once from the brand SVG (Puppeteer)
        LOGO = Image.open(png).convert("RGBA")
    d = int(104 * S); im = LOGO.resize((d, d), Image.LANCZOS); m = Image.new("L", (d, d)); ImageDraw.Draw(m).ellipse((0, 0, d - 1, d - 1), fill=255)
    im.putalpha(m); return im

def render(t, clips, W, H, fps, fi):
    S = W / 1080
    act = [i for i, sh in enumerate(SHOTS) if sh["a"] <= t < sh["b"]]
    ims = [(SHOTS[i], frame_of(SHOTS[i], clips[i], t, W, H)) for i in act]
    if len(ims) == 2:
        x = io((t - ims[1][0]["a"]) / XF); base = Image.blend(ims[0][1], ims[1][1], x)
    else: base = ims[0][1]
    base = grade(base, t, W, H, fi).convert("RGBA")
    # a soft dark scrim behind the type, so it reads on bright snow and sky
    sc = Image.new("L", (W, H)); y0, y1, al = (0.30, 0.56, 70) if t < CUT1 else (0.04, 0.42, 130) if t < CUT2 else (0.22, 0.56, 80) if t < CUT3 else (0.14, 0.56, 150)
    ImageDraw.Draw(sc).ellipse((-0.25 * W, y0 * H, 1.25 * W, y1 * H), fill=al)
    base = Image.alpha_composite(base, Image.merge("RGBA", [Image.new("L", (W, H), 8)] * 3 + [sc.filter(ImageFilter.GaussianBlur(120 * S))]))
    tl = layer_text(1080, 1920, scene_text(t), 1)                 # type is laid out and drawn at 1080, then scaled to the output
    base = Image.alpha_composite(base, tl if W == 1080 else tl.resize((W, H), Image.LANCZOS))
    if t >= CUT3 + 0.5:
        a = cl((t - CUT3 - 0.5) / 0.35); lg = logo(W, S); lg.putalpha(lg.getchannel("A").point(lambda v: int(v * a)))
        base.alpha_composite(lg, (int(W / 2 - lg.width / 2), int(1400 * S + 8 * S * (1 - out3((t - CUT3 - 0.5) / 0.5)))))
    return base.convert("RGB")

def run(times, W, fps, sink):
    H = W * 16 // 9; clips = [Clip(sh, fps) for sh in SHOTS]
    for fi, t in enumerate(times): sink(render(t, clips, W, H, fps, fi), fi, t)
    for c in clips: c.p.kill()

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--stills"); ap.add_argument("--out"); ap.add_argument("--w", type=int, default=1080)
    ap.add_argument("--fps", type=int, default=60); ap.add_argument("--audio"); a = ap.parse_args()
    if a.stills:
        od = ROOT / "out/stills"; od.mkdir(parents=True, exist_ok=True)
        for t in [float(x) for x in a.stills.split(",")]:                 # each still reads its own clips from t (exact, slower)
            run([t], a.w, a.fps, lambda im, fi, tt: (im.save(od / f"t{tt:06.2f}.png"), print("wrote", od / f"t{tt:06.2f}.png")))
    else:
        W = a.w; H = W * 16 // 9; outp = ROOT / a.out; outp.parent.mkdir(parents=True, exist_ok=True)
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(a.fps), "-i", "-"]
        cmd += ["-i", a.audio] if a.audio else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        cmd += ["-map", "0:v", "-map", "1:a", "-t", f"{DUR}", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-movflags", "+faststart", str(outp)]
        enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        n = int(round(DUR * a.fps))
        run([i / a.fps for i in range(n)], W, a.fps, lambda im, fi, t: (enc.stdin.write(im.tobytes()), fi % (a.fps * 2) == 0 and print(f"{t:5.1f} s")))
        enc.stdin.close(); enc.wait(); print("wrote", outp)
