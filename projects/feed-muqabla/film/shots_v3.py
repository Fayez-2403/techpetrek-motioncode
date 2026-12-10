"""Feed ka Muqabla: the shot list as code. A qawwali muqabla at a night mehfil: Party Bhejo (push, saffron, left) vs
Party Maango (pull, emerald, right). Each lead's mouth flaps with his own voice; the chorus claps on the 100 BPM beat and
sings the refrains; the muqabla's "jawab" (reply) is a whip pan from one party to the other. The fan-out ideas play out
on a pigeonhole wall (followers' inboxes); the trade-off is a brass taraazu; real pages are seen through a jharokha."""
import math, json, pathlib
import numpy as np

from ink.core import Pic, affine, ell, rect, boxy, arc
from ink import kit
from ink import palette as K
from cast import qawwal as Q
from sets import mehfil as MF
from . import props_q as PQ
from .engine import (Frame, S, E, P, Wd, LINES, TOTAL, cam, prog, eout, ein, spring, lerp, keys, glide, step, blinking,
                     shake, breathe, clamp, talk)

_ROOT = pathlib.Path(__file__).resolve().parents[1]
RC = _ROOT / "public" / "receipts"
try:
    BOX = json.loads((_ROOT / "docs" / "grab_boxes.json").read_text(encoding="utf-8"))
except FileNotFoundError:
    BOX = {}
BPM = 100
BEAT = 60 / BPM
LIAM = [l for l in LINES if LINES[l].get("who") == "liam"]
AMOGH = [l for l in LINES if LINES[l].get("who") == "amogh"]


# ---------------- acting ----------------
def mouth_of(t, who):
    sung = [i for i in (("g_bhejo",) if who == "bhejo" else ("g_maango",)) if i in LINES]   # v3: the lead sings his verse
    return talk(t, ids=(LIAM if who == "bhejo" else AMOGH) + sung)


def chorus_mouth(t, party):
    ids = [i for i in ((["p_tek", "u_l", "g_bhejo"] if party == "bhejo" else ["q_tek", "u_a", "g_maango"]) + ["s1"]) if i in LINES]
    return talk(t, ids=ids)


def clap(t, phase=0.0, rate=1.0):
    """Hands' half-gap 0..1: they meet on every beat (rate 2 = on every half beat)."""
    u = ((t / BEAT) * rate + phase) % 1.0
    return min(1.0, abs(math.sin(math.pi * u)) ** 0.55)


def actor(w, name, x, y, s, t, expr, look=(0, 0), hands=None, angles=None, seed=0, rot=0.0, mouth=0.0, squash=0.0,
          hand_pose=None, br=0.006):
    e = "blink" if (expr in ("neutral", "smug", "talk") and blinking(t, seed) and mouth < 0.05) else expr
    loc = {k: ((v[0] - x) / s, (v[1] - y) / s) for k, v in (hands or {}).items()} or None
    fig = Q.figure(name, e, dict(angles or {}), look=look, hands=loc, mouth=mouth, hand_pose=hand_pose)
    sy = s * breathe(t, seed, br) * (1 - 0.12 * squash)
    w.add(fig, affine(tx=x, ty=y, sx=s * (1 + 0.08 * squash), sy=sy, rot=rot))


# party layout in the stage world (frame coords)
LAY = {
    "bhejo": dict(lead=(285, 1456, 0.38), look=(0.7, 0.0), harm=(318, 1504), c=[("bc1", 100, 1312, 0.3, 0.25), ("bc2", 405, 1262, 0.27, 0.6)],
                  dhol=(118, 1400)),
    "maango": dict(lead=(795, 1456, 0.38), look=(-0.7, 0.0), harm=(762, 1504), c=[("mc1", 980, 1312, 0.3, 0.1), ("mc2", 675, 1262, 0.27, 0.45)],
                   dhol=(962, 1400)),
}


def party(w, side, t, sing=None, gesture=0.0, expr=None, clapping=True, wah_hand=0.0, buried=0.0, chorus_expr=None, lead_dx=0.0,
          harm=True, lead_hands=None, lead_pose=None):
    """One qawwal party: two chorus clappers behind, the lead at the harmonium in front. gesture 0..1 lifts the lead's
    free hand into the qawwal's open-palm flourish."""
    L = LAY[side]
    sgn = 1 if side == "bhejo" else -1
    for k, (nm, cx, cy, cs, ph) in enumerate(L["c"]):
        g = clap(t) if clapping else 1.0
        hy = cy - 470 * cs
        d = 12 + 92 * g
        cm = chorus_mouth(t, side)
        actor(w, nm, cx, cy, cs, t, chorus_expr or ("talk" if cm > 0.05 else "joy"), (sgn * 0.5, -0.1),
              {"L": (cx - d * cs, hy - 30 * cs * g), "R": (cx + d * cs, hy - 30 * cs * g)}, seed=40 + k + (0 if side == "bhejo" else 10),
              mouth=cm, hand_pose={"L": "open", "R": "open"})
    dx, dy = L["dhol"]
    hit = clap(t, 0.25, 2.0)
    PQ.dholak(w, dx, dy, 0.55, hit=1 - hit, seed=500 + (0 if side == "bhejo" else 20))
    x, y, s = L["lead"]
    hx, hy = L["harm"]
    x, hx = x + lead_dx, hx + lead_dx
    beat_k = int(t / BEAT)
    pump = 0.5 + 0.5 * math.sin(2 * math.pi * t / (BEAT * 2))
    m = mouth_of(t, side) if sing is None else sing
    e = expr or ("talk" if m > 0.05 else "smug")
    keyL, keyR, grip = PQ.harmonium(Pic(), hx, hy, 0.82, pump=pump)
    # lead hands: one pumps the bellows, the other plays (or rises into the flourish)
    if side == "bhejo":
        grip_pt = (hx - 150, hy - 150 - 30 * pump)
        play = (hx + 70 + 20 * math.sin(t * 9), hy - 118)
        up = (x + 230, y - 560)
        hands = {"L": grip_pt, "R": (lerp(play[0], up[0], gesture), lerp(play[1], up[1], gesture))}
        hp = {"R": "open"} if gesture > 0.3 else None
    else:
        grip_pt = (hx + 150, hy - 150 - 30 * pump)
        play = (hx - 70 - 20 * math.sin(t * 9), hy - 118)
        up = (x - 230, y - 560)
        hands = {"R": grip_pt, "L": (lerp(play[0], up[0], gesture), lerp(play[1], up[1], gesture))}
        hp = {"L": "point"} if gesture > 0.3 else None
    if lead_hands:
        hands = dict(hands, **lead_hands)
    if lead_pose:
        hp = dict(hp or {}, **lead_pose)
    actor(w, side, x, y, s, t, e, L["look"], hands, seed=1 if side == "bhejo" else 2, mouth=m, hand_pose=hp)
    if harm:
        PQ.harmonium(w, hx, hy, 0.82, pump=pump, keys_down=(beat_k % 9, (beat_k * 5) % 13), seed=600 + (0 if side == "bhejo" else 50))


def stage(t, wah=0.0, show=("bhejo", "maango"), sing=None, gesture=None, expr=None, extra=None, banner_r=1.0, chorus_expr=None,
          lead_dx=None, harm=True, lead_hands=None, lead_pose=None, front_extra=None, flip=0.0):
    """The whole mehfil (world = frame coords)."""
    w = Pic()
    w.add(MF.back(t))
    if banner_r > 0:
        MF.banner(w, t, banner_r, flip=flip)
    if extra:
        extra(w)
    g_ = lambda d, k, dflt=None: (d or {}).get(k, dflt)
    for side in show:
        party(w, side, t, sing=g_(sing, side), gesture=g_(gesture, side, 0.0), expr=g_(expr, side), chorus_expr=g_(chorus_expr, side),
              lead_dx=g_(lead_dx, side, 0.0), harm=harm, lead_hands=g_(lead_hands, side), lead_pose=g_(lead_pose, side))
    if front_extra:
        front_extra(w)
    w.add(MF.front(t, wah))
    return w


def banner_text(fr, M, t, reveal=1.0, a=255, text="FEED KA MUQABLA", flip=0.0):
    if reveal < 0.95 or abs(flip - 0.5) < 0.2:
        return
    sw = 4 * math.sin(t * 1.2)
    sq = abs(math.cos(math.pi * flip))
    fr.text(text, 540, 362 + sw, 52 * max(0.3, sq), K.RED_D, font="kalam", weight=700, M=M, alpha=a)




# ---------------- real pages through the jharokha ----------------
from . import props as PR                                            # noqa: E402  (the inked phone)
from ink.core import rng, apply                                      # noqa: E402

# the exact key lines on each capture (CSS px of the 412x880 viewport), measured on the PNGs
KEY = {"hs_gaga": (24, 480, 380, 558), "hs_qps": (50, 425, 388, 502), "hs_swift": (50, 428, 382, 530), "sdp_avoid": (30, 370, 368, 416)}


def _screen(cx, cy, s):
    return cx - 132 * s, cy - 250 * s, cx + 132 * s, cy + 262 * s


def _css(cx, cy, s):
    sx0, sy0, sx1, sy1 = _screen(cx, cy, s)
    sw = sx1 - sx0
    return lambda x, y: (sx0 + x * sw / 412, sy0 + y * sw / 412)


def ring(w, a, b, u, seed=0):
    if u <= 0:
        return
    (x0, y0), (x1, y1) = a, b
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + 20, (y1 - y0) / 2 + 16
    n = max(3, int(40 * u))
    pts = [[cx + rx * math.cos(-2.6 + 6.6 * k / 40), cy + ry * math.sin(-2.6 + 6.6 * k / 40)] for k in range(n)]
    w.ink(pts, w=7, color=K.RED, taper=(0.05, 0.4), pressure=0.3, seed=seed, alpha=235)


def grab_shot(t, t0, t1, img_id, tr, zoom_to=2.45, seed=400, a_to=482, v0=0.0, z0=1.0, a0=1000):
    fr = Frame()
    bg = Pic()
    bg.add(MF.back(t), cam(560, 900, 1.25))
    fr.layer(bg, blur=16)
    cx, cy, s = 540, 960, 1.6
    css = _css(cx, cy, s)
    x0, y0, x1, y1 = KEY[img_id]
    a, b = css(x0, y0), css(x1, y1)
    fx, fy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    v = lerp(v0, 1.0, eout(prog(t, tr - 0.3, tr + 0.12)))
    M = cam(lerp(540, fx, v), lerp(960, fy, v), glide(t, [(t0, z0), (tr - 0.3, max(z0, 1.06)), (tr + 0.12, zoom_to), (t1, zoom_to + 0.07)]))
    w = Pic()
    PR.phone(w, cx, cy, s, seed=300)
    fr.layer(w.transformed(M))
    sx0, sy0, sx1, sy1 = _screen(cx, cy, s)
    fr.image(RC / f"{img_id}.png", M, (sx0, sy0, sx1, sy0 + (sx1 - sx0) * 880 / 412), clip_world=(sx0, sy0, sx1, sy1))
    r_ = Pic()
    ring(r_, a, b, eout(prog(t, tr, tr + 0.35)), seed=seed)
    fr.layer(r_.transformed(M))
    fr.porthole = (540, 880, lerp(a0, a_to, eout(prog(t, t0, t0 + 0.32))))
    return fr


def bg_layer(fr, t, cx=560, cy=900, z=1.25, blur=14):
    bg = Pic()
    bg.add(MF.back(t), cam(cx, cy, z))
    fr.layer(bg, blur=blur)


def trail(w, a, b, u, color, lift=180, seed=0, alpha=170):
    if u <= 0.02:
        return
    pts = [PQ.fly(a, b, eout(k / 12 * u), lift) for k in range(13)]
    w.ink(pts, w=5, color=color, alpha=alpha, taper=(0.6, 0.1), seed=seed)


def flights(w, t, t0, origin, targets, color, stagger=0.05, dur=0.36, lift=180, seed=0, order=None):
    """Slips fly origin -> each target in turn. Returns {index: landed_glow 0..1}."""
    lit = {}
    idx = order if order is not None else list(range(len(targets)))
    for n, k in enumerate(idx):
        tl = t0 + n * stagger
        if t < tl:
            continue
        u = prog(t, tl, tl + dur)
        tgt = targets[k]
        if u < 1:
            trail(w, origin, tgt, u, color, lift, seed + k)
            x, y = PQ.fly(origin, tgt, eout(u), lift)
            PQ.slip(w, x, y, 0.7, rot=0.6 * math.sin(6 * u + k), seed=seed + 50 + k)
        else:
            lit[k] = max(0.0, 1 - (t - tl - dur) / 0.6)
    return lit


def actor_m(w, x, y, s, t, expr, look=(0, 0), hands=None, seed=4, rot=0.0, squash=0.0):
    from cast import munni
    e = "blink" if (expr in ("neutral", "smug") and blinking(t, seed)) else expr
    loc = {k: ((v[0] - x) / s, (v[1] - y) / s) for k, v in (hands or {}).items()} or None
    fig = munni.figure(e, {}, look=look, hands=loc)
    w.add(fig, affine(tx=x, ty=y, sx=s * (1 + 0.06 * squash), sy=s * breathe(t, seed, 0.008) * (1 - 0.1 * squash), rot=rot))


GRID = [(i, j) for j in range(3) for i in range(4)]


# ======================= HOOK =======================
def sh_hook(t):
    """'Twitter pe Lady Gaga ke 31 million followers,' the real page: up to 5 minutes to reach 31 million followers."""
    return grab_shot(t, 0.0, Wd("h1", 1, 9), "hs_gaga", Wd("h1", 1, 6, -0.1), zoom_to=2.5, seed=410, v0=0.75, z0=1.75, a0=620)


def sh_storm(t):
    """'aur ek tweet sab tak pahunchne mein 5 minute tak!' One slip becomes a storm into a wall of inboxes; the clock sweeps."""
    t0 = Wd("h1", 1, 9)
    t5 = Wd("h1", 1, 12, -0.05)
    fr = Frame()
    bg_layer(fr, t, 540, 700, 1.1, 18)
    M = cam(540, glide(t, [(t0, 1150), (t0 + 1.2, 950)]), glide(t, [(t0, 1.45), (t0 + 1.4, 0.92)]))
    w = Pic()
    cols, rows, cw, ch = 9, 13, 120, 104
    x0, y0 = 0, 330
    cen = [(x0 + i * cw + cw / 2, y0 + j * ch + ch / 2) for j in range(rows) for i in range(cols)]
    order = list(rng(77).permutation(len(cen)))
    origin = (540, 1700)
    sub = Pic()
    lit = flights(sub, t, t0 + 0.15, origin, cen, K.GOLD, stagger=0.011, dur=0.4, lift=260, seed=900, order=order)
    PQ.cubbies(w, x0, y0, cols, rows, cw, ch, lit={(k % cols, k // cols): g for k, g in lit.items()},
               slips={(k % cols, k // cols): 1 for k in lit}, faces=True, seed=910)
    w.add(sub)
    kit.hand(w, 540, 1830, s=1.6, rot=0.0, pose="hold", seed=920)
    if t < t0 + 0.2:
        PQ.slip(w, 540, 1700 - 200 * eout(prog(t, t0, t0 + 0.2)), 1.2, seed=921, color=K.GOLD_LI, glow=0.6)
    fr.layer(w.transformed(M))
    if t >= t5 - 0.3:
        c = Pic()
        u = eout(prog(t, t5 - 0.3, t5))
        PQ.clock(c, 540, 1180 + 300 * (1 - u), 150, frac=clamp((t - t5) / 0.6), seed=930, glow=clamp((t - t5) / 0.6))
        fr.layer(c)
    return fr


# ======================= THE MEHFIL =======================
def sh_stage_open(t):
    """'Kyunki feed banane ke do gharane hain. Aaj hoga muqabla!' The two parties face off; the banner drops."""
    t0 = S("s1", -0.2)
    tb = P("s1", 1, -0.1)
    fr = Frame()
    M = cam(540, glide(t, [(t0, 1120), (tb, 1000), (P("h2", 3), 1040)]), glide(t, [(t0, 1.22), (tb, 1.0), (P("h2", 3), 1.08)]))
    br = spring(prog(t, tb, tb + 0.35)) if t >= tb else 0.0
    look_in = t >= P("h2", 0, 0.6)
    w = stage(t, wah=clamp((t - tb - 0.35) / 0.3) * (1 - clamp((t - tb - 1.6) / 0.4)), banner_r=br,
              expr={"bhejo": "smug" if look_in else "neutral"})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t, br)
    return fr


def sh_sawaal(t):
    """'Sawaal ye hai, huzoor, feed banti kaise hai?' Ustad Maango puts the question to the mehfil."""
    t0 = S("h2", -0.05)
    fr = Frame()
    M = cam(lerp(800, 760, eout(prog(t, t0, t0 + 1.5))), 1120, glide(t, [(t0, 1.75), (P("h2", 3), 1.85)]))
    g = 0.5 + 0.5 * math.sin(math.pi * clamp((t - t0) / 1.6))
    w = stage(t, gesture={"maango": g}, expr={"bhejo": "neutral"})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


def sh_gharane(t):
    """'Do gharane hain, aur aaj dono aamne-saamne hain.' The camera crosses the stage from Party Bhejo to Party Maango."""
    t0 = P("h2", 3, -0.05)
    t1 = P("h2", 5)
    fr = Frame()
    u = eout(prog(t, t0 + 0.2, t1 - 0.2))
    M = cam(lerp(300, 780, u), 1150, glide(t, [(t0, 1.55), (t1, 1.45)]))
    w = stage(t, expr={"bhejo": "smug"}, gesture={"bhejo": 0.6 * (1 - u)})
    fr.layer(w.transformed(M))
    return fr


def sh_irshaad(t):
    """'Irshaad, Bhejo ustad!' Ustad Maango opens his palm to Bhejo: the floor is yours."""
    t0 = P("h2", 5)
    fr = Frame()
    M = cam(lerp(790, 740, eout(prog(t, t0, t0 + 1))), 1130, glide(t, [(t0, 2.0), (S("g_bhejo" if "g_bhejo" in LINES else "p1"), 2.1)]))
    g = spring(prog(t, t0, t0 + 0.3))
    w = stage(t, gesture={"maango": g}, lead_pose={"maango": {"L": "open"}})
    fr.layer(w.transformed(M))
    return fr


def sh_bhejo(t):
    """'Hum Bhejo party!' Ustad Bhejo throws up his hand."""
    t0 = S("g_bhejo", -0.1)
    fr = Frame()
    M = cam(lerp(330, 300, eout(prog(t, t0, t0 + 1))), 1130, glide(t, [(t0, 2.15), (Wd("g_bhejo", 0, 3), 2.05)]))
    g = spring(prog(t, P("g_bhejo", 0), P("g_bhejo", 0, 0.3)))
    w = stage(t, gesture={"bhejo": g})
    fr.layer(w.transformed(M))
    return fr


def sh_push(t):
    """'Post aate hi, har follower ke inbox mein copy daal do.' Fan-out on WRITE: copies fly into every inbox."""
    t0 = Wd("g_bhejo", 0, 3, -0.05)
    tf = Wd("g_bhejo", 0, 5)
    fr = Frame()
    bg_layer(fr, t)
    M = cam(560, 1060, glide(t, [(t0, 1.0), (P("g_bhejo", 1), 1.06)]))
    w = Pic()
    x0, y0, cw, ch = 380, 470, 160, 136
    cen = [(x0 + i * cw + cw / 2, y0 + j * ch + ch / 2) for i, j in GRID]
    origin = (382, 1022)
    sub = Pic()
    lit = flights(sub, t, tf, origin, cen, K.RED, stagger=0.06, dur=0.36, lift=160, seed=1000)
    PQ.cubbies(w, x0, y0, 4, 3, cw, ch, lit={GRID[k]: g for k, g in lit.items()}, slips={GRID[k]: 1 for k in lit}, seed=1010)
    pw = Pic()
    party(pw, "bhejo", t, gesture=0.0, harm=False, lead_dx=-120,
          lead_hands={"R": (330, 1180 - 20 * math.sin(t * 6))}, lead_pose={"R": "hold"})
    w.add(pw, affine(tx=200 * (1 - 1.4), ty=1560 * (1 - 1.4), sx=1.4))
    if t < tf + 0.7:
        PQ.slip(w, 382, 1022, 1.4, seed=1020, color=K.CREAM, glow=0.4)
    w.add(sub)
    fr.layer(w.transformed(M))
    return fr


def sh_wajah(t):
    """'Aur iski wajah bhi suniye, huzoor:' Ustad Bhejo, back to speaking, leans in to the mehfil."""
    t0 = S("p2", -0.1)
    fr = Frame()
    M = cam(lerp(300, 330, eout(prog(t, t0, t0 + 1))), 1130, glide(t, [(t0, 2.0), (P("p2", 2), 2.1)]))
    w = stage(t, gesture={"bhejo": 0.4}, expr={"maango": "neutral"})
    fr.layer(w.transformed(M))
    return fr


def sh_qps(t):
    """'Twitter pe 3 lakh reads har second, writes sirf 6,000.' The real page."""
    return grab_shot(t, P("p2", 2, -0.05), P("p2", 4), "hs_qps", P("p2", 2, 0.35), zoom_to=2.45, seed=420)


def sh_work(t):
    """'Toh mehnat likhte waqt karo!' Party Bhejo works at write time: a stream of copies leaves them."""
    t0 = P("p2", 4)
    fr = Frame()
    M = cam(glide(t, [(t0, 300), (S("q1a"), 360)]), 1150, glide(t, [(t0, 1.6), (S("q1a"), 1.5)]))
    w = stage(t, gesture={"bhejo": 0.6 + 0.4 * math.sin(t * 7)}, chorus_expr={"bhejo": "shock"})
    for k in range(22):                                              # a continuous stream of copies to the right
        ph = (t * 1.6 + k / 22) % 1.0
        a = (200 + (k % 3) * 120, 1120 - (k % 4) * 30)
        b = (1300, 600 + (k % 5) * 160)
        x, y = PQ.fly(a, b, ph, 200)
        PQ.slip(w, x, y, 0.6, rot=ph * 4 + k, seed=1100 + k)
    fr.layer(w.transformed(M))
    return fr


def sh_tek_bhejo(t):
    """'kholo toh sab taiyaar,' the whole Party Bhejo sings and claps."""
    t0 = P("g_bhejo", 1, -0.05)
    fr = Frame()
    M = cam(glide(t, [(t0, 420), (Wd("g_bhejo", 1, 4), 360)]), 1100, glide(t, [(t0, 1.3), (Wd("g_bhejo", 1, 4), 1.42)]))
    w = stage(t, wah=0.8, gesture={"bhejo": 1.0})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


def sh_ready(t):
    """'pehle se taiyaar!' Munni opens her inbox: her feed is already full."""
    t0 = Wd("g_bhejo", 1, 4, -0.05)
    fr = Frame()
    bg_layer(fr, t)
    M = cam(540, 1000, glide(t, [(t0, 1.0), (S("p2"), 1.05)]))
    w = Pic()
    PQ.cubbies(w, 120, 560, 1, 1, 300, 260, lit={(0, 0): 0.6}, slips={(0, 0): 3}, faces=False, seed=1200)
    u = spring(prog(t, t0 + 0.05, t0 + 0.45))
    PQ.scroll(w, 690, 380, 1.0, length=max(0.05, u), entries=[(K.CREAM, 0.3), (K.CREAM, 0.3), (K.RED_LI, 0.3), (K.CREAM, 0.3)], seed=1210)
    for k in range(5):
        kit.sparkle(w, 560 + 90 * k, 330 + 60 * math.sin(t * 4 + k), 0.8 * u)
    actor_m(w, 360, 1830, 0.95, t, "joy", (0.8, -0.6), {"R": (520, 1040)}, squash=0.4 * (1 - spring(prog(t, t0, t0 + 0.3))))
    fr.layer(w.transformed(M))
    return fr


def sh_maango(t):
    """'Aur hum Maango party! Kuch mat bhejo.' Ustad Maango's reply (the whip is the jawab)."""
    t0 = S("q1a", -0.2)
    fr = Frame()
    M = cam(lerp(750, 790, eout(prog(t, t0, t0 + 1))), 1130, glide(t, [(t0, 2.15), (S("g_maango"), 2.05)]))
    g = spring(prog(t, P("q1a", 2), P("q1a", 2, 0.3))) if t >= P("q1a", 2) else 0.0
    w = stage(t, gesture={"maango": g}, expr={"bhejo": "neutral"})
    fr.layer(w.transformed(M))
    return fr


def sh_maango_sing(t):
    """'Kuch mat bhejo, kuch mat bhejo,' Ustad Maango sings, one finger up; his party claps behind him."""
    t0 = Wd("g_maango", 0, 0, -0.05)
    fr = Frame()
    M = cam(glide(t, [(t0, 720), (Wd("g_maango", 0, 6), 760)]), 1110, glide(t, [(t0, 1.45), (Wd("g_maango", 0, 6), 1.55)]))
    g = spring(prog(t, t0, t0 + 0.3))
    w = stage(t, wah=0.4, gesture={"maango": g}, lead_pose={"maango": {"L": "point"}})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


def sh_pull(t):
    """'Jab feed khule, tab sabse maang lo.' Fan-out on READ: Munni opens her feed and pulls from everyone she follows."""
    t0 = Wd("g_maango", 0, 6, -0.05)
    tp = Wd("g_maango", 0, 8)
    fr = Frame()
    bg_layer(fr, t)
    M = cam(540, 1060, glide(t, [(t0, 1.0), (P("g_maango", 1), 1.06)]))
    w = Pic()
    x0, y0, cw, ch = 150, 560, 165, 140
    follows = [0, 2, 5, 7, 10]
    cen = [(x0 + i * cw + cw / 2, y0 + j * ch + ch / 2) for i, j in GRID]
    dst = (860, 1150)
    sub = Pic()
    landed = 0
    for n, k in enumerate(follows):
        tl = tp + n * 0.08
        if t < tl:
            continue
        u = prog(t, tl, tl + 0.38)
        if u < 1:
            trail(sub, cen[k], dst, u, K.GREEN, 140, 1300 + k)
            x, y = PQ.fly(cen[k], dst, eout(u), 140)
            PQ.slip(sub, x, y, 0.7, rot=u * 3, seed=1310 + k)
        else:
            landed += 1
    lit = {GRID[k]: (0.7 if t >= tp - 0.3 else 0.0) for k in follows}
    gone = {GRID[k] for n, k in enumerate(follows) if t >= tp + n * 0.08}
    PQ.cubbies(w, x0, y0, 4, 3, cw, ch, lit=lit, slips={g: (0 if g in gone else 1) for g in GRID}, seed=1320)
    open_ = spring(prog(t, t0 + 0.1, t0 + 0.5))
    PQ.scroll(w, 860, 1060, 0.62, length=max(0.05, open_ * 0.8), entries=[(K.GREEN_LI, 0.2)] * landed, seed=1330)
    actor_m(w, 700, 1900, 0.9, t, "joy" if landed else "neutral", (0.6, -0.8), {"R": (820, 1120)})
    w.add(sub)
    fr.layer(w.transformed(M))
    return fr


def sh_tek_maango(t):
    """'likhna sasta, likhna sasta, jab chaaho maango!' the whole Party Maango sings."""
    t0 = P("g_maango", 1, -0.05)
    fr = Frame()
    M = cam(glide(t, [(t0, 660), (Wd("g_maango", 1, 4), 720)]), 1100, glide(t, [(t0, 1.3), (Wd("g_maango", 1, 4), 1.42)]))
    w = stage(t, wah=0.8, gesture={"maango": 1.0})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


# ======================= THE TAUNTS =======================
def sh_star(t):
    """'Lekin superstar post kare toh?' Stop-time: a (fictional) superstar steps on stage and holds up his post."""
    t0 = S("q3", -0.3)
    tp = Wd("q3", 1, 1)
    fr = Frame()
    M = cam(540, 1060, glide(t, [(t0, 1.0), (P("q3", 2), 1.1)]))

    def star(w):
        for g, al in ((1.0, 40), (0.7, 60)):                         # the spotlight
            w.fill([[540 - 60 * g, 100], [540 + 60 * g, 100], [540 + 330 * g, 1560], [540 - 330 * g, 1560]], K.mix(K.GOLD_LI, K.CREAM, 0.4),
                   smooth=False, alpha=al)
        x = lerp(1250, 540, eout(prog(t, t0, t0 + 0.55)))
        hold = (x + 150, lerp(1100, 700, spring(prog(t, tp - 0.15, tp + 0.15))))
        actor(w, "star", x, 1600, 0.4, t, "smug", (0.0, -0.2), {"R": hold}, seed=9, hand_pose={"R": "hold"})
        if t >= tp - 0.15:
            PQ.slip(w, hold[0] + 10, hold[1] - 60, 1.1, seed=1400, color=K.GOLD_LI, glow=0.8)
            kit.sparkle(w, hold[0] + 60, hold[1] - 110, 1.0)
    w = stage(t, front_extra=star, expr={"bhejo": "shock", "maango": "smug"}, chorus_expr={"bhejo": "shock", "maango": "shock"})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


def sh_avalanche(t):
    """'31 million inbox bharoge?' The wall of inboxes never ends; Party Bhejo is buried in copies."""
    t0 = P("q3", 2)
    fr = Frame()
    z = glide(t, [(t0, 1.05), (P("q3", 3), 0.42)])
    M = cam(540, glide(t, [(t0, 1300), (P("q3", 3), 960)]), z)
    w = Pic()
    w.fill(rect(-1400, -1600, 2500, 3600), K.NIGHT)
    cols, rows, cw, ch = 24, 34, 100, 88
    x0, y0 = 540 - cols * cw / 2, 960 - rows * ch / 2 - 300
    n_lit = int(clamp((t - t0) / 1.2) * cols * rows)
    order = list(rng(88).permutation(cols * rows))[:n_lit]
    PQ.cubbies(w, x0, y0, cols, rows, cw, ch, lit={(k % cols, k // cols): 0.5 for k in order}, slips={(k % cols, k // cols): 1 for k in order},
               faces=False, seed=1500)
    r = rng(1501)
    for k in range(60):                                              # copies raining down
        x = r.uniform(-900, 2000)
        y = ((t - t0) * r.uniform(700, 1300) + r.uniform(0, 3000)) % 3600 - 1200
        PQ.slip(w, x, y, r.uniform(0.6, 1.0), rot=t * 3 + k, seed=1510 + k)
    hh = 140 + 520 * eout(prog(t, t0, P("q3", 3)))                   # the heap burying Party Bhejo
    party(w, "bhejo", t, harm=False, expr="shock", chorus_expr="shock", gesture=1.0)
    w.fill([[-200, 1700], [80, 1700 - hh * 0.8], [300, 1700 - hh], [520, 1700 - hh * 0.7], [800, 1700], [800, 2300], [-200, 2300]],
           K.mix(K.CREAM, K.GOLD, 0.15))
    for k in range(40):
        u = k / 39
        x = -150 + 900 * u + r.uniform(-30, 30)
        y = 1700 - hh * math.sin(math.pi * min(1, u * 1.1)) * 0.9 + r.uniform(0, 160)
        PQ.slip(w, x, y, 0.9, rot=r.uniform(-1, 1), seed=1560 + k)
    fr.layer(w.transformed(M))
    return fr


def sh_clock(t):
    """'Wahi 5 minute!' The clock again; Ustad Maango, smug, behind it."""
    t0 = P("q3", 3)
    fr = Frame()
    bgp = stage(t, expr={"maango": "smug"}, gesture={"maango": 0.8})
    fr.layer(bgp.transformed(cam(790, 1100, 1.7)), blur=9)
    w = Pic()
    u = spring(prog(t, t0 - 0.1, t0 + 0.2))
    PQ.clock(w, 540, 900, 260 * u + 1, frac=clamp((t - t0) / 0.9), seed=1600, glow=clamp((t - t0) / 0.9))
    fr.layer(w)
    return fr


def sh_retort(t):
    """'Aur tumhara user 500 logon ko follow kare?' Ustad Bhejo's jawab: he points straight at Maango."""
    t0 = S("p3", -0.1)
    fr = Frame()
    M = cam(lerp(300, 340, eout(prog(t, t0, t0 + 1))), 1130, glide(t, [(t0, 2.15), (P("p3", 2), 2.05)]))
    pt = spring(prog(t, S("p3", 0.1), S("p3", 0.4)))
    w = stage(t, lead_hands={"bhejo": {"R": (lerp(400, 560, pt), lerp(1250, 900, pt))}}, lead_pose={"bhejo": {"R": "point"}},
              expr={"maango": "shock"})
    fr.layer(w.transformed(M))
    return fr


def sh_500(t):
    """'Har baar 500 jagah se maangoge?' Munni runs the length of a wall of inboxes, pulling from each."""
    t0 = P("p3", 2)
    t1 = P("p3", 3)
    fr = Frame()
    u = prog(t, t0, t1 + 0.2)
    cxw = lerp(500, 3300, u)
    M = cam(cxw, 980, 1.0)
    w = Pic()
    w.fill(rect(-200, -200, 4300, 2300), K.CREAM)
    w.fill(rect(-200, 1500, 4300, 2300), K.MARBLE_SH)
    cols, cw, ch = 34, 120, 110
    done = lambda i: i * cw < cxw - 120
    PQ.cubbies(w, 0, 560, cols, 3, cw, ch, lit={(i, j): (0.6 if done(i) else 0.0) for i in range(cols) for j in range(3)},
               slips={(i, j): (0 if done(i) else 1) for i in range(cols) for j in range(3)}, seed=1700)
    mx = cxw + 40
    bob = abs(math.sin(t * 14)) * 30
    actor_m(w, mx, 1820 - bob, 0.85, t, "shock", (0.9, -0.5), {"R": (mx + 160, 1000 + 40 * math.sin(t * 14)), "L": (mx - 150, 1300)},
            rot=0.12)
    for k in range(4):                                               # speed lines
        w.ink([[mx - 260 - 60 * k, 1500 + 60 * k], [mx - 480 - 60 * k, 1500 + 60 * k]], w=4, color=K.FINE, alpha=150, taper=(0.1, 0.8), seed=1710 + k)
    fr.layer(w.transformed(M))
    return fr


def sh_lattoo(t):
    """'Feed ghoomti rahegi!' Her feed won't load: a lattoo spins and spins."""
    t0 = P("p3", 3)
    fr = Frame()
    bg_layer(fr, t)
    M = cam(540, 1000, glide(t, [(t0, 1.0), (S("j1"), 1.07)]))
    w = Pic()
    PQ.scroll(w, 330, 520, 0.8, length=0.7, entries=[], seed=1800)
    PQ.lattoo(w, 470, 1360, 2.1, spin=t * 9, wobble=1.0, seed=1810)
    actor_m(w, 900, 1900, 0.92, t, "neutral", (-0.9, 0.6), {"L": (760, 1240)})
    fr.layer(w.transformed(M))
    return fr


# ======================= THE TARAAZU (trade-off) =======================
def _tilt(t):
    a = 0.0
    if t >= P("j1", 3):
        a = spring(prog(t, P("j1", 3), P("j1", 3, 0.5)))
    if t >= P("j1b", 1):
        a = 1 - spring(prog(t, P("j1b", 1), P("j1b", 1, 0.6)))
    return a


def taraazu_world(t, fr, M):
    w = Pic()
    tl = _tilt(t)

    def left(p, px, py):
        if t >= P("j1", 2, -0.1):
            PQ.weight(p, px - 60, py - 4 - 120 * (1 - eout(prog(t, P("j1", 2, -0.1), P("j1", 2, 0.2)))), 0.8, heavy=False, seed=1900)
        if t >= P("j1", 3, -0.15):
            PQ.weight(p, px + 70, py - 4 - 500 * (1 - eout(prog(t, P("j1", 3, -0.15), P("j1", 3)))), 0.9, heavy=True, color=K.RED_D, seed=1910)

    def right(p, px, py):
        if t >= P("j1b", 0, 0.2):
            PQ.weight(p, px + 60, py - 4 - 120 * (1 - eout(prog(t, P("j1b", 0, 0.2), P("j1b", 0, 0.5)))), 0.8, heavy=False, seed=1920)
        if t >= P("j1b", 1, -0.15):
            PQ.weight(p, px - 70, py - 4 - 500 * (1 - eout(prog(t, P("j1b", 1, -0.15), P("j1b", 1)))), 0.9, heavy=True, color=K.GREEN_D, seed=1930)
    pans = PQ.taraazu(w, 540, 700, 0.82, tilt=tl, seed=1950, left=left, right=right)
    fr.layer(w.transformed(M))
    (lx, ly), (rx, ry) = pans
    fr.text("PUSH", lx, ly + 100, 76, K.RED, stroke=7, M=M)
    fr.text("PULL", rx, ry + 100, 76, K.GREEN, stroke=7, M=M)
    if t >= P("j1", 2):
        fr.text("READ", lx - 60, ly - 150, 40, K.CREAM, stroke=6, M=M)
    if t >= P("j1", 3):
        fr.text("WRITE", lx + 70, ly - 250, 40, K.CREAM, stroke=6, M=M)
    if t >= P("j1b", 0, 0.3):
        fr.text("WRITE", rx + 60, ry - 150, 40, K.CREAM, stroke=6, M=M)
    if t >= P("j1b", 1):
        fr.text("READ", rx - 70, ry - 250, 40, K.CREAM, stroke=6, M=M)


def sh_scale_l(t):
    """'Sach kahun? Push mein padhna fast, par likhna mehnga.' Read is a feather, write an iron weight: the pan drops."""
    t0 = S("j1", -0.2)
    fr = Frame()
    fr.layer(stage(t, expr={"bhejo": "talk"}).transformed(cam(540, 1150, 1.15)), blur=12)
    M = cam(glide(t, [(t0, 470), (P("j1", 3), 400)]), glide(t, [(t0, 940), (P("j1", 3), 980)]), glide(t, [(t0, 1.05), (P("j1", 3), 1.16)]))
    taraazu_world(t, fr, M)
    return fr


def sh_scale_r(t):
    """'Aur Pull mein likhna sasta, par padhna slow.' The other pan takes the weight: the beam swings level."""
    t0 = S("j1b")
    fr = Frame()
    fr.layer(stage(t).transformed(cam(540, 1150, 1.15)), blur=12)
    M = cam(glide(t, [(t0, 400), (t0 + 0.5, 680), (P("j1b", 1, 0.3), 680), (S("j2"), 540)]),
            glide(t, [(t0, 980), (P("j1b", 1, 0.3), 980), (S("j2"), 960)]),
            glide(t, [(t0, 1.16), (P("j1b", 1, 0.3), 1.16), (S("j2"), 0.98)]))
    taraazu_world(t, fr, M)
    return fr


# ======================= MILAN (the hybrid) =======================
CLOSE = {"bhejo": 120, "maango": -120}


def sh_milan(t):
    """'Toh faisla? Dono ka milan!' The two leads scoot in and clasp hands."""
    t0 = S("j2", -0.2)
    tm = Wd("j2", 1, 2, edge="t1") - 0.05          # hands meet as "milan" ends (the clasp sound sits after the word)
    fr = Frame()
    M = cam(540, glide(t, [(t0, 1100), (tm, 1060)]), glide(t, [(t0, 1.5), (tm, 1.25), (P("j2", 2), 1.22)]))
    v = spring(prog(t, tm - 0.15, tm + 0.15)) if t >= tm - 0.15 else 0.0
    w = stage(t, wah=v, lead_dx={k: d * eout(prog(t, t0, t0 + 0.6)) for k, d in CLOSE.items()}, harm=False,
              lead_hands={"bhejo": {"R": (lerp(470, 532, v), lerp(1240, 1020, v))}, "maango": {"L": (lerp(610, 548, v), lerp(1240, 1020, v))}},
              lead_pose={"bhejo": {"R": "open"}, "maango": {"L": "open"}}, expr={"bhejo": "joy", "maango": "joy"})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


def sh_hybrid(t):
    """'Aam logon ke posts bhejo, superstar ke posts maango,' Ordinary posts fan out; the superstar's stays in his box."""
    t0 = P("j2", 2)
    ts = P("j2", 3)
    fr = Frame()
    bg_layer(fr, t)
    M = cam(540, 1040, glide(t, [(t0, 1.0), (S("j3"), 1.05)]))
    w = Pic()
    x0, y0, cw, ch = 150, 700, 165, 140
    cen = [(x0 + i * cw + cw / 2, y0 + j * ch + ch / 2) for i, j in GRID]
    sub = Pic()
    lit = flights(sub, t, t0 + 0.1, (150, 1320), cen, K.RED, stagger=0.05, dur=0.34, lift=160, seed=2000)
    PQ.cubbies(w, x0, y0, 4, 3, cw, ch, lit={GRID[k]: g for k, g in lit.items()}, slips={GRID[k]: 1 for k in lit}, seed=2010)
    gx, gy = 820, 450                                                # the superstar's own box: his post stays home
    PQ.cubbies(w, gx - 110, gy - 100, 1, 1, 220, 200, lit={(0, 0): 0.9}, slips={(0, 0): 1}, faces=False, seed=2020)
    PQ.slip(w, gx, gy + 30, 1.3, seed=2021, color=K.GOLD_LI, glow=0.5)
    kit.sparkle(w, gx + 80, gy - 60, 1.0)
    if t >= ts - 0.1:
        u = (t - ts) * 2.5
        rr = 170 + 20 * math.sin(u * 3)
        w.ink([[gx + rr * math.cos(a), gy + rr * 0.9 * math.sin(a)] for a in np.linspace(0, 2 * math.pi * clamp((t - ts + 0.1) / 0.35), 30)],
              w=8, color=K.GREEN, taper=(0.05, 0.3), seed=2022)
    PQ.slip(w, 150, 1320, 1.0, seed=2030, glow=0.3)
    w.add(sub)
    fr.layer(w.transformed(M))
    fr.text("SUPERSTAR", gx, gy - 160, 40, K.GOLD_LI, stroke=6, M=M)
    return fr


def sh_merge(t):
    """'aur feed khulte hi dono mila do.' Munni opens her feed: her pushed posts + the superstar's, pulled, merge in order."""
    t0 = S("j3", -0.05)
    fr = Frame()
    bg_layer(fr, t)
    M = cam(540, 1000, glide(t, [(t0, 1.0), (P("j3", 1), 1.05)]))
    w = Pic()
    PQ.cubbies(w, 120, 520, 1, 1, 300, 260, lit={(0, 0): 0.6}, slips={(0, 0): 3}, faces=False, seed=2100)
    gx, gy = 900, 420
    PQ.cubbies(w, gx - 110, gy - 100, 1, 1, 220, 200, lit={(0, 0): 0.9}, slips={(0, 0): 0}, faces=False, seed=2101)
    tp = t0 + 0.35
    u = prog(t, tp, tp + 0.45)
    dst = (600, 830)
    if 0 < u < 1:
        trail(w, (gx, gy), dst, u, K.GREEN, 120, 2102)
        x, y = PQ.fly((gx, gy), dst, eout(u), 120)
        PQ.slip(w, x, y, 1.1, seed=2103, color=K.GOLD_LI, glow=0.6)
    ent = [(K.CREAM, 0.2), (K.GOLD_LI, 0.7), (K.CREAM, 0.2), (K.CREAM, 0.2)] if u >= 1 else [(K.CREAM, 0.2), (K.CREAM, 0.2), (K.CREAM, 0.2)]
    PQ.scroll(w, 600, 700, 0.95, length=max(0.05, spring(prog(t, t0, t0 + 0.4)) * 0.9), entries=ent, seed=2110)
    actor_m(w, 300, 1880, 0.95, t, "joy" if u >= 1 else "neutral", (0.8, -0.6), {"R": (440, 1060)})
    fr.layer(w.transformed(M))
    return fr


def sh_swift(t):
    """'Twitter ka plan bhi yahi tha!' The real page: for Taylor Swift, merge in her timeline at read time."""
    return grab_shot(t, P("j3", 1, -0.05), S("u_l", -0.2), "hs_swift", P("j3", 1, 0.2), zoom_to=2.45, seed=430)


def sh_usool(t):
    """'Gharana nahi, trade-off chuno!' Both parties sing it together."""
    t0 = S("u_l", -0.2)
    fr = Frame()
    M = cam(540, glide(t, [(t0, 1020), (S("cta"), 1060)]), glide(t, [(t0, 1.02), (S("cta"), 1.12)]))
    w = stage(t, wah=1.0, gesture={"bhejo": 1.0, "maango": 1.0}, lead_dx=CLOSE, harm=False, expr={"bhejo": "talk", "maango": "talk"},
              sing={"bhejo": talk(t, ids=["u_l"]), "maango": talk(t, ids=["u_a"])})
    fr.layer(w.transformed(M))
    banner_text(fr, M, t)
    return fr


def sh_cta(t):
    """'Comment karo FEED, poora design DM mein.' The banner turns over: COMMENT: FEED."""
    t0 = S("cta", -0.1)
    tf = P("cta", 1, -0.2)
    fr = Frame()
    M = cam(540, glide(t, [(t0, 900), (P("cta", 1, 0.4), 560)]), glide(t, [(t0, 1.15), (P("cta", 1, 0.4), 1.55)]))
    fl = eout(prog(t, tf, tf + 0.35))
    w = stage(t, gesture={"bhejo": 1.0, "maango": 1.0}, lead_dx=CLOSE, harm=False, flip=fl)
    fr.layer(w.transformed(M))
    banner_text(fr, M, t, text="FEED KA MUQABLA" if fl < 0.5 else "COMMENT: FEED", flip=fl)
    return fr


def sh_brand(t):
    """'Tech pe Trek!' The camera lifts to the moon; the moon is the logo."""
    t0 = P("cta", 2, -0.1)
    fr = Frame()
    M = cam(600, glide(t, [(t0, 620), (TOTAL, 540)]), glide(t, [(t0, 1.55), (TOTAL, 1.62)]))
    w = stage(t, lead_dx=CLOSE, harm=False)
    fr.layer(w.transformed(M))
    tl = t0 + 0.05
    sc = lerp(2.6, 1.0, eout(prog(t, tl, tl + 0.3)))
    (mx, my), = apply(M, [[600, 500]])
    zoom = math.sqrt(abs(np.linalg.det(M[:2, :2])))

    def logo(img, scale, sc=sc, show=t >= tl, mx=mx, my=my, zoom=zoom):
        if not show:
            return
        from PIL import Image as I, ImageDraw as D
        lg = I.open(str(_ROOT / "public/brand/techpe-trek.jpg")).convert("RGBA")
        sz = int(2 * 100 * zoom * sc * scale)
        lg = lg.resize((sz, sz), I.LANCZOS)
        m = I.new("L", lg.size, 0)
        D.Draw(m).ellipse([0, 0, sz - 1, sz - 1], fill=255)
        lg.putalpha(m)
        rgba = img.convert("RGBA")
        rgba.alpha_composite(lg, (int(mx * scale - sz / 2), int(my * scale - sz / 2)))
        img.paste(rgba.convert("RGB"))

    fr.post.append(logo)
    return fr


def cut():
    return [
        (0.0, sh_hook, False),
        (Wd("h1", 1, 9), sh_storm, True),
        (S("s1", -0.2), sh_stage_open, True),
        (S("h2", -0.05), sh_sawaal, False),
        (P("h2", 3, -0.05), sh_gharane, False),
        (P("h2", 5), sh_irshaad, False),
        (S("g_bhejo", -0.1), sh_bhejo, True),
        (Wd("g_bhejo", 0, 3, -0.05), sh_push, False),
        (P("g_bhejo", 1, -0.05), sh_tek_bhejo, False),
        (Wd("g_bhejo", 1, 4, -0.05), sh_ready, False),
        (S("p2", -0.1), sh_wajah, False),
        (P("p2", 2, -0.05), sh_qps, True),
        (P("p2", 4), sh_work, True),
        (S("q1a", -0.2), sh_maango, True),
        (Wd("g_maango", 0, 0, -0.05), sh_maango_sing, False),
        (Wd("g_maango", 0, 6, -0.05), sh_pull, False),
        (P("g_maango", 1, -0.05), sh_tek_maango, False),
        (S("q3", -0.3), sh_star, False),
        (P("q3", 2), sh_avalanche, True),
        (P("q3", 3), sh_clock, False),
        (S("p3", -0.1), sh_retort, True),
        (P("p3", 2), sh_500, False),
        (P("p3", 3), sh_lattoo, False),
        (S("j1", -0.2), sh_scale_l, True),
        (S("j1b"), sh_scale_r, False),
        (S("j2", -0.2), sh_milan, True),
        (P("j2", 2), sh_hybrid, False),
        (S("j3", -0.05), sh_merge, False),
        (P("j3", 1, -0.05), sh_swift, True),
        (S("u_l", -0.2), sh_usool, True),
        (S("cta", -0.1), sh_cta, False),
        (P("cta", 2, -0.1), sh_brand, False),
    ]


def _snap(cs):
    """v2: every cut moves onto the song's nearest measured beat when one is within 0.15 s (audio/song/beats_v2.npy)."""
    import os as _os
    ver = _os.environ.get("BERTH_VER", "v1")
    bp = _ROOT / "audio" / "song" / f"beats_{ver}.npy"
    if ver == "v1" or not bp.exists():
        return cs
    beats = np.load(bp)
    out = []
    for t0, fn, wh in cs:
        if t0 > 0:
            k = int(np.argmin(np.abs(beats - t0)))
            if abs(beats[k] - t0) <= 0.15:
                t0 = float(beats[k])
        out.append((t0, fn, wh))
    return out


CUT = _snap(cut()) if ("g_bhejo" in LINES or "p1" in LINES) else []      # v4 imports this module for its helpers only


def shot_at(t):
    i = 0
    for k, (t0, fn, wh) in enumerate(CUT):
        if t >= t0:
            i = k
    return i


def events():
    ev = []
    for k, (t0, fn, wh) in enumerate(CUT):
        if wh and k:
            ev.append((t0 - 0.1, "whoosh", 0.55))
            ev.append((t0, "whip_hit", 1.6))
        elif k:
            ev.append((t0, "cut_clap" if "g_bhejo" in LINES else "cut_tick", 2.4 if "g_bhejo" in LINES else 0.55))   # v3: a qawwali clap on each cut
    for k in range(12):                                              # push: copies land
        ev.append((Wd("g_bhejo", 0, 5) + k * 0.06 + 0.36, "pop", 0.18))
    for k in range(5):                                               # pull: slips arrive
        ev.append((Wd("g_maango", 0, 8) + k * 0.08 + 0.38, "pop", 0.22))
    for k in range(4):
        ev.append((P("j2", 2) + 0.1 + k * 0.15 + 0.34, "pop", 0.22))
    ev += [(0.0, "open_hit", 0.8), (Wd("h1", 1, 6, -0.1), "marker", 0.6), (Wd("h1", 1, 9, 0.15), "flutter", 0.7),
           (Wd("h1", 1, 12, -0.05), "tick_fast", 0.5), (P("s1", 1, -0.1), "flip", 0.6), (P("s1", 1, 0.5), "wah", 0.45),
           (P("h2", 5), "tap", 0.5),
           (E("g_bhejo", -0.3), "wah", 0.5), (P("p2", 2, 0.35), "marker", 0.6), (P("p2", 4), "flutter", 0.5),
           (Wd("g_bhejo", 1, 4), "glint", 0.4), (Wd("g_maango", 0, 0), "tap", 0.4), (Wd("g_maango", 1, 6, edge="t1"), "wah", 0.5),
           (Wd("q3", 1, 1), "glint", 0.8), (Wd("q3", 1, 1, 0.1), "ooh", 0.6), (P("q3", 2), "flutter", 0.9),
           (P("q3", 2, 0.4), "thunder_soft", 0.5), (P("q3", 3), "tick_fast", 0.6), (P("q3", 3, 0.9), "clock_bell", 0.6),
           (S("p3", 0.1), "slap", 0.5), (P("p3", 2), "steps_run", 0.6), (P("p3", 3), "whirr", 0.6),
           (P("j1", 2, 0.15), "feather", 0.6), (P("j1", 3), "clunk", 0.9), (P("j1b", 0, 0.45), "feather", 0.6), (P("j1b", 1), "clunk", 0.9),
           (Wd("j2", 1, 2, edge="t1") + 0.15, "clasp", 0.55), (Wd("j2", 1, 2, edge="t1") + 0.35, "wah", 0.5), (P("j2", 3), "glint", 0.6), (S("j3", 0.3), "slide", 0.6),
           (S("j3", 0.8), "success", 0.5), (P("j3", 1, 0.2), "marker", 0.6), (E("u_l", 0.05), "wah", 0.7),
           (P("cta", 1, -0.2), "flip", 0.7), (P("cta", 2, -0.05), "brand_sting", 0.75)]
    return sorted(ev)
