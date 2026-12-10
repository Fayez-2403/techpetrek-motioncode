"""v4: the top panel, an ink 'whiteboard' (a cream ledger page in the mehfil's ink style) that teaches what the song is singing.
One step per sung piece (song_v4.json 'board'): title, push, pull, qps, pull_detail, gaga, follow500, tradeoff, answer, cta.
draw(step, t, t0, t1, fr, M): Pic in board space (0..1080 x 0..BH), drawn through M; text goes on via fr.text (screen space).
Real pages (High Scalability) are shown unedited in a framed card, with a red ring on the key line. Pure functions of t."""
import math
import numpy as np

from ink.core import Pic, ell, rect, boxy, arc, rng
from ink import kit
from ink import palette as K
from . import props_q as PQ
from .engine import prog, eout, spring, lerp, clamp

BH = 870
PAPER = K.mix(K.CREAM, K.GOLD, 0.06)
LINE = K.mix(K.CREAM, K.COBALT, 0.18)


def paper(p, t):
    p.fill(rect(-40, -40, 1120, BH + 40), PAPER)
    for k in range(9):                                     # faint ledger lines
        y = 150 + k * 82
        p.ink([[40, y], [1040, y + 2]], w=1.6, color=LINE, alpha=150, taper=(0, 0), seed=3000 + k)
    p.ink([[96, 0], [96, BH]], w=2.4, color=K.mix(K.RED, K.CREAM, 0.5), alpha=170, taper=(0, 0), seed=3010)   # the margin
    p.fill(rect(-40, BH - 14, 1120, BH + 40), K.mix(K.RED_D, K.INK, 0.2))                                    # the board's lower edge
    p.ink([[-40, BH - 14], [1120, BH - 14]], w=4, color=K.GOLD, taper=(0, 0), seed=3011)


def title(fr, M, s, y=78, color=None, size=58, reveal=1.0):
    fr.text(s, 560, y, size, color or K.INK, font="kalam", weight=700, M=M, reveal=reveal)


def badge(p, x, y, w, h, color, seed):
    p.shape(boxy([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], 14), color, w=3.0, seed=seed, jit=0.5)


def arrow(p, a, b, u, color, seed, lift=0.0, w=5):
    if u <= 0.01:
        return
    pts = [PQ.fly(a, b, eout(k / 14 * u), lift) for k in range(15)]
    p.ink(pts, w=w, color=color, taper=(0.1, 0.1), seed=seed)
    if u > 0.95:
        (x0, y0), (x1, y1) = pts[-2], pts[-1]
        ang = math.atan2(y1 - y0, x1 - x0)
        for s_ in (-1, 1):
            p.ink([[x1, y1], [x1 - 22 * math.cos(ang + s_ * 0.5), y1 - 22 * math.sin(ang + s_ * 0.5)]], w=w, color=color, taper=(0, 0.3), seed=seed + 7 + s_)


def card_grab(fr, M, img, key_css, x0, y0, w, t, tr, seed=0, h_css=(330, 620)):
    """A real page in a framed card: a crop of the capture (CSS y range h_css) placed at (x0, y0) width w; ring on key_css."""
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    c0, c1 = h_css
    scale = w / 412.0
    hh = (c1 - c0) * scale
    p = Pic()
    p.shape(boxy([[x0 - 14, y0 - 14], [x0 + w + 14, y0 - 14], [x0 + w + 14, y0 + hh + 14], [x0 - 14, y0 + hh + 14]], 12), K.INK, w=3.0, seed=seed, jit=0.4)
    fr.layer(p.transformed(M))
    fr.image(root / "public/receipts" / f"{img}.png", M, (x0, y0 - c0 * scale, x0 + w, y0 - c0 * scale + 880 * scale), clip_world=(x0, y0, x0 + w, y0 + hh))
    kx0, ky0, kx1, ky1 = key_css
    a = (x0 + kx0 * scale, y0 + (ky0 - c0) * scale)
    b = (x0 + kx1 * scale, y0 + (ky1 - c0) * scale)
    r = Pic()
    u = eout(prog(t, tr, tr + 0.4))
    if u > 0:
        cx, cy, rx, ry = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2 + 18, (b[1] - a[1]) / 2 + 14
        n = max(3, int(40 * u))
        r.ink([[cx + rx * math.cos(-2.6 + 6.6 * k / 40), cy + ry * math.sin(-2.6 + 6.6 * k / 40)] for k in range(n)], w=6, color=K.RED, taper=(0.05, 0.4), seed=seed + 3)
    fr.layer(r.transformed(M))


INBOX = [(700 + (k % 3) * 120, 330 + (k // 3) * 130) for k in range(6)]


def step_title(p, fr, M, t, t0, t1, cue):
    title(fr, M, "FEED KA MUQABLA", y=150, size=86, color=K.RED_D)
    fr.text("system design · qawwali", 560, 236, 46, K.FINE, font="kalam", weight=700, M=M)
    u = spring(prog(t, cue.get("interview", t0 + 0.5), cue.get("interview", t0 + 0.5) + 0.35))
    if u > 0.02:
        badge(p, 560, 360, 520 * u + 1, 70, K.INK, 3100)
        fr.text("INTERVIEW SAWAAL", 560, 360, 40 * max(0.2, u), K.GOLD_LI, M=M)
    if t >= cue.get("feed", t0 + 1.5):
        fr.text("Crore logon ki feed:", 560, 470, 60, K.INK, font="kalam", weight=700, M=M, reveal=clamp((t - cue["feed"]) / 0.4) if "feed" in cue else 1)
    for k, (x, c, s) in enumerate(((330, K.RED, "PUSH ?"), (790, K.GREEN, "PULL ?"))):
        tk = cue.get("bhejo" if k == 0 else "maango", t0 + 2.5 + k * 0.6)
        if t >= tk:
            v = spring(prog(t, tk, tk + 0.3))
            badge(p, x, 640, 340 * v + 1, 120, c, 3110 + k)
            fr.text(s, x, 640, 72 * max(0.2, v), K.CREAM, M=M)


def step_push(p, fr, M, t, t0, t1, cue):
    title(fr, M, "PUSH = fan-out on WRITE", color=K.RED)
    fr.text("post aate hi, har inbox mein copy", 560, 150, 46, K.FINE, font="kalam", weight=700, M=M)
    src = (250, 520)
    PQ.slip(p, src[0], src[1], 1.5, seed=3200, glow=0.4)
    fr.text("POST", src[0], src[1] + 90, 38, K.INK, M=M)
    tf = cue.get("inbox", t0 + 1.0) - 0.6
    lit, sl = {}, {}
    for k, b in enumerate(INBOX):
        tl = tf + 0.12 * k
        u = prog(t, tl, tl + 0.4)
        arrow(p, (src[0] + 60, src[1]), (b[0] - 50, b[1]), u, K.RED, 3210 + k * 3, lift=40)
        if u >= 1:
            lit[(k % 3, k // 3)] = 0.6
            sl[(k % 3, k // 3)] = 1
    PQ.cubbies(p, 640, 270, 3, 2, 120, 130, lit=lit, slips=sl, seed=3230)
    fr.text("har follower ka inbox", 820, 590, 42, K.FINE, font="kalam", weight=700, M=M)
    fr.text("READ: fast", 330, 760, 48, K.GREEN_D, M=M)
    fr.text("WRITE: mehnga", 780, 760, 48, K.RED_D, M=M)


def step_pull(p, fr, M, t, t0, t1, cue):
    title(fr, M, "PULL = fan-out on READ", color=K.GREEN)
    fr.text("feed khule, tab sabse maango", 560, 150, 46, K.FINE, font="kalam", weight=700, M=M)
    authors = [(220, 260 + k * 104) for k in range(5)]
    for k, (x, y) in enumerate(authors):
        PQ.cubbies(p, x - 55, y - 45, 1, 1, 110, 90, lit={(0, 0): 0.4}, slips={(0, 0): 1}, faces=True, seed=3300 + k)
    dst = (800, 500)
    tf = cue.get("maang", t0 + 1.4) - 0.5
    got = 0
    for k, a in enumerate(authors):
        tl = tf + 0.1 * k
        u = prog(t, tl, tl + 0.45)
        arrow(p, (a[0] + 70, a[1]), (dst[0] - 120, dst[1] - 120 + k * 60), u, K.GREEN, 3320 + k * 3, lift=30)
        got += u >= 1
    PQ.scroll(p, dst[0], 300, 0.7, length=0.75, entries=[(K.GREEN_LI, 0.3)] * got, seed=3340)
    fr.text("aapki feed", dst[0], 250, 42, K.FINE, font="kalam", weight=700, M=M)
    fr.text("WRITE: sasta", 330, 826, 50, K.GREEN_D, M=M)
    fr.text("READ: slow", 800, 826, 50, K.RED_D, M=M)


def step_qps(p, fr, M, t, t0, t1, cue):
    title(fr, M, "Twitter ka asli hisaab (2012-13)", color=K.INK, size=52)
    card_grab(fr, M, "hs_qps", (50, 425, 388, 502), 100, 130, 880, t, cue.get("reads", t0 + 1.0), seed=3400, h_css=(408, 516))
    for k, (lab, val, frac, c, tk) in enumerate((("reads / second", "3 lakh", 1.0, K.GREEN, cue.get("reads", t0 + 1)),
                                               ("writes / second", "6,000", 0.02, K.RED, cue.get("writes", t0 + 2)))):
        y = 520 + k * 140
        u = eout(prog(t, tk, tk + 0.6))
        p.fill(rect(140, y - 30, 140 + 760 * frac * u + 8, y + 30, 10), c)
        if t >= tk:
            fr.text(val, min(860, 140 + 760 * frac * u + 110), y, 60, K.INK, M=M)
            fr.text(lab, 320, y - 58, 40, K.FINE, font="kalam", weight=700, M=M)
    fr.text("source: High Scalability (Timelines at Scale)", 560, 800, 28, K.FINE, M=M)


def step_pull_detail(p, fr, M, t, t0, t1, cue):
    title(fr, M, "PULL: ek hi copy, likhne wale ke paas", color=K.GREEN, size=48)
    PQ.cubbies(p, 160, 260, 1, 1, 220, 200, lit={(0, 0): 0.5}, slips={(0, 0): 1}, faces=False, seed=3500)
    fr.text("1 post = 1 copy", 270, 520, 44, K.INK, M=M)
    tk = cue.get("khole", t0 + 2.0)
    u = eout(prog(t, tk, tk + 0.6))
    arrow(p, (400, 360), (700, 360), u, K.GREEN, 3510, lift=60)
    if t >= tk + 0.3:
        PQ.scroll(p, 830, 230, 0.7, length=0.8, entries=[(K.GREEN_LI, 0.2), (K.CREAM, 0.2), (K.GREEN_LI, 0.2)], seed=3520)
        fr.text("khulte hi maango + merge", 820, 640, 38, K.FINE, font="kalam", weight=700, M=M)
    fr.text("likhna sasta", 300, 760, 54, K.GREEN_D, M=M)


def step_gaga(p, fr, M, t, t0, t1, cue):
    title(fr, M, "Superstar post = 31 million inbox", color=K.RED_D, size=52)
    card_grab(fr, M, "hs_gaga", (24, 480, 380, 558), 100, 130, 880, t, cue.get("gaga", t0 + 0.6), seed=3600, h_css=(470, 568))
    n = int(clamp((t - cue.get("inbox31", t0 + 2.0)) / 1.6) * 120)
    cols = 20
    for k in range(120):
        x, y = 620 + (k % cols) * 20, 420 + (k // cols) * 22
        p.fill(rect(x, y, x + 15, y + 16, 3), K.GOLD_LI if k < n else K.mix(K.RED_D, K.INK, 0.4))
    fr.text("31 million copies ...", 820, 400 + 6 * 22 + 40, 40, K.FINE, font="kalam", weight=700, M=M)
    tc = cue.get("minute", t0 + 4.0)
    if t >= tc - 0.3:
        PQ.clock(p, 260, 560, 120, frac=clamp((t - tc) / 0.9), seed=3610, glow=clamp((t - tc) / 0.9))
        fr.text("up to 5 minutes", 560, 790, 62, K.RED, M=M)


def step_follow500(p, fr, M, t, t0, t1, cue):
    title(fr, M, "PULL ka dard: 500 follows = 500 fetches", color=K.GREEN_D, size=46)
    n = int(clamp((t - cue.get("500", t0 + 0.6)) / 1.8) * 500)
    for k in range(500):
        x, y = 140 + (k % 25) * 22, 180 + (k // 25) * 20
        p.dot((x + 6, y + 6), 6, K.GREEN if k < n else K.mix(K.CREAM, K.COBALT, 0.3))
    PQ.lattoo(p, 830, 660, 1.0, spin=t * 9, wobble=1.0, seed=3700)
    if t >= cue.get("dheemi", t0 + 4.0):
        fr.text("feed ghoomti rahi ...", 560, 790, 52, K.RED_D, font="kalam", weight=700, M=M)


def step_tradeoff(p, fr, M, t, t0, t1, cue):
    tm = cue.get("milan", (t0 + t1) / 2)
    if t < tm - 0.1:
        title(fr, M, "Trade-off: dono taraf bojh", color=K.INK, size=54)
        tl = 1.0 if t >= cue.get("pull", t0 + 2.5) else 0.0
        tilt = spring(prog(t, cue.get("push", t0 + 0.5), cue.get("push", t0 + 0.5) + 0.5)) * (1 - tl) + 0.0
        pans = PQ.taraazu(p, 540, 260, 0.58, tilt=tilt, seed=3800)
        (lx, ly), (rx, ry) = pans
        fr.text("PUSH", lx, ly + 70, 48, K.RED, stroke=5, M=M)
        fr.text("PULL", rx, ry + 70, 48, K.GREEN, stroke=5, M=M)
        fr.text("read fast · write mehnga", lx, ly + 125, 28, K.FINE, font="kalam", weight=700, M=M)
        fr.text("write sasta · read slow", rx, ry + 125, 28, K.FINE, font="kalam", weight=700, M=M)
    else:
        title(fr, M, "Milan: the hybrid", color=K.GOLD_SH, size=60)
        for k, (lab, c, y, tag) in enumerate((("aam log", K.RED, 300, "PUSH  ->  inbox"), ("superstar", K.GOLD_SH, 480, "PULL  (ghar pe hi)"))):
            badge(p, 250, y, 260, 90, c, 3810 + k)
            fr.text(lab, 250, y, 44, K.CREAM, M=M)
            fr.text(tag, 680, y, 44, K.INK, M=M)
        tk = cue.get("milao", t1 - 1.5)
        if t >= tk:
            v = spring(prog(t, tk, tk + 0.3))
            badge(p, 540, 680, 700 * v + 1, 100, K.GREEN, 3820)
            fr.text("feed khule  ->  MERGE", 540, 680, 50 * max(0.2, v), K.CREAM, M=M)


def step_answer(p, fr, M, t, t0, t1, cue):
    title(fr, M, "Interview answer", color=K.INK, size=60)
    rows = [("aam users", "PUSH (fan-out on write)", K.RED), ("superstars", "PULL (merge at read)", K.GREEN)]
    for k, (a, b, c) in enumerate(rows):
        y = 180 + k * 95
        badge(p, 230, y, 280, 74, c, 3900 + k)
        fr.text(a, 230, y, 40, K.CREAM, M=M)
        fr.text(b, 700, y, 40, K.INK, M=M)
    card_grab(fr, M, "hs_swift", (50, 428, 382, 530), 100, 380, 880, t, cue.get("plan", t0 + 0.5), seed=3910, h_css=(424, 534))
    if "tradeoff" in cue and t >= cue["tradeoff"]:
        fr.text("gharana nahi, TRADE-OFF chuno", 540, 805, 54, K.RED_D, M=M)


def step_cta(p, fr, M, t, t0, t1, cue):
    title(fr, M, "Poora feed design chahiye?", color=K.INK, size=56)
    v = spring(prog(t, cue.get("comment", t0 + 1.0), cue.get("comment", t0 + 1.0) + 0.35))
    badge(p, 540, 400, 860 * v + 1, 160, K.RED, 4000)
    fr.text("COMMENT: FEED", 540, 400, 76 * max(0.2, v), K.CREAM, M=M)
    fr.text("DM mein: push vs pull, hybrid + best practices", 540, 580, 42, K.FINE, font="kalam", weight=700, M=M)


STEPS = {"title": step_title, "push": step_push, "pull": step_pull, "qps": step_qps, "pull_detail": step_pull_detail, "gaga": step_gaga,
         "follow500": step_follow500, "tradeoff": step_tradeoff, "answer": step_answer, "cta": step_cta}


def draw(step, t, t0, t1, fr, M, cue=None):
    """Layers the paper, then the step (its real-page cards add their own layers in between), onto fr through M."""
    pp = Pic()
    paper(pp, t)
    fr.layer(pp.transformed(M))
    sub = Pic()
    STEPS[step](sub, fr, M, t, t0, t1, cue or {})
    fr.layer(sub.transformed(M))
