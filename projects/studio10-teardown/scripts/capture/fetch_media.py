"""Download the real media each linked page exposes (the receipts the reel shows), into assets/originals/<id>/.
Sizes are checked first (HEAD); anything over --max MB is skipped. Third-party media: Scenario's own showcase pages,
GitHub READMEs (GPL-3.0 / MIT repos) and the CC BY 4.0 dataset; credited in docs/asset_manifest.csv.
    python -E -P scripts/capture/fetch_media.py [--max 120]
"""
import json, pathlib, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "assets/originals"
MAX = float(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else 120
UA = {"User-Agent": "Mozilla/5.0 (reel-research)"}
P = lambda i: json.loads((ROOT / f"docs/pages/{i}.json").read_text(encoding="utf-8"))
SC = "https://www.scenario.com/explorations"
GH = "https://raw.githubusercontent.com/scenario-labs"
jobs = []
ce = [i["src"] for i in P("01-content-engine")["images"] if i["w"] == 720][:8]
jobs += [("01-content-engine", f"format_{k:02d}.webp", u) for k, u in enumerate(ce)]
jobs += [("02-blender-plugin", n, f"{GH}/blender-plugin/main/docs/images/{n}") for n in
         ("model-picker.png", "panel-3d.png", "panel-video.png", "composer.png", "saved-model-result.png", "panel-3d-animate.png")]
jobs += [("03-alter", "original.mp4", f"{SC}/alter/media/take/original.mp4"), ("03-alter", "alter-launch.mp4", f"{SC}/alter/media/film/alter-launch.mp4")]
jobs += [("03-alter", f"{n}.webp", f"{SC}/alter/media/take/{n}.webp") for n in ("original", "swap-can", "outfit-coat", "outfit-suit", "cast-grandma", "cast-woman")]
jobs += [("04-kinetic-film", "just-code.mp4", f"{SC}/kinetic-film/media/just-code.mp4")]
jobs += [("04-kinetic-film", f"{n}.webp", f"{SC}/kinetic-film/media/{n}.webp") for n in ("b-words", "b-hero", "b-fly", "b-stretch")]
jobs += [("05-reshoot", "stylized-poster.webp", f"{SC}/one-take-many-angles/assets/stylized-poster.webp")]
jobs += [("05-reshoot", f"shot-{k:02d}.webp", f"{SC}/one-take-many-angles/assets/stylized-shot-{k:02d}.webp") for k in range(1, 14)]
jobs += [("08-photoshop-plugin", n.split("/")[-1], f"{GH}/photoshop-plugin/main/docs/{n}") for n in
         ("media/before-after/replace-inside-koi-kite.jpg", "media/before-after/remove-harbor-stairs.jpg", "media/before-after/render-sketch-kite-town.jpg",
          "media/before-after/bolder-goat-to-dragon.jpg", "media/before-after/new-layer-angles-turnaround.jpg", "media/before-after/cut-out-portrait-hair.jpg")]
hf = [i["src"] for i in P("09-3d-collection")["images"] if i["w"] == 800][:8]
jobs += [("09-3d-collection", f"preview_{k:02d}.jpg", u) for k, u in enumerate(hf)]
ac = P("10-academy")
jobs += [("10-academy", "academy.mp4", ac["videos"][0])] + [("10-academy", f"course_{k:02d}.jpg", i["src"]) for k, i in enumerate([i for i in ac["images"] if i["w"] == 1200][:6])]

ok = skip = 0
for pid, name, url in jobs:
    dst = OUT / pid / name
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size > 0: ok += 1; continue
    try:
        h = urllib.request.urlopen(urllib.request.Request(url, headers=UA, method="HEAD"), timeout=30)
        mb = int(h.headers.get("Content-Length") or 0) / 1e6
        if mb > MAX: print(f"skip {pid}/{name}: {mb:.0f} MB"); skip += 1; continue
        dst.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read())
        ok += 1; print(f"ok   {pid}/{name}  {dst.stat().st_size / 1e6:.1f} MB")
    except Exception as e:
        print(f"FAIL {pid}/{name}: {str(e)[:90]}"); skip += 1
print(ok, "ok,", skip, "skipped/failed")
