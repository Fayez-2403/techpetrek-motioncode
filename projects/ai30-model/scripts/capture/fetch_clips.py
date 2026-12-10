"""Download each lecture's clip window (docs/lectures.json: 4 s around YouTube's most-replayed peak) at <=1080p, video only,
cut on exact frames (--force-keyframes-at-cuts), plus the maxres thumbnail of every clip video and of #01's three videos.
Resumable: files already on disk are skipped. Output: assets/originals/clips/<nn>.mp4, assets/originals/thumbs/<id>.jpg
    python -X utf8 -P scripts/capture/fetch_clips.py
"""
import json, pathlib, subprocess, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
L = json.loads((ROOT / "docs/lectures.json").read_text(encoding="utf-8"))["lectures"]
C, T = ROOT / "assets/originals/clips", ROOT / "assets/originals/thumbs"
C.mkdir(parents=True, exist_ok=True); T.mkdir(parents=True, exist_ok=True)
for r in L:
    c = r.get("clip")
    ids = [c["id"]] if c else r.get("thumbs", [])
    for i in ids:
        f = T / f"{i}.jpg"
        if f.exists(): continue
        for q in ("maxresdefault", "sddefault", "hqdefault"):
            try: f.write_bytes(urllib.request.urlopen(f"https://i.ytimg.com/vi/{i}/{q}.jpg", timeout=30).read()); break
            except Exception: continue
    if not c: continue
    out = C / f"{r['n']:02d}.mp4"
    if out.exists() and out.stat().st_size > 10000: continue
    cmd = ["yt-dlp", "--no-warnings", "-q", "-f", "bv*[height<=1080][ext=mp4]/bv*[height<=1080]", "--download-sections", f"*{c['t0']}-{c['t1']}",
           "--force-keyframes-at-cuts", "-o", str(C / f"{r['n']:02d}.%(ext)s"), "--remux-video", "mp4", f"https://www.youtube.com/watch?v={c['id']}"]
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    print(f"{r['n']:02d} {'ok ' if out.exists() else 'FAIL'} {c['id']} @{c['peak']}", (p.stderr or "")[-160:].strip())
