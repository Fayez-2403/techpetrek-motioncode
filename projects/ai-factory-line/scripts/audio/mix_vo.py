"""Mix the voice over the three score stems from score_factory.py.
- Voice: each line (audio/vo/<id>.wav) is levelled to -16 LUFS and placed at audio/vo/placement.json (from fit_timeline.py).
- music.wav ducks -10 dB under the voice (30 ms attack, 300 ms release), with an extra 1-4 kHz carve so the words sit in front.
- sfx.wav ducks lightly (-4 dB).
- hits.wav (the drop on "factory", the andon horn on "ruk") is never ducked.
The stop before the drop is already cut into the score, so there is none here. Writes audio/mix_raw.wav and
audio/vo_track.wav (for STT). Then master:
    python -I scripts/audio/mix_vo.py && python -I scripts/audio/master_score.py --in audio/mix_raw.wav --out audio/mix.wav --tp -2
"""
import json, pathlib, site, sys
sys.path.append(site.getusersitepackages())
import numpy as np, pyloudnorm as pyln, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import maximum_filter1d

ROOT = pathlib.Path(__file__).resolve().parents[2]
SR = 48000
def stem(name):
    x, r = sf.read(str(ROOT / "audio" / name), always_2d=True); x = x.astype(np.float64)
    if r != SR: x = resample_poly(x, SR, r, axis=0)
    return x
mus, sfx, hit = stem("music.wav"), stem("sfx.wav"), stem("hits.wav")
N = max(len(mus), len(sfx), len(hit))
pad = lambda x: np.pad(x, ((0, N - len(x)), (0, 0)))
mus, sfx, hit = pad(mus), pad(sfx), pad(hit)
meter = pyln.Meter(SR)
lv = lambda x, target: pyln.normalize.loudness(x, meter.integrated_loudness(x), target)
mus = lv(mus, -21.0); sfx = lv(sfx, -25.0)
hit = hit / (np.max(np.abs(hit)) + 1e-9) * 1.0                       # the drop peaks a little over the loudest voice peaks

PL = json.loads((ROOT / "audio/vo/placement.json").read_text())
vo = np.zeros(N)
for lid, at in PL.items():
    x, r = sf.read(str(ROOT / f"audio/vo/{lid}.wav"), always_2d=True); x = x.mean(1)
    if r != SR: x = resample_poly(x, SR, r)
    x = lv(x, -16.0); i = int(round(at * SR))
    if i < 0: x, i = x[-i:], 0
    x = x[: N - i]; vo[i:i + len(x)] += x

# duck envelope: peak-held voice level, smoothed (fast attack, slow release)
env = maximum_filter1d(np.abs(vo), int(0.03 * SR))
env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
sm = np.zeros_like(env); a_att, a_rel = 1 - np.exp(-1 / (0.03 * SR)), 1 - np.exp(-1 / (0.30 * SR)); y = 0.0
for k in range(len(env)):
    e = env[k]; y += (a_att if e > y else a_rel) * (e - y); sm[k] = y
dmus = 1 - (1 - 10 ** (-10 / 20)) * sm
dsfx = 1 - (1 - 10 ** (-4 / 20)) * sm
band = sosfilt(butter(2, [1000, 4000], btype="bandpass", fs=SR, output="sos"), mus, axis=0)
G0 = json.loads((ROOT / "web/public/timeline.json").read_text())["beats"]["t_factory"]
def gate(n, a, b, r=0.005):       # silence [a, b) with 5 ms ramps
    g = np.ones(n); i0, i1, k = int(a * SR), int(b * SR), int(r * SR)
    g[i0:i1] = 0; g[i0 - k:i0] = np.linspace(1, 0, k); g[i1:i1 + k] = np.linspace(0, 1, k); return g
def dip(g, a, b, db, r=0.008):   # pull [a, b) down by db with 8 ms ramps (multiplies into g)
    i0, i1, k = int(a * SR), int(b * SR), int(r * SR); lo = 10 ** (-db / 20)
    g[i0:i1] *= lo; g[i0 - k:i0] *= np.linspace(1, lo, k); g[i1:i1 + k] *= np.linspace(lo, 1, k); return g
gm = gate(N, G0 - 0.14, G0); gv = gate(N, G0 - 0.04, G0)      # the stop: bed + sfx out 140 ms, the voice's breath out 40 ms ("software" ends 46 ms before)
for c in json.loads((ROOT / "audio/events.json").read_text())["cuts"]:   # a 70 ms breath before every picture cut, so the cut's flick (hits stem) is heard
    gm = dip(gm, c - 0.075, c - 0.006, 14)
mix = ((mus - band * 0.55 * sm[:, None]) * dmus[:, None] + sfx * dsfx[:, None]) * gm[:, None] + hit + (vo * gv)[:, None]
pk = np.max(np.abs(mix)) + 1e-9
sf.write(str(ROOT / "audio/mix_raw.wav"), np.clip(mix / pk * 0.9, -1, 1), SR, subtype="PCM_16")
sf.write(str(ROOT / "audio/vo_track.wav"), np.clip(vo / (np.max(np.abs(vo)) + 1e-9) * 0.9, -1, 1), SR, subtype="PCM_16")
print(f"wrote audio/mix_raw.wav + vo_track.wav; {len(PL)} lines; {N / SR:.2f} s; music -21 LUFS (duck -10), sfx -25 (duck -4), hits peak 1.0")
