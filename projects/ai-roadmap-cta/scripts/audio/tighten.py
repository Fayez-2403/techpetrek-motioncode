"""Shorten the long pauses INSIDE each narration line (no time-stretch, the voice is untouched): every silence longer than
MAXP becomes KEEP seconds (KEEPQ after a '?' phrase end). Phrase and word times in audio/out/lines_reel.json are remapped
through the same cut map, so captions and picture cues stay exact. Run after vo.py, before timing.py.
    python scripts/audio/tighten.py            # writes the tightened wavs in place, keeps the originals in audio/out/reel_raw/
"""
import json, pathlib, shutil, sys
import numpy as np
import soundfile as sf

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from version import OUT as VOUT  # noqa: E402
MAXP, KEEP, KEEPQ, HOP = 0.22, 0.14, 0.20, 0.01

meta_p = VOUT / "lines_reel.json"; meta = json.loads(meta_p.read_text(encoding="utf-8"))
if "tightened" in meta["source"]: sys.exit("lines_reel.json is already tightened: re-run vo.py reel first (cached take, no credits)")
# exact word times from the take's character timestamps (caption word k = tts word k inside each phrase)
import vo  # noqa: E402
ROOT = HERE.parent.parent
TXT = "\n\n".join(l["tts"] for l in vo.SCRIPT["reel"])
CT = vo.char_times(TXT, json.loads((ROOT / "audio" / "takes" / meta["take"].replace(".mp3", ".json")).read_text()))
exact = fallback = 0; off = 0
for l, sl in zip(meta["lines"], vo.SCRIPT["reel"]):
    assert l["id"] == sl["id"]
    tts = sl["tts"]; s0 = max(0.0, CT[off][0] - 0.05)
    for p, (c0, c1) in zip(l["phrases"], vo.spans(tts, off, vo.phrases(tts))):
        seg = TXT[c0:c1 + 1]; tw = seg.split(); cw = p["words"]
        if len(tw) == len(cw):
            pos = c0
            for w, t in zip(cw, tw):
                i = TXT.index(t, pos); j = i + len(t.rstrip(" ,.?!:…")) - 1; pos = i + len(t)
                w["t0"], w["t1"] = round(CT[i][0] - s0, 3), round(CT[max(i, j)][1] - s0, 3)
            exact += 1
        else: fallback += 1
    off += len(tts) + 2
print(f"word times: {exact} phrases exact from the take, {fallback} estimated")
raw = VOUT / "reel_raw"; raw.mkdir(exist_ok=True)
saved = 0.0
for l in meta["lines"]:
    src = raw / f"{l['id']}.wav"
    shutil.copy(VOUT / "reel" / f"{l['id']}.wav", src)   # always the fresh cut: tighten only runs on an untightened take, so a stale backup is a previous take
    y, sr = sf.read(src, dtype="float32")
    n = len(y) // int(HOP * sr); fr = y[: n * int(HOP * sr)].reshape(n, -1)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9); quiet = db < db.max() - 38
    # silent runs strictly inside the line (not the lead-in or the tail)
    first, last = np.argmax(~quiet), n - np.argmax(~quiet[::-1])
    runs, i = [], first
    while i < last:
        if quiet[i]:
            j = i
            while j < last and quiet[j]: j += 1
            runs.append((i * HOP, j * HOP)); i = j
        else: i += 1
    qends = [p["t1"] for p in l["phrases"] if p["cap"].rstrip().endswith("?")]
    cuts = []                                                      # (start, end) of audio removed, in line seconds
    for a, b in runs:
        keep = KEEPQ if any(abs(a - q) < 0.25 for q in qends) else KEEP
        if b - a > MAXP: m = (a + b) / 2; cuts.append((m - (b - a - keep) / 2, m + (b - a - keep) / 2))
    def remap(t):
        return t - sum(min(max(t - c0, 0), c1 - c0) for c0, c1 in cuts)
    keep_mask = np.ones(len(y), bool)
    for c0, c1 in cuts: keep_mask[int(c0 * sr):int(c1 * sr)] = False
    out = y[keep_mask].copy()
    for c0, _ in cuts:                                             # 6 ms crossfade-free joins: tiny fade at each seam
        k = int(remap(c0) * sr); f = int(0.006 * sr)
        if f < k < len(out) - f: out[k - f:k] *= np.linspace(1, 0.3, f); out[k:k + f] *= np.linspace(0.3, 1, f)
    sf.write(VOUT / "reel" / f"{l['id']}.wav", out, sr, subtype="PCM_16")
    for p in l["phrases"]:
        p["t0"], p["t1"] = round(remap(p["t0"]), 3), round(remap(p["t1"]), 3)
        for w in p["words"]: w["t0"], w["t1"] = round(remap(w["t0"]), 3), round(remap(w["t1"]), 3)
    d0 = l["dur"]; l["dur"] = round(len(out) / sr, 3); saved += d0 - l["dur"]
    print(f"{l['id']}  {d0:5.2f} -> {l['dur']:5.2f} s  ({len(cuts)} pauses)")
meta["source"] += f" | tightened: pauses > {MAXP}s -> {KEEP}s, exact word times (tighten.py)"
meta_p.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"saved {saved:.2f} s, speech now {sum(l['dur'] for l in meta['lines']):.1f} s")
