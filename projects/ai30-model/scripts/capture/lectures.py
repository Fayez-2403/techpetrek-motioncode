"""Build docs/lectures.json from the user's DM doc (assets/inbox/gdoc.html, exported 2026-12-01) and YouTube's own metadata
(yt-dlp -J, cached in assets/originals/yt_meta/). Every number on screen comes from here:
  - title, channel, upload date, views, duration (videos) / video count + hours (playlists);
  - YouTube's "Most replayed" heatmap (100 points per video): each clip is cut at its highest point (not the first 60 s,
    not the last 90 s), and the curve is drawn under the clip;
  - the running total of UNIQUE hours (playlists repeat some single videos; deduped by video id) = 151.7 h, 126 videos.
The floor a lecture docks into is our own curriculum map (an editorial choice, labelled as such in docs/factcheck.md).
    python -X utf8 -P scripts/capture/lectures.py
"""
import html, json, pathlib, re, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[2]
META = ROOT / "assets/originals/yt_meta"
DOC = (ROOT / "assets/inbox/gdoc.html").read_text(encoding="utf-8")
TXT = (ROOT / "docs/source_doc.txt").read_text(encoding="utf-8-sig")

# the doc's own short names, in the doc's order (01..30)
names = []
for ln in TXT.splitlines():
    m = re.match(r"\s*(\d\d)\.\s+(.+)", ln)
    if m: names.append(m.group(2).strip())
assert len(names) == 30, len(names)
urls = []
for m in re.finditer(r'href="([^"]+)"', DOC):
    u = html.unescape(m.group(1)); q = urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
    u = q.get("q", [u])[0]
    if "youtube.com" in u and u not in urls: urls.append(u)
assert len(urls) == 30, len(urls)
FIX = {4: "https://www.youtube.com/playlist?list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT_"}   # the doc's link lost its trailing "_" (HTTP 400)
REP = {2: "aircAruvnKk", 3: "PaCmpygFfXo", 4: "SQ3fZ1sAqXI", 23: "P127jhj-8-Y", 24: "DzpHeXVSC5I"}   # the playlist's clip: lecture 1 / a video not already on the list
FLOORS = [
    ("neurons", "Neurons", [2, 5, 13, 3]),
    ("tokens", "Tokens", [14]),
    ("attention", "Attention", [19, 21, 26, 6, 23]),
    ("gpt", "GPT block", [22, 9, 15, 27, 20, 28, 24]),
    ("training", "Training", [4, 7, 16]),
    ("chat", "Using LLMs", [11, 8, 12, 1]),
    ("agents", "Agents", [18, 10, 30, 25]),
    ("vision", "Big picture", [17, 29]),
]
assert sorted(n for _, _, ns in FLOORS for n in ns) == list(range(1, 31))


def load(p):
    return json.loads(p.read_text(encoding="utf-8"))


def peak(j):
    hm, dur = j.get("heatmap") or [], j["duration"]
    ok = [h for h in hm if h["start_time"] >= 60 and h["end_time"] <= dur - 90] or hm
    h = max(ok, key=lambda x: x["value"])
    return round((h["start_time"] + h["end_time"]) / 2, 2), [round(x["value"], 4) for x in hm], round(h["start_time"] / dur, 4), round(h["end_time"] / dur, 4)


# #29: the most-replayed frame shows the interviewer; the hook and the VO name Ilya, so the clip is Ilya on camera at the
# chapter "We are squarely an age of research company" (01:18:13 in the description), window 4730-4734 s.
OVERRIDE = {29: {"t0": 4730.0, "t1": 4734.0, "why": "Ilya on camera, chapter 'We are squarely an age of research company' (01:18:13)"}}
rows, seen = {}, {}
for n in range(1, 31):
    j = load(META / f"{n:02d}.json"); url = FIX.get(n, urls[n - 1])
    r = {"n": n, "name": names[n - 1], "url": url, "channel": j.get("channel") or j.get("uploader"), "yt_title": j["title"]}
    if j.get("_type") == "playlist":
        ents = j["entries"]
        r.update(kind="playlist", videos=len(ents), hours=round(sum(e.get("duration") or 0 for e in ents) / 3600, 1), description=j.get("description") or "",
                 views=sum(e.get("view_count") or 0 for e in ents))
        ids = [(e["id"], e.get("duration") or 0) for e in ents]
        if n in REP:
            v = load(META / f"v_{REP[n]}.json"); pk, hm, a, b = peak(v)
            r["clip"] = {"id": v["id"], "title": v["title"], "peak": pk, "t0": round(pk - 0.6, 2), "t1": round(pk + 3.4, 2), "heat": hm, "peak_span": [a, b], "duration": v["duration"]}
        else:
            r["thumbs"] = [e["id"] for e in ents[:3]]
    else:
        pk, hm, a, b = peak(j)
        r.update(kind="video", duration=j["duration"], views=j.get("view_count"), upload_date=j.get("upload_date"),
                 clip={"id": j["id"], "title": j["title"], "peak": pk, "t0": round(pk - 0.6, 2), "t1": round(pk + 3.4, 2), "heat": hm, "peak_span": [a, b], "duration": j["duration"]})
        ids = [(j["id"], j["duration"])]
    if n in OVERRIDE: r["clip"].update(OVERRIDE[n]); r["clip"]["at_peak"] = False
    elif r.get("clip"): r["clip"]["at_peak"] = True
    r["_ids"] = ids
    rows[n] = r

order, total, k = [], 0.0, 0
singles = {i for r in rows.values() if r["kind"] == "video" for i, _ in r["_ids"]}   # a single on the list counts where IT docks
for r in rows.values():
    if r["kind"] == "playlist": r["_ids"] = [(i, d) for i, d in r["_ids"] if i not in singles]
for key, label, ns in FLOORS:
    for n in ns:
        new = 0
        for i, d in rows[n].pop("_ids"):                  # dedupe in docking order: a single video counts where it docks
            if i not in seen: seen[i] = d; new += d
        rows[n]["new_hours"] = round(new / 3600, 3)
        total += rows[n]["new_hours"]; rows[n]["floor"] = key; rows[n]["cum_hours"] = round(total, 2); rows[n]["k"] = k; k += 1; order.append(n)
out = {"source": "user's DM doc (Google Doc, exported 2026-12-01) + YouTube metadata via yt-dlp 2026.08.19, fetched 2026-12-01",
       "unique_videos": len(seen), "unique_hours": round(sum(seen.values()) / 3600, 1),
       "floors": [{"key": a, "label": b, "lectures": c} for a, b, c in FLOORS], "order": order, "lectures": [rows[n] for n in range(1, 31)]}
(ROOT / "docs/lectures.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("unique videos", out["unique_videos"], "hours", out["unique_hours"])
for n in order:
    r = rows[n]; c = r.get("clip")
    print(f"{n:02d} {r['floor']:9s} {r['name'][:44]:44s} {r['channel'][:18]:18s} cum {r['cum_hours']:6.1f}h  clip {c['id'] + ' @' + str(c['peak']) if c else 'thumbs'}")
