"""Pack the real tool captures into the studio's web/public/ as small JPEG sequences + stills (the scene loads one frame per
seek, so memory stays low). Sources: assets/tools/* (captured by the scripts beside this one)."""
import pathlib, shutil, subprocess
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC, PUB = ROOT / "assets/tools", ROOT / "web/public"


def seq(name, files, size, crop=None):
    out = PUB / "seq" / name
    out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("*.jpg"):
        f.unlink()
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGB")
        if crop:
            im = im.crop(crop(im))
        im.thumbnail((size, size))
        im.save(out / f"{i:04d}.jpg", quality=86)
    print(name, len(files), "frames")
    return len(files)


def from_video(name, mp4, step, size):
    tmp = SRC / f"_{name}_tmp"
    tmp.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(mp4), str(tmp / "%04d.png")], check=True)
    fs = sorted(tmp.glob("*.png"))[::step]
    n = seq(name, fs, size)
    shutil.rmtree(tmp)
    return n


def still(rel, src, size):
    out = PUB / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    im.thumbnail((size, size))
    im.save(out, quality=88)


counts = {}
counts["anatomy"] = seq("anatomy", sorted((SRC / "anatomy").glob("raptor_*.png"))[::4], 640)
orb = sorted((SRC / "3dma").glob("orbit_*.png"))
counts["3dma"] = seq("3dma", orb[0:112:4] + orb[140:341:5], 640)
counts["hyperframes"] = from_video("hyperframes", SRC / "hyperframes/hf_title.mp4", 2, 640)
counts["remotion"] = from_video("remotion", SRC / "remotion/stars.mp4", 2, 640)
counts["tldraw"] = seq("tldraw", sorted((SRC / "tldraw").glob("board_*.png")), 800)
for f in sorted((SRC / "lemo").glob("*.jpg")):
    still(f"img/lemo/{f.stem}.jpg", f, 420)
for f in ("dusk", "atelier", "cobalt"):
    still(f"img/hallmark/{f}.jpg", SRC / "hallmark" / f"{f}.jpg", 900)
for f in ("readme-with", "readme-without"):
    still(f"img/impeccable/{f}.jpg", SRC / "impeccable" / f"{f}.webp", 900)
for f in ("black-hole", "birds-lagoon", "water"):
    still(f"img/vork/{f}.jpg", SRC / "vork" / f"{f}.jpg", 700)
comfy = PUB / "img/comfy"
comfy.mkdir(parents=True, exist_ok=True)
for name, box in (("graph", (370, 175, 1330, 770)), ("graph2", (60, 225, 1330, 1000))):   # crop out the missing-model toast + minimap
    im = Image.open(SRC / "comfy" / f"{name}.png").convert("RGB").crop(box)
    im.thumbnail((1000, 1000))
    im.save(comfy / f"{name}.jpg", quality=88)
still("img/videouse/timeline.jpg", SRC / "videouse/timeline.png", 1400)
(PUB / "models").mkdir(parents=True, exist_ok=True)
for f in ("lighthouse.obj", "lighthouse.mtl"):
    shutil.copy(SRC / "blender" / f, PUB / "models" / f)
(PUB / "brand").mkdir(parents=True, exist_ok=True)
shutil.copy(ROOT / "public/brand/techpe-trek.jpg", PUB / "brand/techpe-trek.jpg")
(PUB / "fonts").mkdir(parents=True, exist_ok=True)
for f in ("Archivo-VF.ttf", "JetBrainsMono-VF.ttf"):
    shutil.copy(ROOT / "public/fonts" / f, PUB / "fonts" / f)
shutil.copy(ROOT.parent / "feed-muqabla/public/fonts/fredoka/Fredoka-VF.ttf", PUB / "fonts/Fredoka-VF.ttf")
shutil.copy(ROOT / "docs/repos.json", PUB / "repos.json")
shutil.copy(ROOT / "DESIGN.md", PUB / "DESIGN.md")
import json
(PUB / "seq/counts.json").write_text(json.dumps(counts, indent=1))
print("counts", counts)
