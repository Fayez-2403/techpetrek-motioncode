"""Split a quote's DOM box that spans two lines into per-line boxes, measured on our own capture (word gaps in the pixels).
The box from a Range over a wrapped sentence is its bounding box, so it also covers the words before the quote on line 1.
Assumes the quote ends the wrapped text on line 2 (true for the easing sentence). Writes box["lines"] into shots.json.
    python scripts/capture/line_boxes.py posting:motion:req easing
"""
import json, sys, pathlib
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]; IMG = ROOT / "web/public/img"
sid, kind = sys.argv[1], sys.argv[2]
J = json.loads((IMG / "shots.json").read_text()); sh = next(s for s in J["shots"] if s["id"] == sid)
b = next(x for x in sh["boxes"] if x["kind"] == kind); D = sh["dpr"]
im = np.asarray(Image.open(IMG / sh["file"]).convert("L")).astype(float)
def words(y0, y1):                        # word spans (css px) in a text band: ink columns, letter gaps < 4.5 css px merged
    ink = (im[int(y0 * D):int(y1 * D), :] < 140).sum(0) > 0; segs, x = [], 0
    while x < len(ink):
        if ink[x]:
            s = x
            while x < len(ink) and ink[x]: x += 1
            if segs and s - segs[-1][1] < 4.5 * D: segs[-1][1] = x
            else: segs.append([s, x])
        else: x += 1
    return [(s / D, e / D) for s, e in segs]
h = b["h"] / 2; l1, l2 = words(b["y"] + 2, b["y"] + h - 2), words(b["y"] + h + 2, b["y"] + b["h"] - 2)
k = len(b["text"].split()); head = l1[-(k - len(l2)):]
b["lines"] = [{"x": head[0][0], "y": b["y"], "w": head[-1][1] - head[0][0], "h": h},
              {"x": l2[0][0], "y": b["y"] + h, "w": l2[-1][1] - l2[0][0], "h": h}]
(IMG / "shots.json").write_text(json.dumps(J, indent=1))
print(f"{sid} {kind}: line 1 {len(head)} words x {head[0][0]:.1f}-{head[-1][1]:.1f}, line 2 {len(l2)} words x {l2[0][0]:.1f}-{l2[-1][1]:.1f}")
