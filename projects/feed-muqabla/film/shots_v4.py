"""Feed ka Muqabla v4: the whole reel is a sung qawwali duet, shown as a split screen.
  top    the ink board (film/board.py): the diagram for what is being sung, one step per piece, real pages in framed cards
  bottom the mehfil: the camera goes to whoever sings (Bhejo left, Maango right, the chorus = wide), the lead's mouth on his
         own sung words, the parties clapping on the beat
  seam   karaoke captions with the line's keyword in a pill (engine.caption_k)
Every frame is a pure function of t."""
import math
import numpy as np

from ink.core import Pic, affine, rect, apply
from ink import palette as K
from .engine import Frame, TL, LINES, TOTAL, cam, prog, eout, spring, lerp, glide, clamp, talk, S, E, P
from . import shots_v3 as B
from . import board as BD

BH = BD.BH
BOARD = TL.get("board", [])
SEQ = [l for l in TL["lines"]]
BHEJO_IDS = [i for i in LINES if LINES[i].get("who") in ("bhejo", "group", "liam")]
MAANGO_IDS = [i for i in LINES if LINES[i].get("who") in ("maango", "group")]


def _mouth(t, who):
    return talk(t, ids=BHEJO_IDS if who == "bhejo" else MAANGO_IDS)


def _chorus(t, party):
    return talk(t, ids=[i for i in LINES if LINES[i].get("who") in ("group", party)])


B.mouth_of = _mouth                       # party() looks these up at call time
B.chorus_mouth = _chorus

FRAMES = {"wide": (540, 1180, 0.98), "group2": (540, 1120, 1.18), "bhejo": (300, 1150, 1.75), "bhejo2": (390, 1160, 1.32),
          "maango": (780, 1150, 1.75), "maango2": (690, 1160, 1.32)}
BOTTOM = [[0, BH], [1080, BH], [1080, 1920], [0, 1920]]


def camB(cx, cy, z):
    return affine(ty=(BH + 1920) / 2 - 960) @ cam(cx, cy, z)


def board_at(t):
    cur = BOARD[0]
    for b in BOARD:
        if t >= b["t0"]:
            cur = b
    return cur


def framing(line, k):
    w = {"amogh": "maango", "liam": "bhejo"}.get(line["who"], line["who"])      # spoken asides: the speaker's own party
    if line.get("scene") == "cta":
        return "wide"
    if w == "group":
        return "wide" if k == 0 else "group2"
    return w if k == 0 else w + "2"


def make_shot(line, k, t0, t1):
    name = framing(line, k)

    def sh(t):
        fr = Frame()
        b = board_at(t)
        u = prog(t, b["t0"], b["t1"])
        zb = 1.0 + 0.03 * eout(u)
        Mb = affine(tx=540, ty=BH / 2) @ affine(sx=zb) @ affine(tx=-540, ty=-BH / 2)
        BD.draw(b["step"], t, b["t0"], b["t1"], fr, Mb, b.get("cue"))
        cx, cy, z = FRAMES[name]
        drift = eout(prog(t, t0, t1))
        M = camB(cx + 20 * drift * (1 if k else -1), cy, z * (1 + 0.04 * drift))
        who = {"amogh": "maango", "liam": "bhejo"}.get(line["who"], line["who"]) if line.get("scene") != "cta" else "liam"
        sing = who in ("bhejo", "maango", "group")
        g = {}
        if who in ("bhejo", "group"):
            g["bhejo"] = 0.5 + 0.5 * math.sin(t * 2.4) if sing else 0.3
        if who in ("maango", "group"):
            g["maango"] = 0.5 + 0.5 * math.sin(t * 2.4 + 1.3)
        close = line.get("scene") in ("bridge", "tag") or who == "liam"
        w = B.stage(t, wah=0.6 if who == "group" else 0.0, gesture=g, lead_dx=B.CLOSE if close else None, harm=not close)
        clip = Pic()
        clip.clip(BOTTOM, w.transformed(M), smooth=False)
        fr.layer(clip)
        seam = Pic()
        seam.fill([[0, BH - 6], [1080, BH - 6], [1080, BH + 6], [0, BH + 6]], K.GOLD, smooth=False)
        fr.layer(seam)
        return fr
    sh.__name__ = f"sh_{line['id'].replace('#', '_')}_{k}_{name}"
    return sh


def sh_brand(t):
    """'Tech pe Trek: complex tech, simple, aur interesting!' Board: COMMENT FEED; below, the camera lifts to the moon = the logo."""
    fr = Frame()
    b = board_at(t)
    BD.draw(b["step"], t, b["t0"], b["t1"], fr, affine(), b.get("cue"))
    t0 = P("cta", 2, -0.1)
    M = camB(600, glide(t, [(t0, 640), (TOTAL, 580)]), glide(t, [(t0, 1.35), (TOTAL, 1.42)]))
    w = B.stage(t, lead_dx=B.CLOSE, harm=False)
    clip = Pic()
    clip.clip(BOTTOM, w.transformed(M), smooth=False)
    fr.layer(clip)
    tl = t0 + 0.05
    sc = lerp(2.4, 1.0, eout(prog(t, tl, tl + 0.3)))
    (mx, my), = apply(M, [[600, 500]])
    zoom = math.sqrt(abs(np.linalg.det(M[:2, :2])))

    def logo(img, scale, sc=sc, show=t >= tl, mx=mx, my=my, zoom=zoom):
        if not show:
            return
        from PIL import Image as I, ImageDraw as D
        lg = I.open(str(B._ROOT / "public/brand/techpe-trek.jpg")).convert("RGBA")
        sz = int(2 * 100 * zoom * sc * scale)
        lg = lg.resize((sz, sz), I.LANCZOS)
        m = I.new("L", lg.size, 0)
        D.Draw(m).ellipse([0, 0, sz - 1, sz - 1], fill=255)
        lg.putalpha(m)
        rgba = img.convert("RGBA")
        rgba.alpha_composite(lg, (int(mx * scale - sz / 2), int(my * scale - sz / 2)))
        img.paste(rgba.convert("RGB"))

    fr.post.append(logo)
    seam = Pic()
    seam.fill([[0, BH - 6], [1080, BH - 6], [1080, BH + 6], [0, BH + 6]], K.GOLD, smooth=False)
    fr.layer(seam)
    return fr


def cut():
    out = []
    prev_who = None
    for i, l in enumerate(SEQ):
        nxt = SEQ[i + 1]["start"] if i + 1 < len(SEQ) else TOTAL
        b = next((x for x in BOARD if x.get("line") == l["id"]), None)
        t_in = 0.0 if i == 0 else (b["t0"] if b else l["start"] - 0.12)
        if l["id"] == "cta":
            out.append((t_in, make_shot(l, 0, t_in, P("cta", 2, -0.1)), True))
            out.append((P("cta", 2, -0.1), sh_brand, False))
            break
        mid = l["phrases"][1]["t0"] - 0.1 if len(l["phrases"]) > 1 else None
        out.append((t_in, make_shot(l, 0, t_in, mid or nxt), prev_who is not None and l["who"] != prev_who))
        if mid:
            out.append((mid, make_shot(l, 1, mid, nxt), False))
        prev_who = l["who"]
    return out


CUT = cut()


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
            ev.append((t0, "whip_hit", 1.4))
        elif k:
            ev.append((t0, "cut_clap", 1.8))
    for b in BOARD:
        c = b.get("cue", {})
        for name in ("reads", "gaga", "plan"):
            if name in c:
                ev.append((c[name], "marker", 0.6))
        if "minute" in c:
            ev.append((c["minute"], "tick_fast", 0.6))
        if "500" in c:
            ev.append((c["500"], "whirr", 0.5))
        for name in ("push", "pull"):
            if name in c:
                ev.append((c[name] + 0.3, "clunk", 0.7))
        if "milao" in c:
            ev.append((c["milao"], "glint", 0.5))
        if "inbox" in c or "maang" in c:
            t_ = c.get("inbox", c.get("maang"))
            for j in range(5):
                ev.append((t_ - 0.2 + 0.12 * j, "pop", 0.2))
    for l in SEQ:
        if l["who"] == "group" and l["scene"] in ("intro", "tag"):
            ev.append((l["end"] + 0.15, "wah", 0.5))
    ev.append((P("cta", 2, -0.05), "brand_sting", 0.75))
    return sorted(ev)
