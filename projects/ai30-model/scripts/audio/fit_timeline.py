"""Fit the picture to Liam. Lines play back to back (gaps from vo_lines.json); every picture beat is the start time of a
spoken word: each floor slams on its line, each lecture docks on the word that names it (docs/lectures.json order).
Writes web/public/timeline.json ({beats, dock: {n: t}, lines}), web/public/captions.json and audio/vo/placement.json.
    python -X utf8 -P scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
LEC = json.loads((ROOT / "docs/lectures.json").read_text(encoding="utf-8"))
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
 "hook": s("hook"), "hours": w("hook", "घंटे"), "free": w("hook", "free"), "stanford": w("hook", "Stanford"), "mit": w("hook", "एम-आई-टी"),
 "karpathy": w("hook", "कार्पैथी"), "ilya": w("hook", "इल्या"), "hook_end": e("hook"),
 "build": s("build"), "thirty": w("build", "तीस"), "model": w("build", "model"), "down": w("build", "नीचे"), "up": w("build", "ऊपर"), "build_end": e("build"),
 "f_neurons": s("neurons"), "backprop": w("neurons", "backpropagation"),
 "f_tokens": s("tokens"), "split": w("tokens", "tokens"),
 "f_attention": s("attention"),
 "f_gpt": s("gpt"),
 "f_training": s("training"),
 "f_chat": s("chat"),
 "f_agents": s("agents"),
 "f_vision": s("vision"), "research": w("vision", "research"),
 "flex": s("flex"), "model2": w("flex", "model"), "flex_end": e("flex"),
 "cta": s("cta"), "comment": w("cta", "Comment"), "ai": w("cta", "AI"), "dm": w("cta", "DM"),
}
gend = e("gpt")
DOCK = {
 2: w("neurons", "थ्री"), 5: w("neurons", "एम-आई-टी"), 13: w("neurons", "micrograd"), 3: w("neurons", "हाथ"),
 14: w("tokens", "tokenizer"),
 19: w("attention", "थ्री"), 21: w("attention", "visuals"), 26: w("attention", "उमर"), 6: w("attention", "Stanford"), 23: w("attention", "transformer"),
 22: w("gpt", "GPT"), 9: w("gpt", "zero"), 15: w("gpt", "टू"), 27: w("gpt", "PyTorch"), 20: w("gpt", "लिखो"), 28: w("gpt", "लामा"), 24: w("gpt", "झाँको"),
 4: w("training", "Stanford"), 7: w("training", "language"), 16: w("training", "State"),
 11: w("chat", "Intro"), 8: w("chat", "Deep"), 12: w("chat", "How"), 1: w("chat", "बिना"),
 18: w("agents", "agents"), 10: w("agents", "plan"), 30: w("agents", "tools"), 25: w("agents", "improve"),
 17: w("vision", "software"), 29: w("vision", "इल्या"),
}
assert sorted(DOCK) == list(range(1, 31))
order = LEC["order"]
assert all(DOCK[a] < DOCK[b] for a, b in zip(order, order[1:])), [(a, DOCK[a]) for a in order]
B["end"] = r3(e("cta") + 1.0)
TL = {"fps": 60, "duration": B["end"], "beats": B, "dock": {str(k): v for k, v in DOCK.items()},
      "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES}, "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"151", "free", "stanford", "mit", "karpathy", "ilya", "sutskever", "30", "model", "neurons", "3blue1brown", "micrograd", "backpropagation",
        "tokens", "tokenizer", "attention", "umar", "jamil", "math", "gpt", "gpt-2", "pytorch", "llama", "training", "state", "llms", "deep", "dive",
        "agents", "plan", "tools", "improve", "picture", "software", "research", "126", "ai", "dm", "comment"}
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
print("dock gaps (s):", " ".join(f"{n:02d}:{DOCK[b] - DOCK[a]:.2f}" for a, b, n in zip(order, order[1:], order[1:])))
print("duration", TL["duration"])
