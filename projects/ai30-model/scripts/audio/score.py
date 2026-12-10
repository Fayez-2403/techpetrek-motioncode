"""The ai30-model score: an ORIGINAL bed (118 BPM, A minor) plus sound on every picture event, read from the scene's own
event times (audio/events.json, exported by scripts/capture/frames.mjs --events; fitted to Liam's words):
  hook: a pulsing sub, a hit on each name screen; the rewind: a tape-stop warble; the groove drops on the first floor slam;
  every floor slam: a boom; every lecture: a whoosh in and a pluck when it docks, the notes climbing as the tower grows;
  tokens: clicks as the strip splits; backprop: a reversed whoosh; the forward pass: an arpeggio up the eight floors;
  a ducked 150 ms stop before the flex hit; CTA hits on "Comment", "AI", "DM". Nothing sampled.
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
rng = np.random.default_rng(7)
BPM = 118; BEAT = 60 / BPM; BAR = 4 * BEAT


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



def tape(d=1.0):           # a tape rewind: a warbling chirp that falls, noise riding it, a stop click
    t = tt(d); f = 900 * np.exp(-t * 2.2) + 120 + 60 * np.sin(2 * np.pi * 9 * t)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + filt(noise(d), "bandpass", [600, 4000]) * 0.5
    return s * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.04)


CH = [(57, 60, 64, 69), (53, 57, 60, 65), (48, 52, 55, 60), (55, 59, 62, 67)]      # Am  F  C  G
RT = [45, 41, 36, 43]
F = EV["floors"]; G0 = F[0]; RW0, RW1 = EV["rewind"]; STOP = B["flex"]; END = B["dm"] + 0.6
SCALE = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]
# hook: a pulsing sub + pad, cut away by the rewind
add(pad((45, 52, 57), RW0 + 0.1, 900), 0.0, 0.16)
for k in range(int(RW0 / (BEAT / 2))): add(bass(33, BEAT / 2 * 0.9, 300), k * BEAT / 2, 0.2 * min(1, 0.45 + k / 16))
add(boom(0.8, 1.0), 0.0); add(whoosh(1.2, 4200, 400), 0.05, 0.45)                       # frame 0: the whip down the tower
add(boom(0.55, 0.8), B["hours"]); add(pluck(69, 0.5, 4000), B["hours"], 0.18)
add(clap() * 1.1, B["free"], 0.3); add(pluck(76, 0.4, 4000), B["free"], 0.15)
for k, c in enumerate(EV["hook"]):
    add(boom(0.75, 0.8), c); add(clap() * 1.2, c, 0.32); add(whoosh(0.22, 2500, 600), c - 0.2, 0.18, pan=(-1) ** k * 0.4)
    add(filt(noise(0.06), "bandpass", [800, 5000]) * np.exp(-tt(0.06) * 60), c, 0.4)
add(whoosh(1.4, 300, 2600), B["build"], 0.35)                                                 # the pull back to the whole tower
add(pad((57, 64, 69, 72), 1.2, 2600), B["model"] - 0.05, 0.12)
add(tape(RW1 - RW0 + 0.1), RW0, 0.5)                                                          # the rewind
add(filt(noise(0.03), "bandpass", [1500, 5000]) * np.exp(-tt(0.03) * 120), RW1, 0.5)
add(pad((45, 52), G0 - RW1 + 0.2, 500), RW1, 0.14)                                            # the breath on the empty plinth
add(riser(G0 - RW1 - 0.05, 160, 3000), RW1 + 0.05, 0.3)
# groove from the first floor slam to the CTA
nbars = int((END - G0) / BAR) + 1
for k in range(nbars):
    tb = G0 + k * BAR; c = k % 4
    add(pad(CH[c], BAR + 0.15), tb, 0.11)
    for b in range(4):
        t0 = tb + b * BEAT
        if t0 > END: break
        if STOP - 0.16 <= t0 < STOP: continue
        lite = t0 >= B["cta"]
        add(kick(0.78 if not lite else 0.5), t0, 0.6)
        if b in (1, 3): add(clap(), t0, 0.2 if not lite else 0.12, pan=0.05)
        add(hat(), t0 + BEAT / 2, 0.1, pan=0.3)
        add(hat(0.02, 9000), t0 + BEAT / 4, 0.045, pan=-0.3); add(hat(0.02, 9000), t0 + 3 * BEAT / 4, 0.045, pan=-0.3)
        for e in range(2): add(bass(RT[c] + (12 if (b * 2 + e) % 4 == 3 else 0), BEAT / 2 * 0.85), t0 + e * BEAT / 2, 0.19)
# every floor: a rise of the elevator, then the slam
for i, f in enumerate(F):
    if i: add(whoosh(0.5, 250, 2200), f - 0.5, 0.3, pan=(-1) ** i * 0.3)
    add(boom(0.9 if i else 1.0, 1.1), f + 0.28); add(crash(1.0), f + 0.28, 0.28); add(filt(thud(1.0), "lowpass", 240), f + 0.28, 0.45)
# every lecture: in on its word, a pluck when it docks (the melody climbs with the tower)
for k, n in enumerate(sorted(EV["docks"], key=lambda n: EV["docks"][n])):
    w, e = EV["docks"][n], EV["dockEnd"][n]
    add(whoosh(0.24, 800, 4200), w - 0.26, 0.26, pan=(-1) ** k * 0.4); add(blip(900, 1500, 0.08), w - 0.1, 0.1)
    add(pluck(SCALE[min(len(SCALE) - 1, k // 2)] + (0 if k % 2 == 0 else 12), 0.35, 3800), e - 0.02, 0.13, pan=(-1) ** k * 0.3); add(tick(3600, 0.025), e - 0.02, 0.18)
# floor mechanisms
for k in range(9): add(tick(2400 + k * 180, 0.02), B["split"] + k * 0.035, 0.16, pan=-0.6 + k * 0.15)             # the token strip splits
add(whoosh(0.7, 3800, 400)[::-1].copy(), B["backprop"] - 0.05, 0.3)                                            # backprop: a reversed whoosh
# the stop before the flex hit, the hit, the forward pass arpeggio up the floors on "model"
add(boom(1.0, 1.6), STOP); add(crash(2.0), STOP, 0.55)
for i in range(8): add(pluck([57, 60, 64, 69, 72, 76, 81, 84][i], 0.4, 4500), B["model2"] - 0.15 + i * 0.075, 0.13, pan=(i - 3.5) / 5)
add(whoosh(1.0, 300, 3000), B["cta"] - 0.1, 0.35)
for k, p in enumerate([B["comment"], B["ai"], B["dm"]]):
    add(filt(noise(0.02), "bandpass", [1800, 5000]) * np.exp(-tt(0.02) * 120), p, 0.45); add(pluck([76, 81, 84][k], 0.6, 4200), p + 0.02, 0.2 if k != 1 else 0.28)
add(boom(0.55, 1.0), B["ai"])
add(pad((57, 64, 69, 72), DUR - B["dm"] + 0.2, 2500), B["dm"] - 0.1, 0.2)

mix = np.stack([L, R], 1)[: int(DUR * SR)]
i0, i1 = int((STOP - 0.16) * SR), int((STOP - 0.01) * SR); mix[i0:i1] *= 10 ** (-18 / 20)
fade = int(0.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = filt(mix.T, "highpass", 30).T
mix /= np.max(np.abs(mix)) + 1e-9
(ROOT / "audio").mkdir(exist_ok=True)
wavfile.write(ROOT / "audio/score_raw.wav", SR, (mix * 0.89 * 32767).astype(np.int16))
print("wrote audio/score_raw.wav", f"{DUR:.2f} s;", len(EV["docks"]), "docks,", len(F), "floor slams")
