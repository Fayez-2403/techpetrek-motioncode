"""Fit the picture to the voice. Reads the measured word times (audio/vo/words.json) and the VO line anchors
(scripts/audio/vo_lines.json) and writes web/public/timeline.json + audio/vo/placement.json:
  - hook: the flash-forward runs until "studio" ends, the rewind fills the pause, the title lands as "17" is spoken,
    the counter runs to "hai", the dive follows the hook line;
  - stations start when the dive ends (2 s each);
  - finale: fixed offsets from the last station;
  - CTA: Follow / like / share / save are pressed on their own words, the comment pill on "REPOS".
    python scripts/audio/fit_timeline.py
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo/words.json").read_text(encoding="utf-8"))
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
TLP = ROOT / "web/public/timeline.json"
TL = json.loads(TLP.read_text())


def word(lid, w, k=0):
    hits = [x for x in W[lid]["words"] if x["w"] == w]
    return hits[k]


r3 = lambda x: round(x, 3)
at = {}
hook = next(l for l in LINES if l["id"] == "hook")
at["hook"] = hook["target"] - word("hook", hook["anchor"])["start"]
h = lambda w, key="start": at["hook"] + word("hook", w)[key]
flash1 = h("studio", "end") + 0.02
rew1 = max(flash1 + 0.55, h("सिर्फ़") + 0.04)
hook_end = h("है", "end")
TL["hook"] = {"flash": [0.0, r3(flash1)], "rewind": [r3(flash1), r3(rew1)], "title_land": [r3(rew1), r3(h("सत्रह") + 0.1)],
              "pads": {"first": r3(h("सत्रह")), "step": 0.07}, "counter": [r3(h("सत्रह")), r3(hook_end)], "dive": [r3(hook_end - 0.45), r3(hook_end + 1.55)]}
first = TL["hook"]["dive"][1]
TL["station"]["first"] = r3(first)
T = [first + 2 * i for i in range(17)]
T16 = T[16]
fd1 = T16 + 7.2
F = {"rise": [T16 + 0.4, T16 + 3.0], "gold": [T16 + 1.6, T16 + 4.4], "board_on": T16 + 4.4, "dive": [T16 + 4.6, fd1],
     "buttons_in": [fd1, fd1 + 0.15, fd1 + 0.3, fd1 + 0.45]}
cta = next(l for l in LINES if l["id"] == "cta")
at["cta"] = fd1 + 0.6 - word("cta", "Follow")["start"]
c = lambda w, key="start": at["cta"] + word("cta", w)[key]
F["presses"] = [c(w) + 0.03 for w in ("Follow", "like", "share", "save")]
F["comment"] = c("REPOS") + 0.03
F["end"] = at["cta"] + W["cta"]["words"][-1]["end"] + 0.55
TL["finale"] = {k: ([r3(x) for x in v] if isinstance(v, list) else r3(v)) for k, v in F.items()}
TL["duration"] = TL["finale"]["end"]
ns = {"first": first, "board_on": F["board_on"], "presses0": F["presses"][0], **{f"T{i}": T[i] for i in range(17)}}
for l in LINES:
    if l["id"] in at: continue
    tgt = l["target"] if isinstance(l["target"], (int, float)) else eval(l["target"], {}, ns)
    at[l["id"]] = tgt - word(l["id"], l["anchor"])["start"]
TLP.write_text(json.dumps(TL, indent=1))
(ROOT / "audio/vo/placement.json").write_text(json.dumps({k: r3(v) for k, v in at.items()}, indent=1))
for l in LINES:
    s = at[l["id"]]; e = s + W[l["id"]]["words"][-1]["end"]
    print(f"{l['id']:9s} {s:6.2f} -> {e:6.2f}  {l['roman']}")
print("hook", TL["hook"]); print("station.first", TL["station"]["first"]); print("finale", TL["finale"]); print("duration", TL["duration"])

# ---- word-level captions (Roman), aligned to the voice's word times; chunks of <= 5 words, broken at punctuation
KEY = {"3d", "studio", "17", "github", "repos", "sketch", "plan", "scan", "blender", "three.js", "style", "brand", "ai", "motion",
       "sliders", "code", "video", "premiere", "follow", "like", "share", "save", "dm", "links"}
caps = []
for l in LINES:
    tts = [x for x in W[l["id"]]["words"] if x["w"].strip(".,!?।…") != ""]
    rom = l["roman"].split()
    words, j = [], 0
    for r in rom:
        bare = r.strip(".,!?:…").lower()
        x = dict(tts[j]); j += 1
        while bare.isascii() and x["w"].isascii() and x["w"].lower() != bare and j < len(tts) and bare.startswith((x["w"]).lower()):
            x["w"] += tts[j]["w"]; x["end"] = tts[j]["end"]; j += 1
        words.append({"w": r, "t0": r3(at[l["id"]] + x["start"]), "t1": r3(at[l["id"]] + x["end"]), "key": bare in KEY})
    assert j == len(tts), (l["id"], j, len(tts))
    chunk, chunks = [], []
    for k, w in enumerate(words):
        chunk.append(w)
        if len(chunk) >= 5 or w["w"][-1] in ".,!?:…" or k == len(words) - 1:
            chunks.append(chunk); chunk = []
    caps.append({"id": l["id"], "end": r3(words[-1]["t1"] + 0.35), "chunks": chunks})
(ROOT / "web/public/captions.json").write_text(json.dumps({"hide": [[TL["hook"]["title_land"][0], TL["hook"]["dive"][0] + 0.6]], "lines": caps}, ensure_ascii=False, indent=1), encoding="utf-8")
print("captions:", sum(len(c["chunks"]) for c in caps), "chunks")
