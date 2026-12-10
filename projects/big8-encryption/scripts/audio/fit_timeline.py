"""Fit the film to Liam's lines (audio/vo/words.json): the lines play back to back with their gaps; every beat is a spoken
word; every caption word carries its Roman spelling and its own start/end. Writes web/public/timeline.json and
audio/vo/placement.json (where each line's wav starts in the film).
    python -X utf8 -P scripts/audio/fit_timeline.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
LEAD = 0.25                      # frame 0 is already the hook picture; Liam starts a quarter second in
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\wऀ-ॿ-]", "", s).lower()
at, t = {}, LEAD
for l in LINES:
    t += l["gap"] if l["id"] != "hook" else 0
    at[l["id"]] = t; t += W[l["id"]]["dur"]


def w(lid, token, k=0, end=False):
    hits = [x for x in W[lid]["words"] if norm(x["w"]).startswith(norm(token))]
    if not hits: raise KeyError(f"{lid}: no {token!r} in {[x['w'] for x in W[lid]['words']]}")
    x = hits[min(k, len(hits) - 1)]
    return r3(at[lid] + (x["end"] if end else x["start"]))


s = lambda lid: r3(at[lid] + W[lid]["words"][0]["start"])
e = lambda lid: r3(at[lid] + W[lid]["words"][-1]["end"])
B = {"eight": w("hook", "आठ"), "together": w("hook", "साथ"),
     **{n.lower(): w("names", n) for n in ["OpenAI", "Anthropic", "Microsoft", "Google", "Cloudflare", "Amazon", "Oracle", "Apple"]},
     "ask": s("ask"), "upgrade": w("ask", "upgrade"), "asap": w("ask", "soon"),
     "nsa": s("nsa"), "nsa_word": w("nsa", "NSA"), "discoveries": w("nsa", "discoveries"), "threat": w("nsa", "significant"),
     "anthropic_line": s("anthropic"), "flaws": w("anthropic", "potential"),
     "prince": s("prince"), "yes": w("prince", "Yes"), "deal": w("prince", "deal"),
     "calm": s("calm"), "calm_nsa": w("calm", "NSA"), "immediate": w("calm", "immediate"),
     "cta": s("cta"), "pq": w("cta", "post-quantum"), "plan": w("cta", "plan"), "follow": w("cta", "follow"), "brand": w("cta", "Tech")}
B["end"] = r3(e("cta") + 1.0)
caps = []
for l in LINES:
    ws, ro = W[l["id"]]["words"], [x for x in l["roman"].split() if norm(x)]
    assert len(ws) == len(ro), (l["id"], len(ws), len(ro), [x["w"] for x in ws], ro)
    caps.append({"line": l["id"], "words": [{"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"])} for r, x in zip(ro, ws)]})
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES}, "caps": caps,
      "note": "fitted to Liam's takes by scripts/audio/fit_timeline.py"}
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
for l in LINES: print(f"{l['id']:10s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("beats", B); print("duration", B["end"])
