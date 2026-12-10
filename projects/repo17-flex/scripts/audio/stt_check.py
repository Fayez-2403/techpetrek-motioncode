"""STT read-back of every VO line (faster-whisper, local; audio passed as a 16 kHz array because this machine's PyAV
decode fails). Prints what the model heard next to the Roman script.
    python scripts/audio/stt_check.py [--model small|medium] [--lang en|hi] [--only id,id]
"""
import json, pathlib, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from faster_whisper import WhisperModel

ROOT = pathlib.Path(__file__).resolve().parents[2]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
m = WhisperModel(arg("--model", "small"), device="cpu", compute_type="int8")
only = arg("--only", None)
for l in json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]:
    if only and l["id"] not in only.split(","): continue
    sr, x = wavfile.read(ROOT / f"audio/vo/{l['id']}.wav"); x = x.astype(np.float32) / 32768
    if x.ndim > 1: x = x.mean(1)
    segs, _ = m.transcribe(resample_poly(x, 16000, sr).astype(np.float32), language=arg("--lang", "en"))
    print(f"{l['id']:9s} heard: {' '.join(s.text.strip() for s in segs)}\n          wrote: {l['roman']}")
