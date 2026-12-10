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
 # hook: the chalk stands up on "AI", nobody there on "बिना", it writes 15 on "पंद्रह"
 "stand": w("hook", "AI"), "bina": w("hook", "बिना"), "wajah": w("hook", "वजह"), "fifteen": w("hook", "पंद्रह"), "github": w("hook", "गिटहब"), "hook_end": e("hook"),
 "plan": w("r01", "plan"), "tldraw": w("r01", "टी-एल-ड्रॉ"), "shapes": w("r01", "shapes"), "snap": w("r01", "snap"),
 "pointer": w("r02", "pointer"), "turn": w("r02", "मुड़ते"),
 "code": w("r03", "code"), "rangoli": w("r03", "रंगोली"),
 "math": w("r04", "math"), "anim": w("r04", "animation"), "engine": w("r04", "engine"),
 "box": w("r05", "box"), "bevel": w("r05", "bevel"), "shell": w("r05", "shell"), "cut": w("r05", "cut"),
 "cad": w("r06", "CAD"), "dims": w("r06", "dimensions"), "hatch": w("r06", "hatch"),
 "machines": w("r07", "machines"), "parts": w("r07", "parts"), "khol": w("r07", "खोल"),
 "logo_ai": w("r08", "AI"), "designer": w("r08", "designer"),
 "file": w("r09", "file"), "ui": w("r09", "UI"), "jaisa": w("r09", "जैसा"),
 "screen": w("r10", "screen"), "teen": w("r10", "तीन"), "dikhata": w("r10", "दिखाता"),
 "punch": w("r11", "punch"), "dhamaka": w("r11", "धमाका"),
 "web": w("r12", "web"), "physics": w("r12", "physics"),
 "rust2": w("r13", "Rust"), "editor": w("r13", "editor"),
 "html": w("r14", "एच-टी-एम-एल"), "likho": w("r14", "लिखो"), "mp4": w("r14", "एम-पी-फ़ोर"), "pao": w("r14", "पाओ"),
 "react": w("r15", "React"), "videos": w("r15", "videos"),
 "draw": w("wrap", "Draw"), "build": w("wrap", "build"), "animate": w("wrap", "animate"), "wcut": w("wrap", "cut"), "post": w("wrap", "post"), "sab": w("wrap", "सब"), "kiya": w("wrap", "किया"),
 "cta": s("cta"), "comment": w("cta", "Comment"), "chalk": w("cta", "chalk"), "follow": w("cta", "follow"),
}
for i in range(1, 16):
    B[f"s{i:02d}"], B[f"e{i:02d}"] = s(f"r{i:02d}"), e(f"r{i:02d}")
B["wrap"], B["wrap_end"], B["cta_end"] = s("wrap"), e("wrap"), e("cta")
B["end"] = r3(e("cta") + 0.8)          # the list is done under "Trek", then a 0.8 s resolved hold (G3: 0.6-1.4 s)
TL = {"fps": 60, "duration": B["end"], "beats": B, "lines": {l["id"]: [s(l["id"]), e(l["id"])] for l in LINES},
      "note": "fitted to the voice by scripts/audio/fit_timeline.py"}
(ROOT / "web/public").mkdir(parents=True, exist_ok=True)
(ROOT / "web/public/timeline.json").write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
KEYW = {"15", "github", "tldraw", "snap", "hairline", "pointer", "p5.js:", "rangoli.", "manim,", "3blue1brown", "sculta:", "box,", "bevel,", "shell,",
        "cut.", "cadcraft:", "cad,", "hatch", "anatomy", "parts", "logo-design-skill", "designer", "awesome-design-md:", "file,", "oil-ui", "teen",
        "directions", "bang-motion", "punch,", "dhamaka!", "matter-js:", "2d", "physics", "filmcraft:", "editor.", "hyperframes:", "html", "mp4",
        "remotion:", "react", "draw,", "build,", "animate,", "cut,", "post,", "ai", "chalk,", "follow", "trek."}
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
