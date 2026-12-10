"""Tighten the read: inside each line, any pause between two words longer than --max (s) is cut down to --to (s) at its
quietest point, and every later word time moves with it (so captions and picture beats stay exact). Trailing silence
is trimmed to 0.25 s. Rewrites audio/vo/<id>.wav + words.json; the untouched takes stay as <id>_raw.wav / words_raw.json.
    python scripts/audio/vo_tighten.py [--max 0.24 --to 0.2]
"""
import json, pathlib, shutil, sys
import numpy as np
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
VO = ROOT / "audio/vo"
arg = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
MAXG, TO = arg("--max", 0.24), arg("--to", 0.2)
if not (VO / "words_raw.json").exists(): shutil.copy(VO / "words.json", VO / "words_raw.json")
W = json.loads((VO / "words_raw.json").read_text(encoding="utf-8"))
out = {}
for lid, m in W.items():
    raw = VO / f"{lid}_raw.wav"
    if not raw.exists(): shutil.copy(VO / f"{lid}.wav", raw)
    sr, x = wavfile.read(raw); x = x.astype(np.float64)
    words = [dict(w) for w in m["words"]]
    cuts = []                                                    # (start sample, samples removed)
    for a, b in zip(words, words[1:]):
        gap = b["start"] - a["end"]
        if gap > MAXG:
            s0, s1 = int(a["end"] * sr), int(b["start"] * sr)
            n = int((gap - TO) * sr)
            env = np.convolve(np.abs(x[s0:s1]), np.ones(256) / 256, mode="same")      # cut at the quietest stretch
            k = s0 + int(np.argmin([env[i:i + n].sum() for i in range(0, max(1, len(env) - n), 64)]) * 64) if len(env) > n else s0
            cuts.append((k, n))
    keep = np.ones(len(x), bool)
    for k, n in cuts: keep[k:k + n] = False
    y = x[keep]
    fade = int(0.004 * sr)
    for k, n in cuts:                                           # a short crossfade-ish smooth at each splice
        j = k - sum(nn for kk, nn in cuts if kk < k)
        if fade < j < len(y) - fade: y[j - fade:j + fade] *= np.concatenate([np.linspace(1, 0.6, fade), np.linspace(0.6, 1, fade)])
    shift = lambda t: t - sum(n for k, n in cuts if k < t * sr) / sr
    for w in words: w["start"], w["end"] = round(shift(w["start"]), 3), round(shift(w["end"]), 3)
    end = int((words[-1]["end"] + 0.25) * sr); y = y[:end]
    wavfile.write(VO / f"{lid}.wav", sr, np.clip(y, -32768, 32767).astype(np.int16))
    out[lid] = {"words": words, "dur": round(len(y) / sr, 3)}
    print(f"{lid:8s} {m['words'][-1]['end']:.2f} -> {words[-1]['end']:.2f} s ({len(cuts)} pauses cut)")
(VO / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
