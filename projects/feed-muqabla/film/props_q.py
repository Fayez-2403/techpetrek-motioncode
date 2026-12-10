"""Props for Feed ka Muqabla (ink-cel, pure functions of t).
  harmonium  a hand-pumped box harmonium: wooden case, ivory/ink keys, folding bellows at the back that open/close
  dholak     a barrel drum with rope tensioning; the skin flexes on a hit
  slip       a paper chit with an inked line of writing (a post)
  cubbies    a wall of pigeonholes = followers' inboxes (each lights when a slip lands)
  clock      a pocket-watch face with a sweeping hand
  lattoo     a spinning top (the feed's 'loading' spinner)
  taraazu    a brass balance scale with two pans (tilt -1..1)
  scroll     the feed: a paper scroll with slips pasted in order
"""
import math
import numpy as np

from ink.core import Pic, ell, arc, rng, rect, boxy
from ink import kit
from ink import palette as K

WOOD = K.mix(K.RED_D, K.INK, 0.25)
WOOD_LI = K.mix(K.RED_D, K.GOLD, 0.35)


def harmonium(p, x, y, s=1.0, pump=0.0, keys_down=(), seed=0, face_word=None):
    """(x, y) = the middle of the case's front-bottom edge. pump 0..1 opens the bellows at the back."""
    w, h = 300 * s, 120 * s
    # bellows behind (a fan of folds that opens)
    open_ = 20 * s + 50 * s * pump
    for k in range(5):
        yy = y - h - 10 * s - k * open_ / 5
        p.shape([[x - w * 0.46, yy], [x + w * 0.46, yy], [x + w * 0.44, yy - open_ / 5 - 4 * s], [x - w * 0.44, yy - open_ / 5 - 4 * s]],
                K.mix(K.CREAM, K.COBALT, 0.2) if k % 2 else K.mix(K.RED_D, K.COBALT, 0.2), w=2.0, seed=seed + k, jit=0.3)
    # case
    C = boxy([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], 14)
    p.shape(C, WOOD, w=3.6, seed=seed + 10, jit=0.6)
    p.fill(boxy([[x - w / 2 + 10 * s, y - 12 * s], [x - w / 2 + 10 * s, y - h + 50 * s], [x + w / 2 - 10 * s, y - h + 50 * s],
                 [x + w / 2 - 10 * s, y - 12 * s]], 10), WOOD_LI, alpha=120)
    # the front grille (carved)
    for i in range(7):
        gx = x - w * 0.36 + i * w * 0.12
        p.ink(arc(gx, y - 36 * s, 14 * s, 18 * s, 180, 360, 8), w=2.2, color=K.GOLD, alpha=220, seed=seed + 20 + i)
    # keyboard on top (a strip, keys as ticks)
    ky = y - h
    p.fill([[x - w * 0.44, ky], [x + w * 0.44, ky], [x + w * 0.40, ky - 28 * s], [x - w * 0.40, ky - 28 * s]], K.mix(K.CREAM, K.GOLD, 0.1), smooth=False)
    for i in range(18):
        kx = x - w * 0.42 + i * w * 0.84 / 17
        dn = 4 * s if i in keys_down else 0
        p.ink([[kx, ky - 26 * s + dn], [kx, ky - 2 * s]], w=1.6, color=K.FINE, taper=(0, 0), seed=seed + 40 + i)
        if i % 7 in (1, 2, 4, 5, 6):
            p.fill(rect(kx + 2 * s, ky - 27 * s + dn, kx + 9 * s, ky - 12 * s + dn, 3), K.INK)
    p.ink([[x - w * 0.44, ky], [x + w * 0.44, ky]], w=3.0, taper=(0, 0), seed=seed + 60)
    # stops (knobs)
    for i in range(4):
        p.dot((x - w * 0.3 + i * w * 0.2, y - h + 40 * s), 7 * s, K.GOLD)
    return (x - w * 0.3, ky - 14 * s), (x + w * 0.25, ky - 14 * s), (x - w * 0.5, y - h - 30 * s)   # key L, key R, bellows grip


def dholak(p, x, y, s=1.0, hit=0.0, seed=0):
    """A barrel drum lying on its side, (x, y) = its centre."""
    L, R = 150 * s, 58 * s
    body = [[x - L, y - R * 0.9], [x - L * 0.5, y - R * 1.12], [x + L * 0.5, y - R * 1.12], [x + L, y - R * 0.9],
            [x + L, y + R * 0.9], [x + L * 0.5, y + R * 1.12], [x - L * 0.5, y + R * 1.12], [x - L, y + R * 0.9]]
    p.shape(body, K.mix(K.RED_D, K.GOLD, 0.2), w=3.4, seed=seed, jit=0.8)
    for k in range(9):                                               # rope zig-zag
        u = k / 8
        xa = x - L * 0.85 + u * L * 1.7
        p.ink([[xa, y - R * 1.05], [xa + L * 0.1, y + R * 1.05]], w=2.0, color=K.CREAM, alpha=220, taper=(0, 0), seed=seed + 2 + k)
    for sx in (-1, 1):
        fl = 1 - 0.15 * hit * (1 if sx < 0 else 0.4)
        p.shape(ell(x + sx * L, y, 26 * s, R * fl, 16), K.mix(K.CREAM, K.GOLD, 0.2), w=3.0, seed=seed + 20 + sx)
    return (x - L - 10 * s, y), (x + L + 10 * s, y)


def slip(p, x, y, s=1.0, rot=0.0, seed=0, color=None, ink_line=True, glow=0.0):
    c = color or K.CREAM
    if glow > 0:
        p.fill(ell(x, y, 80 * s * (1 + glow), 60 * s * (1 + glow), 16), K.mix(K.GOLD_LI, K.CREAM, 0.4), alpha=int(90 * glow))
    co, si = math.cos(rot), math.sin(rot)
    pts = [[-46, -30], [46, -34], [48, 30], [-44, 32]]
    P = [[x + s * (a * co - b * si), y + s * (a * si + b * co)] for a, b in pts]
    p.shape(P, c, w=2.6, seed=seed, jit=0.6)
    if ink_line:
        for j, (a0, a1) in enumerate(((-30, 26), (-30, 10))):
            yy = -10 + j * 18
            p.ink([[x + s * (a0 * co - yy * si), y + s * (a0 * si + yy * co)],
                   [x + s * (a1 * co - yy * si), y + s * (a1 * si + yy * co)]], w=2.0 * s, color=K.FINE, taper=(0.1, 0.4), seed=seed + 1 + j)


def cubbies(p, x0, y0, cols, rows, cw=110, ch=96, lit=None, faces=True, seed=0, slips=None, party=None):
    """A wooden pigeonhole wall. lit[(i, j)] = 0..1 glow; slips[(i, j)] = number of slips inside."""
    lit, slips = lit or {}, slips or {}
    W_, H_ = cols * cw, rows * ch
    p.shape(boxy([[x0 - 24, y0 - 24], [x0 + W_ + 24, y0 - 24], [x0 + W_ + 24, y0 + H_ + 24], [x0 - 24, y0 + H_ + 24]], 20), WOOD, w=4.0,
            seed=seed, jit=0.6)
    for i in range(cols):
        for j in range(rows):
            cx, cy = x0 + i * cw, y0 + j * ch
            g = lit.get((i, j), 0.0)
            inner = K.mix(K.mix(K.RED_D, K.INK, 0.55), K.GOLD_LI, 0.55 * g)
            p.fill(boxy([[cx + 8, cy + 8], [cx + cw - 8, cy + 8], [cx + cw - 8, cy + ch - 8], [cx + 8, cy + ch - 8]], 8), inner)
            n = slips.get((i, j), 0)
            for k in range(min(n, 3)):
                slip(p, cx + cw / 2 + (k - 1) * 6, cy + ch - 30 - k * 8, 0.62, rot=0.1 * (k - 1), seed=seed + 100 + i * 31 + j * 7 + k,
                     ink_line=False)
            if faces:                                               # each box carries its owner's tiny face (a follower)
                fx, fy = cx + cw / 2, cy + ch + 2
                p.fill(ell(fx, fy, 15, 12, 10), K.mix(K.CREAM, K.GOLD, 0.15))
                p.dot((fx - 5, fy - 1), 2.2, K.INK)
                p.dot((fx + 5, fy - 1), 2.2, K.INK)
    return lambda i, j: (x0 + i * cw + cw / 2, y0 + j * ch + ch / 2)


def clock(p, x, y, r=120, frac=0.0, seed=0, glow=0.0):
    if glow:
        p.fill(ell(x, y, r * 1.5, r * 1.5, 24), K.mix(K.RED, K.GOLD, 0.4), alpha=int(70 * glow))
    p.shape(ell(x, y, r + 16, r + 16, 26), K.GOLD, w=4.0, seed=seed, jit=0.5)
    p.shape(ell(x, y, r, r, 26), K.CREAM, w=3.0, seed=seed + 1, jit=0.3)
    p.shape(ell(x, y - r - 30, 24, 20, 12), K.GOLD, w=3.0, seed=seed + 2)
    for k in range(12):
        a = k * math.pi / 6
        p.ink([[x + r * 0.82 * math.sin(a), y - r * 0.82 * math.cos(a)], [x + r * 0.95 * math.sin(a), y - r * 0.95 * math.cos(a)]],
              w=4 if k % 3 == 0 else 2, taper=(0, 0), seed=seed + 3 + k)
    if frac > 0:                                                    # the swept wedge (time passing)
        pts = [[x, y]] + [[x + r * 0.78 * math.sin(a), y - r * 0.78 * math.cos(a)] for a in np.linspace(0, 2 * math.pi * frac, 30)]
        p.fill(pts, K.mix(K.RED, K.CREAM, 0.35), smooth=False, alpha=180)
    a = 2 * math.pi * frac
    p.ink([[x, y], [x + r * 0.8 * math.sin(a), y - r * 0.8 * math.cos(a)]], w=7, taper=(0, 0.6), seed=seed + 20)
    p.ink([[x, y], [x + r * 0.5 * math.sin(a / 12 + 1), y - r * 0.5 * math.cos(a / 12 + 1)]], w=9, taper=(0, 0.5), seed=seed + 21)
    p.dot((x, y), 9, K.INK)


def lattoo(p, x, y, s=1.0, spin=0.0, wobble=0.0, seed=0):
    """A spinning top; (x, y) = the tip on the ground. spin = angle (stripes travel), wobble tilts it."""
    tl = 0.12 * wobble * math.sin(spin * 0.7)
    co, si = math.cos(tl), math.sin(tl)
    def T(a, b):
        return [x + s * (a * co - b * si), y + s * (a * si + b * co)]
    body = [T(0, 0), T(-60, -70), T(-80, -120), T(-64, -160), T(0, -176), T(64, -160), T(80, -120), T(60, -70)]
    p.shape(body, K.RED, w=3.4, seed=seed, jit=0.4)
    for k in range(4):                                              # stripes that travel round = it spins
        ph = (spin * 1.6 + k * math.pi / 2) % (2 * math.pi)
        if math.sin(ph) > -0.2:
            u = math.cos(ph)
            p.ink([T(-70 * u * 0.9 + 0, -150), T(-50 * u, -90), T(-10 * u, -20)], w=8, color=K.GOLD if k % 2 else K.GREEN, taper=(0.2, 0.4),
                  seed=seed + 1 + k)
    p.shape([T(-10, -176), T(10, -176), T(8, -214), T(-8, -214)], K.GOLD_SH, w=2.4, seed=seed + 9)
    for k in range(3):                                              # motion arcs
        a0 = (spin * 40 + k * 120) % 360
        p.ink(arc(x, y - 120 * s, 120 * s, 40 * s, a0, a0 + 70, 8), w=2.4, color=K.CREAM, alpha=160, taper=(0.2, 0.8), seed=seed + 12 + k)


def taraazu(p, x, y, s=1.0, tilt=0.0, seed=0, left=None, right=None):
    """A brass balance on a stand. (x, y) = the pivot. tilt > 0 = the LEFT pan goes down. left/right(p, px, py) draw the
    pans' loads (called in world space after the pans are drawn)."""
    a = 0.32 * tilt
    p.shape([[x - 18 * s, y], [x + 18 * s, y], [x + 30 * s, y + 820 * s], [x - 30 * s, y + 820 * s]], K.GOLD_SH, w=3.4, seed=seed, jit=0.4)
    p.shape(boxy([[x - 180 * s, y + 820 * s], [x + 180 * s, y + 820 * s], [x + 200 * s, y + 870 * s], [x - 200 * s, y + 870 * s]], 12), K.GOLD,
            w=3.6, seed=seed + 1, jit=0.4)
    L = 400 * s
    ex = [(x - L * math.cos(a), y + L * math.sin(a)), (x + L * math.cos(a), y - L * math.sin(a))]
    p.ink([ex[0], (x, y - 6 * s), ex[1]], w=16 * s, color=K.GOLD, taper=(0.1, 0.1), seed=seed + 2, smooth=False)
    p.ink([ex[0], ex[1]], w=4 * s, color=K.GOLD_SH, taper=(0.2, 0.2), seed=seed + 3, smooth=False)
    p.shape(ell(x, y - 6 * s, 30 * s, 30 * s, 16), K.GOLD_LI, w=3.4, seed=seed + 4)
    p.shape([[x - 10 * s, y - 30 * s], [x + 10 * s, y - 30 * s], [x, y - 130 * s]], K.GOLD, w=3.0, seed=seed + 5, jit=0.2)   # the pointer
    pans = []
    for k, (hx, hy) in enumerate(ex):
        py = hy + 330 * s
        for sx in (-1, 1):
            p.ink([[hx, hy], [hx + sx * 150 * s, py]], w=2.4 * s, color=K.GOLD_SH, taper=(0, 0), seed=seed + 10 + k * 2 + sx)
        P = [[hx - 170 * s, py], [hx + 170 * s, py], [hx + 120 * s, py + 60 * s], [hx - 120 * s, py + 60 * s]]
        p.shape(P, K.GOLD, w=3.6, seed=seed + 20 + k, jit=0.4)
        p.fill(ell(hx, py, 170 * s, 22 * s, 18), K.GOLD_LI)
        pans.append((hx, py))
    if left:
        left(p, *pans[0])
    if right:
        right(p, *pans[1])
    return pans


def weight(p, x, y, s=1.0, heavy=True, color=None, seed=0):
    """A load on a pan: heavy = an iron weight (bottom at y); light = a feather."""
    if heavy:
        c = color or K.mix(K.INK, K.COBALT, 0.4)
        p.shape(boxy([[x - 90 * s, y], [x - 70 * s, y - 120 * s], [x + 70 * s, y - 120 * s], [x + 90 * s, y]], 14), c, w=3.6, seed=seed, jit=0.6)
        p.shape(ell(x, y - 140 * s, 34 * s, 22 * s, 12), c, w=3.0, seed=seed + 1)
        p.ink(arc(x, y - 150 * s, 30 * s, 26 * s, 200, 340, 8), w=8 * s, color=c, taper=(0, 0), seed=seed + 2)
    else:
        c = color or K.CREAM
        P = [[x - 100 * s, y - 20 * s], [x - 40 * s, y - 70 * s], [x + 60 * s, y - 90 * s], [x + 110 * s, y - 60 * s], [x + 40 * s, y - 30 * s]]
        p.shape(P, c, w=2.6, seed=seed, jit=0.8)
        p.ink([[x - 110 * s, y - 14 * s], [x + 100 * s, y - 70 * s]], w=3 * s, taper=(0.1, 0.4), seed=seed + 1)
        for k in range(6):
            u = k / 5
            bx, by = x - 80 * s + u * 160 * s, y - 24 * s - u * 44 * s
            p.ink([[bx, by], [bx + 10 * s, by - 26 * s]], w=1.6, color=K.FINE, alpha=180, seed=seed + 2 + k)


def scroll(p, x, y, s=1.0, length=1.0, entries=(), seed=0):
    """The feed: a paper scroll hanging from a rod, unrolled to `length` (0..1); entries = [(color, glow), ...] slips."""
    W_ = 300 * s
    Lh = 700 * s * length
    p.shape(boxy([[x - W_ / 2, y], [x + W_ / 2, y], [x + W_ / 2, y + Lh], [x - W_ / 2, y + Lh]], 16), K.mix(K.CREAM, K.GOLD, 0.15), w=3.4,
            seed=seed, jit=0.5)
    for k, (c, g) in enumerate(entries):
        yy = y + 70 * s + k * 120 * s
        if yy + 50 * s > y + Lh:
            break
        slip(p, x, yy, 2.4 * s, rot=0.0, seed=seed + 10 + k, color=c, glow=g)
    for yy in (y, y + Lh):
        p.shape(boxy([[x - W_ / 2 - 30 * s, yy - 16 * s], [x + W_ / 2 + 30 * s, yy - 16 * s], [x + W_ / 2 + 30 * s, yy + 16 * s],
                      [x - W_ / 2 - 30 * s, yy + 16 * s]], 10), WOOD, w=3.0, seed=seed + 2 + int(yy) % 7, jit=0.3)
        for sx in (-1, 1):
            p.shape(ell(x + sx * (W_ / 2 + 36 * s), yy, 16 * s, 22 * s, 12), K.GOLD, w=2.4, seed=seed + 5 + sx)


def fly(a, b, u, lift=180.0):
    """A point flying from a to b along an arc (u 0..1, eased by the caller)."""
    x = a[0] + (b[0] - a[0]) * u
    y = a[1] + (b[1] - a[1]) * u - lift * math.sin(math.pi * u)
    return x, y
