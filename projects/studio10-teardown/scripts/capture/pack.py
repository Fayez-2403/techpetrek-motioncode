"""Pack the real media into the teardown scene (web/public): clip segments as JPEG sequences at their own speed (1.0x),
stills, before/after halves, the 4 CC BY models, page receipts, fonts, the logo and the real skill names.
    python -E -P scripts/capture/pack.py
"""
import json, pathlib, shutil, subprocess
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
O, S, PUB = ROOT / "assets/originals", ROOT / "assets/screenshots", ROOT / "web/public"
counts = {}


def seq(name, src, t0, t1, fps, w, crop=None):
    out = PUB / "seq" / name; out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("*.jpg"): f.unlink()
    vf = (f"crop={crop}," if crop else "") + f"fps={fps},scale={w}:-2"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(t0), "-to", str(t1), "-i", str(src), "-vf", vf, "-q:v", "3", str(out / "%04d.jpg")], check=True)
    fs = sorted(out.glob("*.jpg"))
    for k, f in enumerate(fs): f.rename(out / f"{k:04d}.jpg")
    counts[name] = {"n": len(fs), "fps": fps}; print(name, len(fs), "frames")


def img(rel, src, size, box=None):
    out = PUB / "img" / rel; out.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    if box: im = im.crop(box)
    im.thumbnail((size, size)); im.save(out, quality=88)


seq("alter", O / "03-alter/alter-launch.mp4", 24.0, 27.0, 24, 640)
seq("kinetic", O / "04-kinetic-film/just-code.mp4", 20.0, 23.5, 30, 640)
seq("loops", O / "07-motion-loops/loops_grid.webm", 0.5, 3.5, 24, 720, crop="1200:460:40:720")
for k in range(8): img(f"content/f{k}.jpg", O / f"01-content-engine/format_{k:02d}.webp", 640)
for k in range(1, 14): img(f"reshoot/s{k:02d}.jpg", O / f"05-reshoot/shot-{k:02d}.webp", 640)
img("reshoot/poster.jpg", O / "05-reshoot/stylized-poster.webp", 1000)
for n in ("model-picker", "panel-3d", "saved-model-result"): img(f"blender/{n}.jpg", O / f"02-blender-plugin/{n}.png", 1100)
for n in ("remove-harbor-stairs", "replace-inside-koi-kite", "render-sketch-kite-town"):    # the guide's before | after composites
    im = Image.open(O / f"08-photoshop-plugin/{n}.jpg"); W, H = im.size
    top, bot = int(H * 0.08), int(H * (0.89 if H < 700 else 0.93))
    img(f"ps/{n}-before.jpg", O / f"08-photoshop-plugin/{n}.jpg", 900, (int(W * 0.016), top, int(W * 0.494), bot))
    img(f"ps/{n}-after.jpg", O / f"08-photoshop-plugin/{n}.jpg", 900, (int(W * 0.506), top, int(W * 0.984), bot))
for k in range(8): img(f"hf/p{k}.jpg", O / f"09-3d-collection/preview_{k:02d}.jpg", 600)
for k in range(6): img(f"academy/c{k}.jpg", O / f"10-academy/course_{k:02d}.jpg", 900)
for pid in ("01-content-engine", "03-alter", "04-kinetic-film", "05-reshoot", "07-motion-loops", "10-academy"):
    img(f"pages/{pid}.jpg", S / f"{pid}_phone_clean.png", 900)
for pid in ("02-blender-plugin", "06-gamedev-os", "08-photoshop-plugin", "09-3d-collection"):
    img(f"pages/{pid}.jpg", S / f"{pid}_desktop.png", 1200, (0, 0, 1440, 900))
(PUB / "models").mkdir(parents=True, exist_ok=True)
for n in ("chest", "biplane", "rover", "dragon"): shutil.copy(ROOT / f"assets/licensed/3d-collection/{n}.glb", PUB / f"models/{n}.glb")
(PUB / "brand").mkdir(parents=True, exist_ok=True); shutil.copy(ROOT.parent / "repo17-flex/public/brand/techpe-trek.jpg", PUB / "brand/techpe-trek.jpg")
(PUB / "fonts").mkdir(parents=True, exist_ok=True)
for f in ("Archivo-VF.ttf", "JetBrainsMono-VF.ttf", "Fredoka-VF.ttf"): shutil.copy(ROOT.parent / "repo17-flex/web/public/fonts" / f, PUB / "fonts" / f)
tree = json.loads((ROOT / "docs/pages/raw/skills.tree.json").read_text())
names = sorted({p["path"].split("/")[1] for p in tree["tree"] if p["path"].startswith("skills/") and p["path"].count("/") == 2 and p["path"].endswith("/SKILL.md")})
(PUB / "skills.json").write_text(json.dumps(names)); print("skills", len(names))
(PUB / "seq/counts.json").write_text(json.dumps(counts, indent=1)); print(counts)
