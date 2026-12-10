"""Mix the voice over the three score stems from score_sarvam.py.
- Voice: each line (audio/vo/<id>.wav) is levelled to -16 LUFS and placed at audio/vo/placement.json (from fit_timeline.py).
- music.wav ducks -10 dB under the voice (30 ms attack, 300 ms release), with an extra 1-4 kHz carve so the words sit in front.
- sfx.wav ducks lightly (-4 dB).
- hits.wav (the Motion Designer slam, the drop on "saintalees", the cut flicks) is never ducked.
The stop before the drop: bed + sfx out for 150 ms; the voice runs through it (Liam is mid-sentence: "Poore" ... "saintalees"). Writes audio/mix_raw.wav and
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

PL = json.loads((ROOT / "audio/vo/placement.json").read_text())
vo = np.zeros(N)
for lid, at in PL.items():
    x, r = sf.read(str(ROOT / f"audio/vo/{lid}.wav"), always_2d=True); x = x.mean(1)
    if r != SR: x = resample_poly(x, SR, r)
    x = lv(x, -16.0); i = int(round(at * SR))
    if i < 0: x, i = x[-i:], 0
    x = x[: N - i]; vo[i:i + len(x)] += x

# the hits bus by loudness, not by sample peak: the drop's first quarter-second sits DROP_DB over the loudest quarter of the
# voice. Scaling by peak let the score's noise and the master's limiter decide (the drop swung -13.4 -> -10.6 dB per quarter).
DROP_DB = 1.5
G0b = json.loads((ROOT / "web/public/timeline.json").read_text())["beats"]["h_47"]
q = int(0.25 * SR); rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12)
vq = max(rms(vo[i:i + q]) for i in range(0, N - q, q)); hq = rms(hit[int(G0b * SR):int(G0b * SR) + q].mean(1))
hit = hit * (vq * 10 ** (DROP_DB / 20) / hq)
# de-esser: Liam's loudest sibilants (a ~10 kHz "s" at 38.16 s) made the AAC encode overshoot to -0.5 dBTP. Pull the
# 4.5-11 kHz band down only where it exceeds its own 90th percentile (up to -9 dB, 4 ms peak hold, 10 ms smoothing)
from scipy.ndimage import uniform_filter1d
sib = sosfilt(butter(4, [4500, 11000], btype="bandpass", fs=SR, output="sos"), vo)
se = uniform_filter1d(maximum_filter1d(np.abs(sib), int(0.004 * SR)), int(0.010 * SR))
thr = np.percentile(se[se > 1e-4], 90)
gr = np.clip(thr / (se + 1e-12), 10 ** (-9 / 20), 1.0)
vo = vo - sib * (1 - gr)
# duck envelope: peak-held voice level, smoothed (fast attack, slow release)
env = maximum_filter1d(np.abs(vo), int(0.03 * SR))
env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
sm = np.zeros_like(env); a_att, a_rel = 1 - np.exp(-1 / (0.03 * SR)), 1 - np.exp(-1 / (0.30 * SR)); y = 0.0
for k in range(len(env)):
    e = env[k]; y += (a_att if e > y else a_rel) * (e - y); sm[k] = y
dmus = 1 - (1 - 10 ** (-10 / 20)) * sm
dsfx = 1 - (1 - 10 ** (-4 / 20)) * sm
band = sosfilt(butter(2, [1000, 4000], btype="bandpass", fs=SR, output="sos"), mus, axis=0)
G0 = json.loads((ROOT / "web/public/timeline.json").read_text())["beats"]["h_47"]
def gate(n, a, b, r=0.005):       # silence [a, b) with 5 ms ramps
    g = np.ones(n); i0, i1, k = int(a * SR), int(b * SR), int(r * SR)
    g[i0:i1] = 0; g[i0 - k:i0] = np.linspace(1, 0, k); g[i1:i1 + k] = np.linspace(0, 1, k); return g
def dip(g, a, b, db, r=0.008):   # pull [a, b) down by db with 8 ms ramps (multiplies into g)
    i0, i1, k = int(a * SR), int(b * SR), int(r * SR); lo = 10 ** (-db / 20)
    g[i0:i1] *= lo; g[i0 - k:i0] *= np.linspace(1, lo, k); g[i1:i1 + k] *= np.linspace(lo, 1, k); return g
gm = gate(N, G0 - 0.15, G0); gv = np.ones(N)                   # the stop: bed + sfx out 150 ms, the voice untouched
for c in json.loads((ROOT / "audio/events.json").read_text())["cuts"]:   # a 70 ms breath before every picture cut, so the cut's flick (hits stem) is heard
    gm = dip(gm, c - 0.075, c - 0.006, 14)
mix = ((mus - band * 0.55 * sm[:, None]) * dmus[:, None] + sfx * dsfx[:, None]) * gm[:, None] + hit + (vo * gv)[:, None]
pk = np.max(np.abs(mix)) + 1e-9
sf.write(str(ROOT / "audio/mix_raw.wav"), np.clip(mix / pk * 0.9, -1, 1), SR, subtype="PCM_16")
sf.write(str(ROOT / "audio/vo_track.wav"), np.clip(vo / (np.max(np.abs(vo)) + 1e-9) * 0.9, -1, 1), SR, subtype="PCM_16")
print(f"wrote audio/mix_raw.wav + vo_track.wav; {len(PL)} lines; {N / SR:.2f} s; music -21 LUFS (duck -10), sfx -25 (duck -4), drop quarter +{DROP_DB} dB over the loudest voice quarter")
