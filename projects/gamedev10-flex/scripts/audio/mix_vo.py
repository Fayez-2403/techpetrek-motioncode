"""Mix the voice over the score. Each line (audio/vo/<id>.wav) is levelled to -16 LUFS and placed at audio/vo/placement.json
(from fit_timeline.py). The music ducks ~8 dB under the voice (30 ms attack, 300 ms release) with an extra 1-4 kHz carve,
so the words sit in front. Writes audio/mix_raw.wav (+ audio/vo_track.wav for STT), then master:
    python scripts/audio/mix_vo.py && python scripts/audio/master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2.6
"""
import json, pathlib
import numpy as np, pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import maximum_filter1d

ROOT = pathlib.Path(__file__).resolve().parents[2]
sr, m = wavfile.read(ROOT / "audio/score_raw.wav"); m = m.astype(np.float64) / 32768
PL = json.loads((ROOT / "audio/vo/placement.json").read_text())
vo = np.zeros(len(m)); meter = pyln.Meter(sr)
for lid, at in PL.items():
    r, x = wavfile.read(ROOT / f"audio/vo/{lid}.wav"); x = x.astype(np.float64) / 32768
    if x.ndim > 1: x = x.mean(1)
    if r != sr: x = resample_poly(x, sr, r)
    x = pyln.normalize.loudness(x, meter.integrated_loudness(x), -16.0)
    i = int(round(at * sr))
    if i < 0: x, i = x[-i:], 0
    x = x[: len(vo) - i]; vo[i:i + len(x)] += x
# the duck envelope: peak-held voice level, smoothed (fast attack, slow release)
env = maximum_filter1d(np.abs(vo), int(0.03 * sr))
env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
sm = np.zeros_like(env); a_att, a_rel = 1 - np.exp(-1 / (0.03 * sr)), 1 - np.exp(-1 / (0.30 * sr)); y = 0.0
for k in range(len(env)):
    e = env[k]; y += (a_att if e > y else a_rel) * (e - y); sm[k] = y
duck = 1 - (1 - 10 ** (-10 / 20)) * sm
band = sosfilt(butter(2, [1000, 4000], btype="bandpass", fs=sr, output="sos"), m, axis=0)
mix = (m - band * 0.55 * sm[:, None]) * duck[:, None] + vo[:, None] * 1.0
# the stop: 140 ms of near-silence (voice tail included) right before the flex drop, so the hit is the loudest moment
TL = json.loads((ROOT / "web/public/timeline.json").read_text()); fx = TL["beats"]["flex"]
i0, i1, rr = int((fx - 0.15) * sr), int((fx - 0.01) * sr), int(0.005 * sr)
g = np.ones(len(mix)); g[i0:i1] = 10 ** (-8 / 20); g[i0 - rr:i0] = np.linspace(1, g[i0], rr); g[i1:i1 + rr] = np.linspace(g[i0], 1, rr); mix = mix * g[:, None]
wavfile.write(ROOT / "audio/mix_raw.wav", sr, (np.clip(mix / (np.max(np.abs(mix)) + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))
wavfile.write(ROOT / "audio/vo_track.wav", sr, (np.clip(vo / (np.max(np.abs(vo)) + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))
print("wrote audio/mix_raw.wav + audio/vo_track.wav;", len(PL), "lines; duck -10 dB")
