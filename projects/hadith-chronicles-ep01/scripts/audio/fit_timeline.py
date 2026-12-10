"""Fit the film to the narration (audio/vo/words.json). Lines play back to back with their gaps (the hook gets a beat for
the title); every story beat is a spoken word; every English subtitle chunk spans exactly the Hindustani words it
translates. Writes web/public/timeline.json ({fps, duration, beats, lines, subs}) and audio/vo/placement.json.
    python -X utf8 -P scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
DOC = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8")); LINES = DOC["lines"]
HOOK_HOLD = 1.2                                         # the title lands between the hook and the story
last = W["reveal"]["words"][-3]                         # the first word of «وہ شیطان تھا»
prev = W["reveal"]["words"][-4]
SPLITS = {"reveal": [[round((prev["end"] + last["start"]) / 2, 3), 0.7]]}   # a silence spliced in before «وہ شیطان تھا» (the brief)
for lid, sp in SPLITS.items():
    for cut, pause in sp:
        for x in W[lid]["words"]:
            if x["start"] >= cut: x["start"] += pause; x["end"] += pause
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\wऀ-ॿ-]", "", s)
at, t = {}, 0.0
for l in LINES:
    t += l["gap"] + (HOOK_HOLD if l["id"] == "duty" else 0)
    at[l["id"]] = t - W[l["id"]]["words"][0]["start"]; t = at[l["id"]] + W[l["id"]]["words"][-1]["end"]


def w(lid, token, k=0):
    hits = [x for x in W[lid]["words"] if norm(x["w"]).startswith(norm(token))]
    if not hits: raise KeyError(f"{lid}: no {token!r} in {[x['w'] for x in W[lid]['words']]}")
    return r3(at[lid] + hits[min(k, len(hits) - 1)]["start"])


s = lambda lid: r3(at[lid] + W[lid]["words"][0]["start"])
e = lambda lid: r3(at[lid] + W[lid]["words"][-1]["end"])
B = {
 "hook": s("hook"), "hook_end": e("hook"), "duty": s("duty"), "zakat": w("duty", "زکوٰۃ"),
 "night1": s("night1"), "came": w("night1", "آیا"), "handfuls": w("night1", "مٹھیاں"), "seized": w("night1", "پکڑ"), "needy": w("night1", "محتاج"), "released": w("night1", "چھوڑ"),
 "morning1": s("morning1"), "lied1": w("morning1", "جھوٹ"), "return1": w("morning1", "آئے"),
 "night2": s("nights23"), "morning2": w("nights23", "صبح"), "night3": w("nights23", "تیسری"), "third_time": w("nights23", "تیسری", 1),
 "virtue": s("virtue"), "bed": w("virtue", "بستر"), "kursi": w("virtue", "آیت"), "guardian": w("virtue", "نگہبان"), "morning_end": w("virtue", "صبح"),
 "silence": r3(e("virtue") + 0.15), "reveal": s("reveal"), "truth": w("reveal", "سچ"), "know": w("reveal", "جانتے"), "shaytan": w("reveal", "شیطان"),
 "sunnah": s("sunnah"), "source": w("sunnah", "صحیح"),
}
B["end"] = r3(e("sunnah") + 1.2)
subs = []
for l in LINES:
    ws = W[l["id"]]["words"]; j = 0
    for c in l["chunks"]:
        n = len([x for x in (c.get("ur") or c["hi"]).split() if norm(x)])
        part = ws[j:j + n]; j += n
        subs.append({"line": l["id"], "en": c["en"], "t0": r3(at[l["id"]] + part[0]["start"] - 0.05), "t1": r3(at[l["id"]] + part[-1]["end"] + 0.25)})
    assert j == len(ws), (l["id"], j, len(ws))
for a, b in zip(subs, subs[1:]): a["t1"] = min(a["t1"], b["t0"] - 0.02)    # never two subtitles at once
TL = {"fps": 30, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES}, "subs": subs,
      "note": "fitted to the narration by scripts/audio/fit_timeline.py"}
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: {"at": r3(v), "splits": SPLITS.get(k, [])} for k, v in at.items()}, indent=1))
for l in LINES: print(f"{l['id']:9s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("beats", {k: v for k, v in B.items()}); print("duration", B["end"], "subs", len(subs))
