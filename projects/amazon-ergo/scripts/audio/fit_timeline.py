"""Fit the picture to Liam. Lines play back to back (gaps from vo_lines.json); every picture beat is the start time of a
spoken word: each tile flips, each page panel lights and each CTA way opens on the word that names it.
Writes web/public/timeline.json ({beats, dock: {n: t}, lines}), web/public/captions.json and audio/vo/placement.json.
    python -X utf8 -P scripts/audio/fit_timeline.py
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
 "hook": s("hook"), "ergo": w("hook", "एर्गो"), "prompt": w("hook", "prompt"), "n31": w("hook", "इकत्तीस"), "chess": w("hook", "chess"), "hook_end": e("hook"),
 "demos": s("demos"), "n24": w("demos", "चौबीस"), "blackhole": w("demos", "black"), "fourier": w("demos", "Fourier"), "drawing": w("demos", "drawing"), "demos_end": e("demos"),
 "arch": s("arch"), "trillion": w("arch", "trillion"), "n55": w("arch", "पचपन"), "active": w("arch", "active"), "bedrock": w("arch", "Bedrock"), "n400": w("arch", "चार"), "arch_end": e("arch"),
 "price": s("price"), "dollar": w("price", "dollar"), "free": w("price", "free"), "commercial": w("price", "commercial"), "seven": w("price", "सातों"), "one": w("price", "नंबर"), "price_end": e("price"),
 "cta": s("cta"), "four": w("cta", "चार"), "w_bedrock": w("cta", "Bedrock"), "w_hf": w("cta", "Hugging"), "w_tools": w("cta", "Claude"), "w_sage": w("cta", "SageMaker"),
 "setup": w("cta", "Setup"), "comment": w("cta", "Comment"), "kw": w("cta", "एर्गो"), "cta_end": e("cta"),
}
B["end"] = r3(e("cta") + 1.1)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES}, "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"amazon", "ergo", "prompt", "31", "chess", "24", "black", "hole", "fourier", "1.1", "trillion", "55", "billion", "active", "bedrock", "400", "1", "dollar",
        "free", "commercial", "coding", "benchmarks", "number", "one", "4", "api", "hugging", "face", "claude", "code", "kiro", "sagemaker", "fine-tuning", "setup", "comment"}
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if norm(x["w"])]
    rom = l["roman"].split(); words, j = [], 0
    for r in rom:
        x = dict(tts[j]); j += 1
        sp = l.get("spans", {}).get(r.strip(".,!?:"), 1)
        for _ in range(sp - 1): x["end"] = tts[j]["end"]; j += 1
        bare = norm(r)
        while sp == 1 and bare.isascii() and norm(x["w"]).isascii() and norm(x["w"]) != bare and j < len(tts) and bare.startswith(norm(x["w"])):
            x["w"] += tts[j]["w"]; x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": r.lower().strip(".,!?:") in KEYW})
    assert j == len(tts), (l["id"], j, len(tts), [x["w"] for x in tts], rom)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks})
(ROOT / "web/public/captions.json").write_text(json.dumps({"lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:9s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("duration", TL["duration"])
