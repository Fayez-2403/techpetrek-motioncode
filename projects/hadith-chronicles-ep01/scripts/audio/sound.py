"""The Hadith Chronicles soundscape: ORIGINAL, MUSIC-FREE, synthesised here (no samples, no instruments, no recitation).
Desert wind, night crickets, morning birds, footsteps on sand, a wooden door, falling provisions, fabric, the lamp; every
sound is placed from the scene's own events (audio/events.json + web/public/timeline.json). The ambience thins before the
revelation and falls silent around "वो शैतान था". Then the narration (audio/vo/*.wav, spliced per placement.json) on top,
the ambience ducked under it, mastered to -14 LUFS / -2 dBTP.  Writes audio/ambience.wav and audio/mix.wav.
    python -X utf8 -P scripts/audio/sound.py
"""
import json, pathlib
import numpy as np, pyloudnorm as pyln
import scipy.signal as ss
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d
from pedalboard import Pedalboard, Limiter

ROOT = pathlib.Path(__file__).resolve().parents[2]
TL = json.loads((ROOT / "web/public/timeline.json").read_text(encoding="utf-8")); B = TL["beats"]
EV = json.loads((ROOT / "audio/events.json").read_text())
SR, DUR = 44100, TL["duration"]; N = int(DUR * SR)
rng = np.random.default_rng(2311)
L = np.zeros(N + SR); R = np.zeros(N + SR)
tt = lambda d: np.arange(int(d * SR)) / SR
bp = lambda x, lo, hi, o=2: ss.sosfilt(ss.butter(o, [lo, hi], btype="bandpass", fs=SR, output="sos"), x)
lp = lambda x, f, o=2: ss.sosfilt(ss.butter(o, f, btype="lowpass", fs=SR, output="sos"), x)
noise = lambda d: rng.standard_normal(int(d * SR))


def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0: sig, i = sig[-i:], 0
    sig = sig[: len(L) - i] * g; a, b = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    L[i:i + len(sig)] += sig * a; R[i:i + len(sig)] += sig * b


def env_from(t_arr, pts):                          # piecewise-linear gain over time
    xs, ys = zip(*pts); return np.interp(t_arr, xs, ys)


T = np.arange(N) / SR
shots = EV["shots"]; tod = np.array(["dawn" if any(a <= x < b and s == "dawn" for a, b, s in shots) else "night" for x in np.arange(0, DUR, 0.05)])
dawnG = np.interp(T, np.arange(0, DUR, 0.05), (tod == "dawn").astype(float))
dawnG = np.convolve(dawnG, np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")    # 250 ms crossfades at the cuts
# the silence before the revelation: the ambience thins from "jaante ho", is gone around "wo shaitan tha", returns softly
quiet = env_from(T, [(0, 1), (B["silence"] - 0.4, 1), (B["silence"], 0.12), (B["reveal"], 0.12), (B["reveal"] + 1.2, 0.8), (B["know"], 0.8), (B["know"] + 1.5, 0.35),
                     (B["shaytan"] - 1.1, 0.04), (B["shaytan"] + 0.9, 0.04), (B["shaytan"] + 2.2, 0.55), (DUR, 0.55)])
# 1 desert wind: pink-ish noise in two bands, gusting
w1 = lp(np.cumsum(rng.standard_normal(N + SR)) * 0.002, 1200); w1 -= lp(w1, 60)
w2 = bp(rng.standard_normal(N + SR), 300, 1400) * 0.25
gust = 0.55 + 0.25 * np.sin(2 * np.pi * 0.07 * np.arange(N + SR) / SR) + 0.2 * np.sin(2 * np.pi * 0.19 * np.arange(N + SR) / SR + 1.3)
wind = (w1 / (np.abs(w1).max() + 1e-9) + w2) * gust
wq = np.concatenate([quiet, np.full(SR, quiet[-1])])
L += wind * 0.09 * wq; R += np.roll(wind, 900) * 0.09 * wq
# 2 night crickets (sparse, distant)
nightG = (1 - dawnG) * quiet
t0 = 0.0
while t0 < DUR:
    d = 0.12 + rng.uniform(0, 0.12); f = rng.uniform(4200, 4700); x = tt(d)
    chirp = np.sin(2 * np.pi * f * x) * (np.sin(2 * np.pi * 28 * x) > 0) * np.hanning(len(x))
    gi = nightG[min(N - 1, int(t0 * SR))]
    if gi > 0.05: add(chirp, t0, 0.010 * gi, rng.uniform(-0.8, 0.8))
    t0 += rng.uniform(0.5, 1.4)
# 3 morning birds on the dawn shots
t0 = 0.0
while t0 < DUR:
    gi = dawnG[min(N - 1, int(t0 * SR))] * quiet[min(N - 1, int(t0 * SR))]
    if gi > 0.3:
        base = rng.choice([2600, 3300, 4100]); pan = rng.uniform(-0.7, 0.7)
        for k in range(rng.integers(2, 6)):
            d = rng.uniform(0.05, 0.13); x = tt(d); f = base * (1 + 0.35 * np.sin(np.pi * x / d)) * rng.uniform(0.9, 1.15)
            add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(x)), t0 + k * rng.uniform(0.09, 0.16), 0.035 * gi, pan)
    t0 += rng.uniform(0.35, 1.1)
# 4 footsteps on sand, outside, before each night's door
def step(g):
    x = tt(0.11); s = lp(noise(0.11), 900) * np.exp(-x * 38) + np.sin(2 * np.pi * 70 * x) * np.exp(-x * 30) * 0.5
    return bp(s, 60, 2500) * g
for t_door, n in [(B["came"], 4), (B["night2"] + 0.6, 3), (B["third_time"] + 0.6, 4)]:
    for k in range(n): add(step(1.0), t_door - (n - k) * 0.42, 0.10 + 0.03 * k, -0.5)
# 5 the wooden door: a friction creak while it moves, a soft knock when it stops
def creak(d):
    x = tt(d); f = 230 + 140 * np.sin(2 * np.pi * 0.9 * x) + np.cumsum(rng.standard_normal(len(x))) * 0.02
    s = ss.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * (rng.random(len(x)) > 0.7))
    out = sum(bp(s, c * 0.9, c * 1.1) * a for c, a in ((620, 1.0), (1450, 0.6), (2900, 0.25)))
    return out * np.sin(np.pi * x / d) ** 0.7
def knock():
    x = tt(0.25); return lp(noise(0.25), 700) * np.exp(-x * 30) * 0.8 + np.sin(2 * np.pi * 110 * x) * np.exp(-x * 25) * 0.5
for a, d in [(B["came"], 1.6), (B["released"], 0.9), (B["night2"] + 0.6, 1.2), (B["third_time"] + 0.6, 1.6)]:
    add(creak(d), a, 0.06, -0.55); add(knock(), a + d - 0.05, 0.05, -0.55)
# 6 falling provisions: a granular trickle on every spill window
for a, b in [(-0.5, B["hook_end"] + 0.4), (B["handfuls"] - 0.05, B["handfuls"] + 2.4), (B["night2"] + 1.0, B["night2"] + 3.4), (B["third_time"] + 1.4, B["third_time"] + 3.4)]:
    a = max(0.0, a); d = b - a; n = int(d * 160); g = np.zeros(int(d * SR) + SR)
    for k in rng.uniform(0, d, n):
        i = int(k * SR); c = np.exp(-np.arange(220) / 30) * rng.standard_normal(220); g[i:i + 220] += c * rng.uniform(0.3, 1)
    g = bp(g, 1800, 7000) + bp(noise(len(g) / SR), 2000, 6000) * 0.03
    x = np.arange(len(g)) / SR; g *= np.clip(np.minimum(x / 0.3, (d - x) / 0.5), 0, 1)
    add(g, a, 0.11, 0.15)
# 7 fabric + a scuffle when he is seized; 8 the lamp flaring up
x = tt(0.9); fab = bp(noise(0.9), 1500, 5000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * x))) * np.exp(-x * 2.5)
add(fab, B["seized"] - 0.05, 0.12, 0.1); add(lp(noise(0.3), 500) * np.exp(-tt(0.3) * 14), B["seized"] + 0.05, 0.25)
x = tt(0.6); add(lp(noise(0.6), 900) * np.sin(np.pi * x / 0.6) ** 2, B["seized"] - 0.1, 0.12, -0.2)
amb = np.stack([L[:N], R[:N]], 1)
amb = ss.sosfilt(ss.butter(2, 35, btype="highpass", fs=SR, output="sos"), amb, axis=0)
wavfile.write(ROOT / "audio/ambience.wav", SR, (np.clip(amb / (np.abs(amb).max() + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))

# ---- the narration on top ----
PL = json.loads((ROOT / "audio/vo/placement.json").read_text()); meter = pyln.Meter(SR); vo = np.zeros(N)
for lid, info in PL.items():
    r, x = wavfile.read(ROOT / f"audio/vo/{lid}.wav"); x = x.astype(np.float64) / 32768
    if x.ndim > 1: x = x.mean(1)
    x = ss.resample_poly(x, SR, r)
    for cut, pause in sorted(info["splits"], reverse=True): i = int(cut * SR); x = np.concatenate([x[:i], np.zeros(int(pause * SR)), x[i:]])
    x = pyln.normalize.loudness(x, meter.integrated_loudness(x), -16.0); i = int(info["at"] * SR); x = x[: N - i]; vo[i:i + len(x)] += x
e = maximum_filter1d(np.abs(vo), int(0.04 * SR)); e = np.clip(e / (np.percentile(e[e > 1e-4], 90) + 1e-9), 0, 1)
sm = np.zeros_like(e); a1, a2 = 1 - np.exp(-1 / (0.04 * SR)), 1 - np.exp(-1 / (0.5 * SR)); y = 0.0
for k in range(len(e)): v = e[k]; y += (a1 if v > y else a2) * (v - y); sm[k] = y
ambN = amb / (np.abs(amb).max() + 1e-9); ambN = pyln.normalize.loudness(ambN, meter.integrated_loudness(ambN), -27.0)
mix = ambN * (1 - 0.45 * sm)[:, None] + vo[:, None]
mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0)
tp = lambda z: 20 * np.log10(np.max(np.abs(ss.resample_poly(z, 4, 1, axis=0))) + 1e-12)
for it in range(16):
    if tp(mix) <= -2: break
    mix = Pedalboard([Limiter(threshold_db=-2.4 - 0.35 * it, release_ms=90)])(mix.T.astype(np.float32), SR).T.astype(np.float64)
    mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0)
f = int(0.4 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; mix = np.clip(mix, -1, 1)
wavfile.write(ROOT / "audio/mix.wav", SR, (mix * 32767).astype(np.int16))
wavfile.write(ROOT / "audio/vo_track.wav", SR, (np.clip(vo / (np.abs(vo).max() + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))
print(f"mix {DUR:.2f} s  {meter.integrated_loudness(mix):.1f} LUFS  TP {tp(mix):.1f} dBTP")
