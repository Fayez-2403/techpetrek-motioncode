"""Fit the picture to the voice. The VO lines (scripts/audio/vo_lines.json) play back to back with their gaps; every
picture beat is a measured word time from audio/vo/words.json:
  hook   crate on the bench while the claim is read; "teardown" explodes the crate; "company" starts the X-ray;
         "Scenario" stamps 10/10
  units  arrive in the gap before their line, unscrew + explode when their name ends, stamp on their key word, collapse
         and roll on when the next one arrives
  verdict / CTA  open chips on "code", engines on "Scenario", credits on "credits"; comment pill on "STUDIO", follow on
         "follow", then like / share / save
Writes web/public/timeline.json, web/public/captions.json and audio/vo/placement.json.
    python scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\wऀ-ॿ-]", "", s).lower()

at, t = {}, 0.0
for l in LINES:
    t += l["gap"]; at[l["id"]] = t - W[l["id"]]["words"][0]["start"]
    t = at[l["id"]] + W[l["id"]]["words"][-1]["end"]
END_SPEECH = t


def w(lid, token, key="start", k=0):
    hits = [x for x in W[lid]["words"] if norm(x["w"]) == norm(token)]
    if not hits: raise KeyError(f"{lid}: no word {token!r} in {[x['w'] for x in W[lid]['words']]}")
    return at[lid] + hits[min(k, len(hits) - 1)][key]


s = lambda lid: at[lid] + W[lid]["words"][0]["start"]
e = lambda lid: at[lid] + W[lid]["words"][-1]["end"]
TL = {"fps": 60, "note": "Fitted to the voice by scripts/audio/fit_timeline.py; do not edit by hand."}
TL["hook"] = {"claim": [r3(s("hook1")), r3(e("hook1"))], "open_word": r3(w("hook1", "open-source")),
              "shake": r3(s("hook2")), "explode": r3(w("hook2", "teardown")), "xray": r3(w("hook2", "company")),
              "stamp": r3(w("hook2", "Scenario")), "end": r3(e("hook2"))}
NAME = {"t01": "Engine", "t02": "plugin", "t03": "ALTER", "t04": "Film", "t05": "Re-shoot", "t06": "OS", "t07": "Loops",
        "t08": "plugin", "t09": "Collection", "t10": "Academy"}
KEY = {"t01": "क्लॉड", "t02": "GPL", "t03": "performance", "t04": "code", "t05": "angles", "t06": "एम-आई-टी", "t07": "कैनवस",
       "t08": "price", "t09": "free", "t10": "lessons"}
KEY2 = {"t02": "credits", "t06": "skills"}
ids = [f"t{k:02d}" for k in range(1, 11)]
units = []
for k, lid in enumerate(ids):
    nxt = s(ids[k + 1]) if k < 9 else s("verdict")
    ne = w(lid, NAME[lid], "end")
    u = {"id": lid, "arrive": [r3(s(lid) - 0.55), r3(s(lid) - 0.05)], "unscrew": [r3(ne - 0.05), r3(ne + 0.3)],
         "explode": [r3(ne + 0.3), r3(ne + 0.8)], "stamp": r3(w(lid, KEY[lid])), "speak": [r3(s(lid)), r3(e(lid))],
         "collapse": [r3(nxt - 0.85), r3(nxt - 0.5)], "leave": [r3(nxt - 0.55), r3(nxt - 0.05)]}
    if lid in KEY2: u["key2"] = r3(w(lid, KEY2[lid]))
    units.append(u)
TL["units"] = units
TL["verdict"] = {"start": r3(s("verdict") - 0.5), "code": r3(w("verdict", "code")), "engine": r3(w("verdict", "Scenario")),
                 "credits": r3(w("verdict", "credits")), "end": r3(e("verdict"))}
cta0 = s("cta") - 0.45
fol = w("cta", "follow")
TL["cta"] = {"start": r3(cta0), "board_in": [r3(cta0 - 0.1), r3(cta0 + 0.45)], "comment": r3(w("cta", "STUDIO")),
             "presses": [r3(fol), r3(fol + 0.38), r3(fol + 0.76), r3(fol + 1.14)], "end": r3(max(e("cta"), fol + 1.14) + 0.6)}
TL["duration"] = TL["cta"]["end"]
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo").mkdir(parents=True, exist_ok=True)
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))

# word-level captions (Roman), aligned to the voice's words; chunks of <= 4 words broken at punctuation
KEYW = {"open-source", "fable", "studio", "teardown", "scenario", "claude", "gpl", "credits", "alter", "performance", "4k", "code",
        "13", "angles", "mit", "86", "80", "canvas", "price", "1,342", "free", "17", "90", "verdict", "engine", "studio", "follow"}
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if norm(x["w"])]
    rom = l["roman"].split()
    words, j = [], 0
    for r in rom:
        bare = norm(r)
        x = dict(tts[j]); j += 1
        for _ in range(l.get("spans", {}).get(r.strip(".,!?:"), 1) - 1): x["end"] = tts[j]["end"]; j += 1
        while bare.isascii() and norm(x["w"]).isascii() and norm(x["w"]) != bare and j < len(tts) and bare.startswith(norm(x["w"])):
            x["w"] += tts[j]["w"]; x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": r.strip(".,!?:").lower() in KEYW})
    assert j == len(tts), (l["id"], j, len(tts), [x["w"] for x in tts], rom)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks})
(ROOT / "web/public/captions.json").write_text(json.dumps({"hide": [], "lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:8s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}  {l['roman'][:70]}")
print("hook", TL["hook"]); print("cta", TL["cta"]); print("duration", TL["duration"])
