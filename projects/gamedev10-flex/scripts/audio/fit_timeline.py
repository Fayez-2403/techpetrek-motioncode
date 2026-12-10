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
 "cut1": s("hook"), "cut2": w("hook", "Codex"), "cut3": w("hook", "ट्रिपल-ए"), "cut4": w("hook", "game"), "pull": w("hook", "दस"), "hook_end": e("hook"),
 "gf": s("r01"), "unity": w("r01", "Unity"), "unreal": w("r01", "Unreal"), "godot": w("r01", "Godot"), "threejs": w("r01", "three.js"),
 "br": s("r02"), "br_unity": w("r02", "Unity"), "br_godot": w("r02", "Godot"), "br_unreal": w("r02", "Unreal"), "codex": w("r02", "Codex"), "live": w("r02", "live"),
 "sc": s("r05"), "textures": w("r05", "textures"), "skyboxes": w("r05", "skyboxes"), "models": w("r05", "models"),
 "tr": s("r06"), "hills": w("r06", "पहाड़"), "grass": w("r06", "घास"), "land": w("r06", "ज़मीन"), "km": w("r06", "किलोमीटर"),
 "jolt": w("r07", "जोल्ट"), "horizon": w("r07", "होराइज़न"), "death": w("r07", "डेथ"),
 "ozz": s("r08"), "skeleton": w("r08", "skeleton"), "blending": w("r08", "blending"), "ik": w("r08", "IK"),
 "nav": s("r09"), "path": w("r09", "रास्ता"), "crowd": w("r09", "crowd"),
 "mo": s("r10"), "gltfpack": w("r10", "gltfpack"), "pct": w("r10", "छियालीस"), "smaller": w("r10", "छोटे"),
 "flex": s("flex"), "studio": w("flex", "studio"),
 "cta": s("cta"), "comment": w("cta", "GAME"), "follow": w("cta", "follow"),
}
B["presses"] = [B["follow"], r3(B["follow"] + 0.36), r3(B["follow"] + 0.72), r3(B["follow"] + 1.08)]
B["end"] = r3(max(e("cta"), B["presses"][-1]) + 0.7)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES},
      "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"chatgpt", "codex", "aaa-style", "10", "github", "studio!", "gamefactory-3a:", "unity,", "unreal,", "godot", "three.js", "editor", "live",
        "scenario", "textures,", "skyboxes", "3d", "terrain3d", "pahaad,", "kilometer", "jolt:", "horizon", "forbidden", "west", "death", "stranding", "2",
        "ozz-animation", "skeleton,", "blending", "ik.", "recast", "crowd", "meshoptimizer", "gltfpack", "46", "percent", "repos,", "level,", "game", "studio.", "game,", "follow"}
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
(ROOT / "web/public/captions.json").write_text(json.dumps({"lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
for l in LINES: print(f"{l['id']:6s} {s(l['id']):6.2f} -> {e(l['id']):6.2f}")
print("duration", TL["duration"])
