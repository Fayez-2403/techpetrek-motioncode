"""Download the real media: the post's 3 images and every image / GIF / video in the 10 READMEs (docs/repos.json).
Type and size are checked first (HEAD, redirects followed); videos over --max MB are skipped. Output:
assets/originals/<repo>/<nn>.<ext> + assets/originals/index.json (url -> file, type, bytes).
    python -X utf8 -P scripts/capture/fetch_media.py [--max 80]
"""
import json, mimetypes, pathlib, sys, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "assets/originals"; OUT.mkdir(parents=True, exist_ok=True)
MAX = float(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else 80
UA = {"User-Agent": "Mozilla/5.0 (reel-research)"}
R = json.loads((ROOT / "docs/repos.json").read_text(encoding="utf-8"))["repos"]
post = json.loads((ROOT.parent / "_refs/heyrimsha/post.json").read_text(encoding="utf-8"))["tweet"]
jobs = [("_post", x["url"]) for x in post["media"]["all"]]
for r in R:
    for m in r["media"]:
        if "youtube.com/watch" in m or "youtu.be" in m or "star-history" in m or "codecov" in m or m.endswith(".svg") and "hero" not in m: continue
        if m.startswith("http"): u = m
        else: u = f"https://raw.githubusercontent.com/{r['repo']}/{r['branch']}/{m.lstrip('./').lstrip('/')}"
        jobs.append((r["repo"].split("/")[1], u))
index = {}
for k, (folder, url) in enumerate(jobs):
    d = OUT / folder; d.mkdir(exist_ok=True)
    try:
        h = urllib.request.urlopen(urllib.request.Request(url, headers=UA, method="HEAD"), timeout=40)
        ct = (h.headers.get("Content-Type") or "").split(";")[0]; mb = int(h.headers.get("Content-Length") or 0) / 1e6
        if mb > MAX: print(f"skip {folder}: {mb:.0f} MB {ct}"); continue
        ext = {"image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp", "video/mp4": ".mp4", "video/quicktime": ".mov", "image/svg+xml": ".svg"}.get(ct) or pathlib.Path(urllib.parse.urlparse(url).path).suffix or ".bin"
        n = len(list(d.glob("*"))); dst = d / f"{n:02d}{ext}"
        dst.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read())
        index[url] = {"file": str(dst.relative_to(ROOT)).replace("\\", "/"), "type": ct, "bytes": dst.stat().st_size}
        print(f"ok   {folder:20s} {ct:14s} {dst.stat().st_size / 1e6:6.2f} MB  {dst.name}")
    except Exception as e: print(f"FAIL {folder}: {url[:70]} {str(e)[:60]}")
(OUT / "index.json").write_text(json.dumps(index, indent=1))
