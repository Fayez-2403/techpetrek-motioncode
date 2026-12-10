"""Pack the real media into web/public for the scene:
  seq/L<nn>/   the lecture's clip (its 4 s window, 1.0x) as a JPEG sequence at 24 fps, width --w (560 preview, 1120 final)
  tile/L<nn>/  the same clip, 12 fps at 288 px, for the docked screens on the tower (they keep playing)
  thumbs/<id>.jpg  YouTube thumbnails (480 px) for #01's playlist card
  lectures.json, tokens.json, fonts, logo
    python -X utf8 -P scripts/capture/pack.py [--w 560]
"""
import json, pathlib, shutil, subprocess, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
PUB, CL = ROOT / "web/public", ROOT / "assets/originals/clips"
Wbig = int(sys.argv[sys.argv.index("--w") + 1]) if "--w" in sys.argv else 560
LEC = json.loads((ROOT / "docs/lectures.json").read_text(encoding="utf-8"))
counts = {}


def seq(dst, src, fps, w):
    dst.mkdir(parents=True, exist_ok=True)
    for f in dst.glob("*.jpg"): f.unlink()
    vf = f"fps={fps},scale='min({w},iw)':-2:flags=lanczos"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-t", "4", "-vf", vf, "-q:v", "3", str(dst / "%04d.jpg")], check=True)
    fs = sorted(dst.glob("*.jpg"))
    for k, f in enumerate(fs): f.rename(dst / f"{k:04d}.jpg")
    im = Image.open(dst / "0000.jpg"); return {"n": len(fs), "fps": fps, "w": im.width, "h": im.height}


for r in LEC["lectures"]:
    if not r.get("clip"): continue
    n = f"L{r['n']:02d}"; src = CL / f"{r['n']:02d}.mp4"
    counts[n] = {"big": seq(PUB / "seq" / n, src, 24, Wbig), "tile": seq(PUB / "tile" / n, src, 12, 288)}
    print(n, counts[n]["big"]["w"], "x", counts[n]["big"]["h"], counts[n]["big"]["n"], "frames")
(PUB / "thumbs").mkdir(parents=True, exist_ok=True)
for f in (ROOT / "assets/originals/thumbs").glob("*.jpg"):
    im = Image.open(f).convert("RGB"); im.thumbnail((480, 480), Image.LANCZOS); im.save(PUB / "thumbs" / f.name, quality=90)
(PUB / "seq/counts.json").write_text(json.dumps(counts, indent=1))
shutil.copy(ROOT / "docs/lectures.json", PUB / "lectures.json")
shutil.copy(ROOT / "docs/tokens.json", PUB / "tokens.json")
(PUB / "fonts").mkdir(parents=True, exist_ok=True)
for f in ("Archivo-VF.ttf", "JetBrainsMono-VF.ttf", "Fredoka-VF.ttf"): shutil.copy(ROOT.parent / "repo17-flex/web/public/fonts" / f, PUB / "fonts" / f)
(PUB / "brand").mkdir(parents=True, exist_ok=True); shutil.copy(ROOT.parent / "repo17-flex/public/brand/techpe-trek.jpg", PUB / "brand/techpe-trek.jpg")
print("ok", len(counts), "clips")
