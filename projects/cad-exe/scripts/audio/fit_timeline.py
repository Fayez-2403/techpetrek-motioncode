"""Fit the picture to Liam. Lines play back to back (gaps from vo_lines.json, measured from each take's first to last
spoken word, so the takes' own silences don't count); every picture beat is the start time of a spoken word.
Writes web/public/timeline.json ({beats: {name: t}, lines: {id: [start, end]}}), web/public/captions.json and
audio/vo/placement.json (where each take's t=0 sits on the reel clock).
    python -X utf8 -P scripts/audio/fit_timeline.py
"""
import json, pathlib, re
import numpy as np
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\wऀ-ॿ.-]", "", s).lower().strip(".")


def span(lid):
    """First and last 10 ms window above -42 dBFS in the take: the alignment's last end is the file's end (it includes
    the take's ~0.3 s tail), so the gaps are measured between heard speech, not between files."""
    sr, x = wavfile.read(ROOT / f"audio/vo/{lid}.wav"); x = x.astype(np.float32) / 32768
    if x.ndim > 1: x = x.mean(1)
    n = int(sr * 0.01); e = np.sqrt(np.mean(x[: len(x) // n * n].reshape(-1, n) ** 2, axis=1)); on = np.where(20 * np.log10(e + 1e-9) > -42)[0]
    return on[0] * 0.01, (on[-1] + 1) * 0.01


SP = {l["id"]: span(l["id"]) for l in LINES}
for l in LINES:                                    # the last word ends where the speech ends
    ws = W[l["id"]]["words"]; ws[-1]["end"] = min(ws[-1]["end"], SP[l["id"]][1]); ws[0]["start"] = max(ws[0]["start"], SP[l["id"]][0] - 0.02)
at, t = {}, 0.0
for l in LINES:
    t += l["gap"]; at[l["id"]] = t - W[l["id"]]["words"][0]["start"]; t = at[l["id"]] + W[l["id"]]["words"][-1]["end"]


def w(lid, token, k=0, key="start"):
    hits = [x for x in W[lid]["words"] if norm(x["w"]) == norm(token)]
    if not hits: raise KeyError(f"{lid}: no {token!r} in {[x['w'] for x in W[lid]['words']]}")
    return r3(at[lid] + hits[min(k, len(hits) - 1)][key])


s = lambda lid: r3(at[lid] + W[lid]["words"][0]["start"])
e = lambda lid: r3(at[lid] + W[lid]["words"][-1]["end"])
B = {
 "resume": w("hook", "resume"), "line": w("hook", "line"), "autocad": w("hook", "AutoCAD"), "solidworks": w("hook", "SolidWorks"), "revit": w("hook", "Revit"),
 "same": s("same"), "ekjaise": w("same", "एक"),
 "it": w("turn", "आई-टी"), "software": w("turn", "software"), "mech2": w("turn", "Mechanical"), "baari": w("turn", "बारी"),
 "promise": s("promise"), "teen": w("promise", "तीन"), "ftools": w("promise", "tools"), "pcheck": w("promise", "check"),
 "a1": s("a1"), "shaft": w("a1", "shaft"), "python": w("a1", "Python"), "d20": w("a1", "बीस"), "h7": w("a1", "एच-सेवन"), "din": w("a1", "DIN"), "chaar": w("a1", "चार"), "bolts1": w("a1", "bolts"),
 "chali": w("a2", "चली"), "model": w("a2", "model"), "a2check": w("a2", "check"), "ghusa": w("a2", "घुसा"),
 "number": w("a3", "number"), "bees": w("a3", "बीस"), "tees": w("a3", "तीस"), "hub": w("a3", "hub"), "keyway": w("a3", "keyway"), "bolts2": w("a3", "bolts"), "standard": w("a3", "standard"),
 "b1": s("b1"), "dxf": w("b1", "डी-एक्स-एफ"), "plan": w("b1", "plan"), "pfile": w("b1", "file"), "ifc": w("b1", "आई-एफ-सी"), "walls": w("b1", "दीवारें"), "doors": w("b1", "दरवाज़े"), "windows": w("b1", "खिड़कियाँ"), "rooms": w("b1", "कमरे"),
 "files": w("b2", "files"), "areas": w("b2", "areas"), "match": w("b2", "match"),
 "galti": w("b3", "गलती"), "darwaze": w("b3", "दरवाज़े"), "das": w("b3", "दस"), "chhote": w("b3", "छोटे"),
 "fix": w("b4", "Fix"), "pass": w("b4", "pass"),
 "c1": s("c1"), "enclosure": w("c1", "enclosure"), "board": w("c1", "Board"), "jack": w("c1", "jack"), "vents": w("c1", "vents"), "version": w("c1", "version"), "cfile": w("c1", "file"),
 "usb": w("c2", "यू-एस-बी"), "dhakkan": w("c2", "ढक्कन"), "takraav": w("c2", "टकराव"),
 "r1": s("r1"), "sach": w("r1", "सच"), "bench": w("r1", "कैड-एजेंट-बेंच"), "p75": w("r1", "पचहत्तर"), "pahuncha": w("r1", "पहुँचा"),
 "draft": w("r2", "draft"), "eng1": w("r2", "engineer"), "eng2": w("r2", "engineer", 1), "resume2": w("r2", "resume"), "alag": w("r2", "अलग"),
 "tools": s("tools"), "free": w("tools", "free"), "freecad": w("tools", "फ्री-कैड"), "b123d": w("tools", "बिल्ड-वन-टू-थ्री-डी"), "openscad": w("tools", "ओपन-स्कैड"), "ifcos": w("tools", "आई-एफ-सी-ओपन-शेल"), "bonsai": w("tools", "बोन्साई"), "paid": w("tools", "paid"),
 "cta": s("cta"), "comment": w("cta", "Comment"), "cad": w("cta", "कैड"), "ctools": w("cta", "tools"), "dm": w("cta", "डी-एम"),
}
for l in LINES: B[f"{l['id']}_s"], B[f"{l['id']}_e"] = s(l["id"]), e(l["id"])
B["end"] = r3(e("cta") + 0.85)        # 0.85 s resolved hold after the last word (G3: 0.6-1.4 s)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES},
      "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"100", "autocad", "solidworks", "revit", "it", "baari", "3", "check", "20", "h7", "din", "m6", "30", "standard", "dxf", "ifc", "bim",
        "match", "galti", "10", "pass", "2", "usb", "75", "engineer", "alag", "free", "freecad", "build123d", "openscad", "ifcopenshell", "bonsai", "paid", "cad", "dm"}
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if norm(x["w"])]
    rom = l["roman"].split(); words, j = [], 0
    for r in rom:
        x = dict(tts[j]); j += 1
        n_span = l.get("spans", {}).get(r.strip(".,!?:"), 1)
        for _ in range(n_span - 1): x["end"] = tts[j]["end"]; j += 1
        bare = norm(r)
        while n_span == 1 and bare.isascii() and norm(x["w"]).isascii() and norm(x["w"]) != bare and j < len(tts) and bare.startswith(norm(x["w"])):
            x["w"] += tts[j]["w"]; x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": norm(r) in KEYW})
    assert j == len(tts), (l["id"], j, len(tts), [x["w"] for x in tts], rom)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks})
(ROOT / "web/public/captions.json").write_text(json.dumps({"lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:6s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("duration", TL["duration"])
