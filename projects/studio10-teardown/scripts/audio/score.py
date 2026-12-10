"""The teardown score: an ORIGINAL bed (100 BPM, soft workshop groove) plus sound on every picture event, all read from
web/public/timeline.json (which is fitted to the voice). Nothing sampled. Writes audio/score_raw.wav (music + SFX);
mix_vo.py ducks it under the voice, master_score.py masters it.
    python scripts/audio/score.py
"""
import json, pathlib
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
TL = json.loads((ROOT / "web/public/timeline.json").read_text())
SR, DUR = 44100, TL["duration"]
N = int(DUR * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(10)
HK, UT, VD, CT = TL["hook"], TL["units"], TL["verdict"], TL["cta"]
BPM = 100; BEAT = 60 / BPM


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


def kick(g=1.0):
    t = tt(0.4); f = 48 + 95 * np.exp(-t * 30)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * 1.5) * g


def tick(f=3200, d=0.03):
    t = tt(d); return filt(noise(d), "bandpass", [f * 0.7, f * 1.3]) * np.exp(-t * 160)


def clack():
    t = tt(0.12); return filt(noise(0.12), "bandpass", [1200, 4200]) * np.exp(-t * 70) + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 60) * 0.3


def pluck(n, d=0.5, cut=3000):
    t = tt(d); s = saw(hz(n), t) * 0.6 + saw(hz(n), t, 0.006) * 0.4
    b, a = butter(2, cut, fs=SR); return lfilter(b, a, s) * np.exp(-t * 6) * np.minimum(1, t * 400)


def pad(notes, d):
    t = tt(d); s = sum(saw(hz(n), t, dt) for n in notes for dt in (-0.004, 0.0, 0.005)) / (3 * len(notes))
    return filt(s, "lowpass", 1200) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.4)


def sub(n, d): t = tt(d); return np.sin(2 * np.pi * hz(n) * t) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03)


def whoosh(d=0.5, f0=500, f1=3500):
    t = tt(d); x = noise(d); out = np.zeros_like(x); n = 16; e = np.linspace(0, len(x), n + 1).astype(int)
    for k in range(n):
        fc = f0 * (f1 / f0) ** (k / (n - 1)); seg = x[max(0, e[k] - 800):e[k + 1]]
        out[e[k]:e[k + 1]] = filt(seg, "bandpass", [fc * 0.7, fc * 1.3])[-(e[k + 1] - e[k]):]
    return out * np.sin(np.pi * t / d) ** 2 * 1.3


def boom(g=1.0):
    t = tt(1.2); f = 40 + 60 * np.exp(-t * 9)
    return np.tanh((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) + filt(noise(1.2), "lowpass", 800) * np.exp(-t * 7) * 0.5) * 1.4) * g


def thud(g=1.0):
    t = tt(0.35); f = 70 + 80 * np.exp(-t * 40)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + filt(noise(0.35), "bandpass", [300, 2500]) * np.exp(-t * 45) * 0.5) * g


def blip(f0, f1, d=0.09): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR) * np.exp(-t * 28) * np.minimum(1, t * 800)


# ---- the bed: Am7 - Fmaj7 - C - G at 100 BPM, kick on 1 and 3, soft ticks, sub; quieter under the hook claim
CH = [(57, 60, 64, 67), (53, 57, 60, 64), (48, 52, 55, 60), (55, 59, 62, 65)]
RT = [33, 29, 36, 31]
bar = 4 * BEAT
start = HK["explode"]
nbars = int((DUR - start) / bar) + 1
for k in range(nbars):
    tb = start + k * bar; c = k % 4
    add(pad(CH[c], bar + 0.2), tb, 0.16)
    for b in range(4):
        t0 = tb + b * BEAT
        if t0 > CT["end"] - 0.6: break
        if b in (0, 2): add(kick(0.75), t0, 0.7)
        add(tick(6000, 0.025), t0 + BEAT / 2, 0.12, pan=0.35)
        if b in (1, 3): add(filt(noise(0.18), "bandpass", [1500, 5000]) * np.exp(-tt(0.18) * 30), t0, 0.16, pan=-0.1)
        add(sub(RT[c], BEAT * 0.9), t0, 0.22)
    for q in range(8): add(pluck(CH[c][q % 4] + 12, 0.22, 2200), tb + q * BEAT / 2, 0.05, pan=(-1) ** q * 0.4)
# ---- hook: a ticking clock under the claim, a rattle on "Sach mein?", the burst, the X-ray, the stamp
add(pad((45, 52, 57), HK["explode"]), 0.0, 0.14)
for k in range(int(HK["explode"] / 0.5)): add(tick(2400, 0.03), 0.25 + k * 0.5, 0.18, pan=0.25)
add(boom(0.45), 0.0)
rd = HK["explode"] - HK["shake"]
rt = tt(rd); add(filt(noise(rd), "bandpass", [200, 1800]) * (np.abs(np.sin(2 * np.pi * 9 * rt)) ** 4) * np.minimum(1, rt / 0.15), HK["shake"], 0.45)
add(whoosh(0.45, 400, 4000), HK["explode"] - 0.42, 0.45)
add(boom(1.0), HK["explode"]); add(filt(noise(0.6), "bandpass", [400, 3000]) * np.exp(-tt(0.6) * 6), HK["explode"], 0.7)
for k in range(9): add(clack(), HK["explode"] + 0.35 + k * 0.07 + (k % 3) * 0.03, 0.35, pan=(k % 3 - 1) * 0.6)      # panels landing
xd = 0.75; add(whoosh(xd, 300, 6000) * 0.6 + np.sin(2 * np.pi * np.cumsum(np.linspace(600, 2400, int(xd * SR))) / SR) * np.sin(np.pi * tt(xd) / xd) * 0.15, HK["xray"], 0.5)
for k in range(10): add(blip(1400 + k * 90, 2000 + k * 90, 0.06), HK["xray"] + 0.06 + k * 0.07, 0.12, pan=-0.6 + k * 0.13)
add(thud(1.0), HK["stamp"]); add(boom(0.5), HK["stamp"])
for k in range(10): add(whoosh(0.5, 700, 2600), HK["end"] + 0.05 + k * 0.07, 0.12, pan=0.5)
# ---- each unit: ratchet, the slide open, the stamp, callout ticks, the whoosh on to the next
NOTES = [69, 71, 72, 74, 76, 77, 79, 81, 83, 84]
for k, u in enumerate(UT):
    u0, u1 = u["unscrew"]
    for j in range(int((u1 - u0) / 0.045)): add(tick(4200, 0.02), u0 + j * 0.045, 0.16, pan=(j % 2) * 0.4 - 0.2)
    add(whoosh(0.4, 900, 2400), u["explode"][0], 0.25); add(clack(), u["explode"][1] - 0.04, 0.4)
    add(thud(0.8), u["stamp"]); add(pluck(NOTES[k], 0.6, 3500), u["stamp"] + 0.02, 0.18)
    add(tick(2600, 0.03), u["explode"][1] + 0.08, 0.2)
    if "key2" in u: add(blip(700, 1600, 0.12), u["key2"], 0.16)
    add(whoosh(0.5, 400, 3000), u["leave"][0], 0.3, pan=0.3)
# ---- verdict: the whip back, a tick per tag
add(whoosh(0.7, 300, 5000), VD["start"], 0.5)
SX = lambda i: 5.5 * i                                                  # same parade as main.js: tags pop as the camera reaches each unit
P0, P1, w1, b0 = SX(5) - 3.5, SX(9), VD["start"] + 0.7, CT["board_in"][0]
for i in range(5, 10):
    tp = w1 + (SX(i) - 6.95 - P0) / (P1 - P0) * (b0 - w1)
    add(blip(900 + (i - 5) * 120, 1500 + (i - 5) * 120, 0.08), tp, 0.16 if i < 8 else 0.12)
# ---- CTA: the board rises, presses on their words, a button ending
add(whoosh(0.6, 300, 3000), CT["board_in"][0], 0.4); add(thud(0.7), CT["board_in"][1])
for k, p in enumerate([CT["comment"]] + CT["presses"]):
    add(filt(noise(0.02), "bandpass", [1800, 5000]) * np.exp(-tt(0.02) * 120), p, 0.5); add(pluck([81, 84, 86, 88, 93][k], 0.5, 4000), p + 0.03, 0.22)
add(pad((57, 64, 69, 72), CT["end"] - CT["presses"][-1] + 0.2), CT["presses"][-1] - 0.1, 0.25)
add(thud(0.9), CT["end"] - 0.5); add(pluck(57, 0.6, 2000), CT["end"] - 0.5, 0.3)

mix = np.stack([L, R], 1)[: int(DUR * SR)]
fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = filt(mix.T, "highpass", 30).T
mix /= np.max(np.abs(mix)) + 1e-9
(ROOT / "audio").mkdir(exist_ok=True)
wavfile.write(ROOT / "audio/score_raw.wav", SR, (mix * 0.89 * 32767).astype(np.int16))
print("wrote audio/score_raw.wav", f"{DUR:.2f} s")
