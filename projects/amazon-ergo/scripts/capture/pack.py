"""Pack the real media into web/public for the scene (third-party: git-ignored, re-create with this script):
  seq/chess/     the 10 real board states (rec_demos.mjs)      seq/blackhole/, seq/fourier/   the 30 fps recordings
  img/*.jpg      the launch page's own section captures (grab_page.mjs, grab_ways.mjs) + the launch hero image
  page.json      the exact prompts from the article (with their word counts, checked), the highlight boxes, credits
    python -X utf8 -P scripts/capture/pack.py [--w 540]
"""
import json, pathlib, re, shutil, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
PUB, REC, SS = ROOT / "web/public", ROOT / "assets/originals/rec", ROOT / "assets/screenshots"
Wv = int(sys.argv[sys.argv.index("--w") + 1]) if "--w" in sys.argv else 540
counts = {}


def frames(name, src_dir, w, crop=None):
    out = PUB / "seq" / name; shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
    fs = sorted(src_dir.glob("*.jpg"))
    for k, f in enumerate(fs):
        im = Image.open(f).convert("RGB")
        if crop: im = im.crop(crop)
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(out / f"{k:04d}.jpg", quality=90)
    im0 = Image.open(out / "0000.jpg"); counts[name] = {"n": len(fs), "w": im0.width, "h": im0.height}
    print(name, len(fs), "frames", w)


def img(name, src, w, box=None):
    (PUB / "img").mkdir(parents=True, exist_ok=True); im = Image.open(src).convert("RGB")
    if box: im = im.crop(box)
    s = w / im.width; im = im.resize((w, round(im.height * s)), Image.LANCZOS); im.save(PUB / "img" / f"{name}.jpg", quality=92); return s


fw = 1080 if Wv > 540 else 720
frames("chess", REC / "chess", fw); frames("blackhole", REC / "blackhole", fw); frames("fourier", REC / "fourier", fw, crop=(380, 230, 1000, 850))   # the drawing itself (the star and its circles), 1.74x
HB = json.loads((ROOT / "docs/highlight_boxes.json").read_text())
CW = 1170 if Wv > 540 else 780                                        # captures stay sharp: 1170 = the native DPR-3 width
caps = {}
for name, src, crop, key in [("architecture", "architecture.png", None, "architecture"), ("bedrock", "availability.png", (0, 0, 1170, 1410), "availability"),
                             ("stats", "stats.png", None, "stats"), ("license", "license.png", None, "license"),
                             ("way_hf", "way_hf.png", None, None), ("way_tools", "way_tools.png", None, None), ("way_sagemaker", "way_sagemaker.png", None, None)]:
    s = img(name, SS / src, CW, crop); im = Image.open(PUB / "img" / f"{name}.jpg")
    boxes = {k: [round(v * s) for v in b] for k, b in (HB[key]["boxes"].items() if key else []) if b}
    caps[name] = {"w": im.width, "h": im.height, "boxes": boxes}
img("hero", ROOT / "assets/originals/page/hero.jpg", 1600)
txt = (ROOT / "assets/originals/page/page.txt").read_text(encoding="utf-8").split("\n")
def prompt(starts):
    line = next(l for l in txt if l.startswith(starts)); return {"text": line, "words": len(line.split())}
P = {"chess": prompt("Build a self-contained web page where I can play a full game of chess"),
     "blackhole": prompt("Build a self-contained web page that shows how a black hole"),
     "fourier": prompt("Build a self-contained web page where I draw any shape")}
assert P["chess"]["words"] == 31 and P["blackhole"]["words"] == 24, P               # the article's own counts
print({k: v["words"] for k, v in P.items()})
fi = json.loads((REC / "fourier/info.json").read_text())
(PUB / "page.json").write_text(json.dumps({"prompts": P, "captures": caps, "counts": counts, "fourier": fi,
    "chess_states": json.loads((REC / "chess/states.json").read_text()), "source": "aboutamazon.com/amazon-ergo · 1 Dec 2026"}, ensure_ascii=False, indent=1), encoding="utf-8")
(PUB / "fonts").mkdir(parents=True, exist_ok=True)
for f in ("Archivo-VF.ttf", "JetBrainsMono-VF.ttf"): shutil.copy(ROOT.parent / "repo17-flex/web/public/fonts" / f, PUB / "fonts" / f)
(PUB / "brand").mkdir(parents=True, exist_ok=True); shutil.copy(ROOT.parent / "repo17-flex/public/brand/techpe-trek.jpg", PUB / "brand/techpe-trek.jpg")
print("ok")
