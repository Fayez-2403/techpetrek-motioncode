"""A gentle master for the flex score: no compressor (it flattened the drop), just loudness to -14 LUFS and a peak limiter
iterated until the true peak sits under the ceiling. The drop at 44.2 s stays the loudest quarter-second.
    python scripts/audio/master_score.py [--lufs -14 --tp -4]
"""
import argparse, pathlib
import numpy as np, pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import resample_poly
from pedalboard import Pedalboard, Limiter

ROOT = pathlib.Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser(); ap.add_argument("--lufs", type=float, default=-14); ap.add_argument("--tp", type=float, default=-4)
ap.add_argument("--in", dest="inp", default="audio/score_raw.wav"); ap.add_argument("--out", default="audio/score.wav")
a = ap.parse_args()
sr, x = wavfile.read(ROOT / a.inp); y = x.astype(np.float64) / 32768
meter = pyln.Meter(sr)
tp = lambda z: 20 * np.log10(np.max(np.abs(resample_poly(z, 4, 1, axis=0))) + 1e-12)
y = pyln.normalize.loudness(y, meter.integrated_loudness(y), a.lufs)
for it in range(16):
    if tp(y) <= a.tp: break
    y = Pedalboard([Limiter(threshold_db=a.tp - 0.4 - 0.35 * it, release_ms=90)])(y.T.astype(np.float32), sr).T.astype(np.float64)
    y = pyln.normalize.loudness(y, meter.integrated_loudness(y), a.lufs)
y = np.clip(y, -1, 1)
wavfile.write(ROOT / a.out, sr, (y * 32767).astype(np.int16))
print(f"{a.out}: {meter.integrated_loudness(y):.1f} LUFS, true peak {tp(y):.1f} dBTP")
