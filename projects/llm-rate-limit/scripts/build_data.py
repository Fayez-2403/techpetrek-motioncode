"""Stage Akshay Shinde's 3 sheets for the page and cut each box of sheet 1 out of the drawing, so the 3D blocks wear the
real drawing on their tops. Box rectangles are in sheet-1 pixels (4096 x 2560): x ranges found by a flood of the boxes'
grey fill (242), tops corrected by eye where the fill ran into the "Rn" label bubble. Writes web/public/img/* and
web/public/boxes.json; a debug overlay goes to out/wip/boxes_debug.jpg.
    python -I scripts/build_data.py
"""
import json, pathlib, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT.parent / "_dl_llm-rate-limit"
PUB = ROOT / "web/public"; (PUB / "img/box").mkdir(parents=True, exist_ok=True); (ROOT / "out/wip").mkdir(parents=True, exist_ok=True)
SHEETS = {"sheet1": "HY3UWIhaIAAURDW.jpg", "sheet2": "HY3UWIkaUAA6hcr.jpg", "sheet3": "HY3UWI2a4AAk16H.jpg"}
BOX = {   # id: (x0, y0, x1, y1, kind)  kind: block = rises as a station; flat = stays drawn
    "client":   (78, 427, 427, 1610, "block"),
    "apigw":    (540, 443, 926, 646, "block"),
    "identity": (1028, 432, 1487, 687, "block"),
    "llmgw":    (1587, 453, 2014, 655, "block"),
    "policy":   (2112, 427, 2615, 808, "block"),
    "quota":    (2712, 437, 3369, 690, "block"),
    "reject":   (3475, 422, 4042, 693, "block"),
    "sched":    (3465, 855, 4043, 1156, "block"),
    "store":    (2636, 809, 2978, 1063, "block"),
    "conc":     (2183, 927, 2590, 1151, "block"),
    "polcfg":   (1638, 799, 2085, 977, "block"),
    "usage":    (1676, 1019, 2112, 1202, "block"),
    "router":   (2793, 1295, 3373, 1589, "block"),
    "provA":    (1761, 1320, 2196, 1470, "block"),
    "provB":    (2209, 1332, 2639, 1494, "block"),
    "self":     (1864, 1497, 2389, 1653, "block"),
    "resp":     (560, 1283, 1595, 1647, "block"),
    "request":  (494, 802, 1533, 1205, "flat"),
    "metering": (1931, 1965, 2491, 2197, "block"),
    "observ":   (2625, 1909, 3991, 2454, "block"),
}
BOX2 = {  # sheet 2, panel Q7 "Distributed quota accounting": the race is played on its own drawing
    "gwA": (114, 1983, 413, 2073), "gwB": (140, 2087, 437, 2178), "gwC": (117, 2194, 414, 2287), "gwN": (143, 2301, 436, 2389), "store2": (713, 2057, 1051, 2308),
    # Q1 "Three independent limits": one panel per column, and its red "RPM ≠ TPM ≠ Concurrency" ellipse; Q5's formula
    "q1rpm": (96, 470, 536, 905), "q1tpm": (530, 470, 950, 905), "q1conc": (955, 470, 1400, 905), "q1neq": (110, 935, 1060, 1075), "q5formula": (1450, 1640, 2090, 1840),
}
BOX1X = {  # sheet 1 extras: the red floor note, in two strips that peel up off the paper
    "never1": (515, 1143, 946, 1190), "never2": (946, 1143, 1302, 1190),
}
from PIL import ImageFilter
up = lambda im: im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
im1 = Image.open(SRC / SHEETS["sheet1"]).convert("RGB"); im2 = Image.open(SRC / SHEETS["sheet2"]).convert("RGB")
for k, f in SHEETS.items():
    Image.open(SRC / f).convert("RGB").save(PUB / f"img/{k}.jpg", quality=92)
for k, (x0, y0, x1, y1, kind) in BOX.items():
    up(im1.crop((x0, y0, x1, y1))).save(PUB / f"img/box/{k}.jpg", quality=93)
for k, (x0, y0, x1, y1) in BOX2.items():
    up(im2.crop((x0, y0, x1, y1))).save(PUB / f"img/box/{k}.jpg", quality=93)
for k, (x0, y0, x1, y1) in BOX1X.items():
    up(im1.crop((x0, y0, x1, y1))).save(PUB / f"img/box/{k}.jpg", quality=93)
dbg = im1.copy(); d = ImageDraw.Draw(dbg)
for k, (x0, y0, x1, y1, kind) in BOX.items():
    d.rectangle((x0, y0, x1, y1), outline=(255, 0, 255), width=6); d.text((x0 + 8, y0 + 8), k, fill=(255, 0, 255))
dbg.resize((2048, 1280)).save(ROOT / "out/wip/boxes_debug.jpg", quality=85)
(PUB / "boxes.json").write_text(json.dumps({"W": im1.width, "H": im1.height, "box": {k: list(v) for k, v in BOX.items()}, "box2": {k: list(v) for k, v in BOX2.items()}, "box1x": {k: list(v) for k, v in BOX1X.items()}}, indent=1))
print("sheets + crops:", len(BOX), "boxes")
