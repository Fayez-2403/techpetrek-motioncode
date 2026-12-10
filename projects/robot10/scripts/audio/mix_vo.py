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
TL = json.loads((ROOT / "web/public/timeline.json").read_text()); BB = TL["beats"]
# the two hits ("maintained", "ROBOT") are not ducked for 0.45 s, so the boom lands with the word
w = np.ones(len(sm))
for fx in (BB["maintained"], BB["robotcta"]):
    h0, h1, hr = int(fx * sr), int((fx + 0.45) * sr), int(0.12 * sr); w[h0:h1] = 0.3; w[h1:h1 + hr] = np.linspace(0.3, 1, hr)
sm = sm * w
duck = 1 - (1 - 10 ** (-10 / 20)) * sm
band = sosfilt(butter(2, [1000, 4000], btype="bandpass", fs=sr, output="sos"), m, axis=0)
mix = (m - band * 0.55 * sm[:, None]) * duck[:, None] + vo[:, None] * 1.0
wavfile.write(ROOT / "audio/mix_raw.wav", sr, (np.clip(mix / (np.max(np.abs(mix)) + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))
wavfile.write(ROOT / "audio/vo_track.wav", sr, (np.clip(vo / (np.max(np.abs(vo)) + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))
print("wrote audio/mix_raw.wav + audio/vo_track.wav;", len(PL), "lines; duck -10 dB")
