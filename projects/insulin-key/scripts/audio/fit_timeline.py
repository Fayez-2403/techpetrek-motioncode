"""Fit the picture to Liam. Lines play back to back (gaps from vo_lines.json); every picture beat is the start time of a
spoken word. Writes web/public/timeline.json ({beats: {name: t}, lines: {id: [start, end]}}), web/public/captions.json
and audio/vo/placement.json.
    python scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\wऀ-ॿ.-]", "", s).lower().strip(".")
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
 "hook": s("hook"), "num": w("hook", "दस"), "story": w("hook", "कहानी"), "chaabi": w("hook", "चाबी"), "insulin": w("hook", "insulin"),
 "meal": s("meal"), "food": w("meal", "खाना"), "glucose": w("meal", "glucose"), "pancreas": w("meal", "pancreas"), "beta": w("meal", "बीटा"), "sense": w("meal", "sense"), "release": w("meal", "insulin"),
 "key": s("key"), "k_key": w("key", "चाबी"), "muscle": w("key", "muscle"), "fat": w("key", "fat"), "doors": w("key", "दरवाज़े"), "energy": w("key", "energy"),
 "liver": s("liver"), "l_liver": w("liver", "Liver"), "glycogen": w("liver", "ग्लाइकोजन"), "store": w("liver", "store"), "normal": w("liver", "normal"),
 "t1": s("t1"), "immune": w("t1", "immune"), "t1_beta": w("t1", "बीटा"), "destroy": w("t1", "ख़त्म"), "nokey": w("t1", "नहीं"), "outside": w("t1", "बाहर"),
 "t2": s("t2"), "nine": w("t2", "नौ"), "t2_key": w("t2", "चाबी"), "locks": w("t2", "ताले"), "jam": w("t2", "जाम"), "resist": w("t2", "resistance"), "work": w("t2", "मेहनत"), "tired": w("t2", "थकने"),
 "tests": s("fasting"), "first": w("fasting", "पहला"), "eight": w("fasting", "आठ"), "f_100": w("fasting", "सौ"), "f_126": w("fasting", "छब्बीस"), "f_dia": w("fasting", "diabetes"),
 "ogtt": s("ogtt"), "g75": w("ogtt", "पचहत्तर"), "two_h": w("ogtt", "घंटे"), "g_140": w("ogtt", "चालीस"), "g_200": w("ogtt", "सौ", 1), "g_dia": w("ogtt", "diabetes"),
 "a1c": s("a1c"), "a1c_name": w("a1c", "एच-बी-ए-वन-सी"), "months": w("a1c", "दो-तीन"), "rbc": w("a1c", "red"), "stick": w("a1c", "चिपक"), "a_65": w("a1c", "साढ़े"), "a_dia": w("a1c", "diabetes"),
 "pre": s("pre"), "zone": w("pre", "zone"), "prediab": w("pre", "prediabetes"), "confirm": w("pre", "confirm"), "again": w("pre", "दोबारा"),
 "harm": s("harm"), "eyes": w("harm", "आँखों"), "kidney": w("harm", "kidney"), "nerves": w("harm", "nerves"), "heart": w("harm", "दिल"), "damage": w("harm", "नुकसान"),
 "cta": s("cta"), "send": w("cta", "भेजो"), "comment": w("cta", "comment"), "sugar": w("cta", "SUGAR"),
}
B["end"] = r3(e("cta") + 0.9)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES},
      "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/beats.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"india", "10", "crore", "diabetes", "chaabi", "insulin.", "insulin", "glucose", "pancreas", "beta", "cells", "muscle", "fat", "darwaze", "liver", "glycogen", "normal", "1", "immune", "khatam", "2,", "9", "taale", "jaam", "resistance,", "teen", "8", "fasting", "100", "126", "75", "gram", "2", "140", "200", "hba1c,", "2-3", "red", "blood", "chipak", "6.5", "percent", "prediabetes", "dobara", "aankhon,", "kidney,", "nerves", "dil", "sugar."}
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if norm(x["w"])]
    rom = l["roman"].split(); words, j = [], 0
    for r in rom:
        x = dict(tts[j]); j += 1
        for _ in range(l.get("spans", {}).get(r.strip(".,!?:"), 1) - 1): x["end"] = tts[j]["end"]; j += 1
        bare = norm(r)
        while bare.isascii() and norm(x["w"]).isascii() and norm(x["w"]) != bare and j < len(tts) and bare.startswith(norm(x["w"])):
            x["w"] += tts[j]["w"]; x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": r.lower() in KEYW})
    assert j == len(tts), (l["id"], j, len(tts), [x["w"] for x in tts], rom)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks})
(ROOT / "web/captions.json").write_text(json.dumps({"lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:6s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("duration", TL["duration"])
