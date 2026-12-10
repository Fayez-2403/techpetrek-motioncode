"""Fit each carousel page to its English line (audio/vo_car/words.json): the voice starts at LEAD s, every beat is a spoken
word, the page lasts until the line ends + TAIL. Writes web/public/car_timeline.json ({p1: {dur, vo_at, b: {...}}}) and
web/public/car_captions.json (word captions per page, same format as the reel's).
    python -X utf8 -P scripts/audio/fit_car.py
"""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[2]
W = json.loads((ROOT / "audio/vo_car/words.json").read_text(encoding="utf-8"))
LINES = {l["id"]: l for l in json.loads((ROOT / "scripts/audio/vo_car_en.json").read_text(encoding="utf-8"))["lines"]}
LEAD, TAIL = 0.35, 0.95
r3 = lambda x: round(x, 3)
norm = lambda s: re.sub(r"[^\w.-]", "", s).lower().strip(".")
def w(pid, tok, k=0):
    hits = [x for x in W[pid]["words"] if norm(x["w"]) == norm(tok)]
    if not hits: raise KeyError(f"{pid}: {tok!r} not in {[x['w'] for x in W[pid]['words']]}")
    return r3(LEAD + hits[min(k, len(hits) - 1)]["start"])
end = lambda pid: r3(LEAD + W[pid]["words"][-1]["end"])
BEATS = {
 "p1": {"prompt": w("p1", "prompt"), "n31": w("p1", "thirty-one"), "chess": w("p1", "chess"), "no": w("p1", "No")},
 "p2": {"one": w("p2", "One"), "trillion": w("p2", "trillion"), "over": w("p2", "Over"), "hundred": w("p2", "hundred"), "free": w("p2", "Free"), "and": w("p2", "And"), "number": w("p2", "number")},
 "p3": {"four": w("p3", "Four"), "bedrock": w("p3", "Bedrock"), "open": w("p3", "open"), "claude": w("p3", "Claude"), "sage": w("p3", "SageMaker")},
 "p4": {"follow": w("p4", "Follow"), "daily": w("p4", "daily"), "ai": w("p4", "AI"), "drops": w("p4", "drops"), "comment": w("p4", "comment"), "ergo": w("p4", "ERGO")},
}
KEY = {"ergo", "31", "chess", "1.1", "trillion", "55", "billion", "400", "free", "one", "bedrock", "api", "claude", "code", "kiro", "sagemaker", "follow", "comment", "tech", "pe", "trek"}
TLc, CAPc = {}, {}
for pid, b in BEATS.items():
    TLc[pid] = {"dur": r3(end(pid) + TAIL), "vo_at": LEAD, "end_vo": end(pid), "b": b}
    tts = [x for x in W[pid]["words"] if norm(x["w"])]; cap = LINES[pid]["caption"].split(); spans = LINES[pid].get("spans", {}); words, j = [], 0
    for c in cap:
        x = dict(tts[j]); j += 1
        for _ in range(spans.get(c.strip(".,!?:"), 1) - 1): x["end"] = tts[j]["end"]; j += 1
        words.append({"w": c, "t0": r3(LEAD + x["start"]), "t1": r3(LEAD + x["end"]), "key": c.lower().strip(".,!?:") in KEY})
    assert j == len(tts), (pid, j, len(tts), [x["w"] for x in tts], cap)
    chunk, chunks = [], []
    for k, ww in enumerate(words):
        chunk.append(ww)
        if len(chunk) >= 4 or ww["w"][-1] in ".,!?:" or k == len(words) - 1: chunks.append(chunk); chunk = []
    CAPc[pid] = {"lines": [{"id": pid, "end": r3(words[-1]["t1"] + 0.3), "chunks": chunks}]}
    print(pid, "dur", TLc[pid]["dur"], b)
(ROOT / "web/public/car_timeline.json").write_text(json.dumps(TLc, indent=1))
(ROOT / "web/public/car_captions.json").write_text(json.dumps(CAPc, ensure_ascii=False, indent=1), encoding="utf-8")
