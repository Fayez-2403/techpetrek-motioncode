"""The amazon-ergo score: an ORIGINAL bed (120 BPM, D minor, sparse until the numbers, then a groove) plus sound on every
picture event, read from the scene's own event times (audio/events.json, exported by frames.mjs --events; fitted to Liam):
a typing tick per prompt word exactly when it appears, a whoosh + thud on every tile flip, a lock click on every highlight
ring, a pluck per way in the CTA (climbing), a 150 ms stop before "ERGO" so the keyword hit is the loudest moment.
Writes audio/score_raw.wav; mix_vo.py ducks it under the voice, master_score.py masters it.
    python -X utf8 -P scripts/audio/score.py
"""
import json, pathlib
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
TL = json.loads((ROOT / "web/public/timeline.json").read_text()); B = TL["beats"]
EV = json.loads((ROOT / "audio/events.json").read_text())
SR, DUR = 44100, TL["duration"]
N = int(DUR * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
BPM = 120; BEAT = 60 / BPM; BAR = 4 * BEAT


def add(sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N: return
    sig = sig[: N - i] * gain
    if i < 0: sig, i = sig[-i:], 0
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * l * 1.414; R[i:i + len(sig)] += sig * r * 1.414


tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda n: 440.0 * 2 ** ((n - 69) / 12)
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, btype=kind, fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def saw(f, t, det=0.0): ph = f * (1 + det) * t; return 2 * (ph - np.floor(ph + 0.5))
def sq(f, t): return np.sign(np.sin(2 * np.pi * f * t))


def kick(g=1.0):
    t = tt(0.42); f = 46 + 110 * np.exp(-t * 32)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 1.8) * g


def clap():
    t = tt(0.25); x = filt(noise(0.25), "bandpass", [900, 3800])
    e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, 0.011, 0.022)) * np.exp(-t * 12)
    return x * e * 0.7


def hat(d=0.04, f=7500): t = tt(d); return filt(noise(d), "highpass", f) * np.exp(-t * 110)
def tick(f=3200, d=0.03): t = tt(d); return filt(noise(d), "bandpass", [f * 0.7, f * 1.3]) * np.exp(-t * 160)


def pluck(n, d=0.4, cut=3200):
    t = tt(d); s = saw(hz(n), t) * 0.6 + saw(hz(n), t, 0.007) * 0.4
    b, a = butter(2, cut, fs=SR); return lfilter(b, a, s) * np.exp(-t * 7) * np.minimum(1, t * 400)


def pad(notes, d, cut=1400):
    t = tt(d); s = sum(saw(hz(n), t, dt) for n in notes for dt in (-0.005, 0.0, 0.006)) / (3 * len(notes))
    return filt(s, "lowpass", cut) * np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.35)


def bass(n, d, cut=700):
    t = tt(d); s = saw(hz(n), t) * 0.7 + sq(hz(n) / 2, t) * 0.3
    return filt(s, "lowpass", cut) * np.minimum(1, t / 0.004) * np.exp(-t * 3.5) * np.minimum(1, (d - t) / 0.01)


def whoosh(d=0.5, f0=500, f1=3500):
    t = tt(d); x = noise(d); out = np.zeros_like(x); n = 16; e = np.linspace(0, len(x), n + 1).astype(int)
    for k in range(n):
        fc = f0 * (f1 / f0) ** (k / (n - 1)); seg = x[max(0, e[k] - 800):e[k + 1]]
        out[e[k]:e[k + 1]] = filt(seg, "bandpass", [fc * 0.7, min(fc * 1.3, SR / 2 - 100)])[-(e[k + 1] - e[k]):]
    return out * np.sin(np.pi * t / d) ** 2 * 1.3


def boom(g=1.0, d=1.4):
    t = tt(d); f = 38 + 70 * np.exp(-t * 8)
    return np.tanh((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6) + filt(noise(d), "lowpass", 900) * np.exp(-t * 6) * 0.5) * 1.5) * g


def crash(d=1.6): t = tt(d); return filt(noise(d), "highpass", 4500) * np.exp(-t * 2.2) * 0.6


def thud(g=1.0):
    t = tt(0.35); f = 70 + 90 * np.exp(-t * 40)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + filt(noise(0.35), "bandpass", [300, 2500]) * np.exp(-t * 45) * 0.5) * g


def knock(f=180, g=1.0):   # a wooden crate hitting turf
    t = tt(0.16); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 38) + filt(noise(0.16), "bandpass", [500, 2600]) * np.exp(-t * 55) * 0.8) * g


def clank(g=1.0):          # a steel barrel
    t = tt(0.4); s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((310, 9), (742, 12), (1290, 16)))
    return (s / 3 + filt(noise(0.4), "bandpass", [1500, 6000]) * np.exp(-t * 40) * 0.4) * g


def blip(f0, f1, d=0.09): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR) * np.exp(-t * 24) * np.minimum(1, t * 800)
def zap(d=0.35):
    t = tt(d); f = 2400 * np.exp(-t * 7) + 180
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + filt(noise(d), "bandpass", [2000, 7000]) * 0.4) * np.exp(-t * 9)


def riser(d, f0=200, f1=2400):
    t = tt(d); return (whoosh(d, f0, f1) * 0.7 + np.sin(2 * np.pi * np.cumsum(np.geomspace(f0 / 2, f1 / 3, len(t))) / SR) * 0.25) * (t / d) ** 2


def power_on():            # a CRT coming on: the thunk, the whine
    t = tt(0.5); x = np.zeros(len(t)); th = thud(0.7); x[: len(th)] += th
    return x + np.sin(2 * np.pi * np.cumsum(np.linspace(900, 7500, len(t))) / SR) * np.exp(-t * 6) * 0.08




def words_at(n, a, b):                     # the scene types word k at eOut^-1(k/n) between a and b
    return [a + (1 - (1 - k / n) ** 0.25) * (b - a) for k in range(1, n + 1)]


CH = [(50, 53, 57, 62), (46, 50, 53, 58), (48, 52, 55, 60), (45, 49, 52, 57)]      # Dm  Bb  C  A
RT = [38, 34, 36, 33]
G0 = B["arch"] - 0.05; KW = B["kw"]; END = B["kw"] + 0.5
# hook + demos: a pulse and a pad, no drums yet (the typing is the rhythm)
add(pad((50, 57, 62), G0 + 0.2, 1100), 0.0, 0.14)
for k in range(int(G0 / BEAT)): add(bass(26, BEAT * 0.8, 260), k * BEAT, 0.2 * min(1, 0.5 + k / 12))
add(boom(0.7, 1.0), 0.0); add(pluck(74, 0.5, 4000), 0.02, 0.12)
for t in words_at(31, B["prompt"] + 0.08, B["n31"] - 0.02): add(tick(3600 + rng.uniform(-300, 300), 0.02), t, 0.22, pan=rng.uniform(-0.3, 0.3))
for t in words_at(24, B["demos"] - 0.05, B["blackhole"] - 0.15): add(tick(3800 + rng.uniform(-300, 300), 0.02), t, 0.18, pan=rng.uniform(-0.3, 0.3))
for t in words_at(42, B["fourier"] - 0.3, B["fourier"]): add(tick(4200 + rng.uniform(-300, 300), 0.015), t, 0.12, pan=rng.uniform(-0.3, 0.3))
add(pluck(81, 0.5, 4200), B["n31"] + 0.3, 0.14)                                          # "no human input"
for k, f in enumerate(sorted(EV["flips"])):
    add(whoosh(0.32, 700, 3800), f - 0.08, 0.32, pan=(-1) ** k * 0.3); add(filt(thud(0.9), "lowpass", 260), f + 0.3, 0.42)
add(boom(0.8, 1.3), B["blackhole"] + 0.2); add(riser(0.9, 120, 900) * 0.6, B["blackhole"] - 0.6, 0.3)   # the black hole
for k in range(10): add(pluck([62, 65, 69, 72, 74, 77, 81, 84, 86, 89][k], 0.25, 4500), B["fourier"] + 0.15 + k * 0.09, 0.07, pan=(-1) ** k * 0.5)   # the circles
# from the numbers on: the groove
nb = int((END - G0) / BAR) + 1
for k in range(nb):
    tb = G0 + k * BAR; c = k % 4
    add(pad(CH[c], BAR + 0.15), tb, 0.1)
    for b in range(4):
        t0 = tb + b * BEAT
        if t0 > END: break
        if KW - 0.16 <= t0 < KW: continue
        lite = t0 >= B["cta"]
        add(kick(0.75 if not lite else 0.55), t0, 0.55)
        if b in (1, 3): add(clap(), t0, 0.18 if not lite else 0.12, pan=0.05)
        add(hat(), t0 + BEAT / 2, 0.09, pan=0.3)
        for e in range(2): add(bass(RT[c] + (12 if (b * 2 + e) % 4 == 3 else 0), BEAT / 2 * 0.85), t0 + e * BEAT / 2, 0.17)
for c in EV["cuts"]: add(filt(thud(0.7), "lowpass", 180), c, 0.32); add(hat(0.025, 7000), c, 0.13, pan=0.2)   # every word cut gets a soft transient
for s in EV["spots"]: add(filt(noise(0.03), "bandpass", [1500, 5200]) * np.exp(-tt(0.03) * 110), s + 0.02, 0.4); add(blip(1200, 1800, 0.08), s + 0.04, 0.1)
for k, w in enumerate([B["w_bedrock"], B["w_hf"], B["w_tools"], B["w_sage"]]): add(pluck([69, 72, 76, 81][k], 0.5, 4200), w, 0.2, pan=(-0.4, 0.4, -0.4, 0.4)[k])
add(whoosh(0.7, 300, 3000), B["four"] - 0.25, 0.32); add(whoosh(0.6, 500, 3500), B["setup"] - 0.2, 0.32)
add(boom(1.0, 1.5), KW); add(crash(1.6), KW, 0.45); add(pluck(86, 0.7, 4500), KW + 0.02, 0.22)
add(pad((50, 57, 62, 65), DUR - KW + 0.2, 2400), KW - 0.05, 0.18)

mix = np.stack([L, R], 1)[: int(DUR * SR)]
i0, i1 = int((KW - 0.16) * SR), int((KW - 0.01) * SR); mix[i0:i1] *= 10 ** (-18 / 20)
fade = int(0.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = filt(mix.T, "highpass", 30).T; mix /= np.max(np.abs(mix)) + 1e-9
(ROOT / "audio").mkdir(exist_ok=True)
wavfile.write(ROOT / "audio/score_raw.wav", SR, (mix * 0.89 * 32767).astype(np.int16))
print("wrote audio/score_raw.wav", f"{DUR:.2f} s;", len(EV["flips"]), "flips,", len(EV["spots"]), "highlights")
