"""The insulin score: an ORIGINAL bed (96 BPM; D major for the healthy body, D minor and thinner for type 1, tense
16ths for type 2, a ticking clock for the tests, a low drone for the damage, a resolve for the CTA), plus sound on
the machine model's OWN events (audio/events.json from scripts/capture/export_events.mjs: marble landings, press
stamps, key docks and turns, gates, stores, the reservoir, the pen) and on the director's scripted props (web/beats.json).
Nothing sampled.  python -X utf8 -P scripts/audio/score.py   ->  audio/score_raw.wav
"""
import json, pathlib
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
B = json.loads((ROOT / "web/beats.json").read_text())["beats"]; DUR = B["end"]
EVJ = json.loads((ROOT / "audio/events.json").read_text()); EV, CUTS = EVJ["events"], EVJ["cuts"]
SR = 44100; N = int(DUR * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(3)
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT


def add(sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N or t < -2: return
    sig = sig[: N - i] * gain
    if i < 0: sig, i = sig[-i:], 0
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * l * 1.414; R[i:i + len(sig)] += sig * r * 1.414


tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda n: 440.0 * 2 ** ((n - 69) / 12)
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, btype=kind, fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def saw(f, t, det=0.0): ph = f * (1 + det) * t; return 2 * (ph - np.floor(ph + 0.5))
def env(d, a=0.005, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.exp(-t / r)


def marimba(n, d=0.5):   # a warm mallet: sine + a little 4th harmonic, fast decay
    t = tt(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 18)) * np.exp(-t * 5.5) * np.minimum(1, t / 0.003)


def pad(notes, d, cut=1500):
    t = tt(d); s = sum(saw(hz(n), t, dt) for n in notes for dt in (-0.004, 0.0, 0.005)) / (3 * len(notes))
    return filt(s, "lowpass", cut) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5)


def bass(n, d): t = tt(d); return np.sin(2 * np.pi * hz(n) * t) * np.minimum(1, t / 0.01) * np.exp(-t * 2.2) * np.minimum(1, (d - t) / 0.03)
def kick(g=1.0): t = tt(0.35); f = 50 + 70 * np.exp(-t * 30); return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 1.4) * g
def shaker(d=0.06): t = tt(d); return filt(noise(d), "highpass", 6000) * np.exp(-t * 60)
def tick(f=3000, d=0.025): t = tt(d); return filt(noise(d), "bandpass", [f * 0.7, f * 1.3]) * np.exp(-t * 170)
def click(f=1800): t = tt(0.05); return (filt(noise(0.05), "bandpass", [f * 0.6, f * 1.6]) * np.exp(-t * 110) + np.sin(2 * np.pi * f * 1.3 * t) * np.exp(-t * 90) * 0.4)


def glass(f=2600, d=0.25):   # a marble on a rail / in a glass tube
    t = tt(d); return (np.sin(2 * np.pi * f * t) * 0.6 + np.sin(2 * np.pi * f * 2.76 * t) * 0.3) * np.exp(-t * 24) * np.minimum(1, t / 0.001)


def thunk(g=1.0):   # the press stamping
    t = tt(0.3); f = 90 + 120 * np.exp(-t * 45)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16) + filt(noise(0.3), "bandpass", [400, 3000]) * np.exp(-t * 50) * 0.6) * g


def ping(f=3400): t = tt(0.4); return np.sin(2 * np.pi * f * t) * np.exp(-t * 11) * 0.5 + np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 16) * 0.2
def whoosh(d=0.4, f0=500, f1=3500):
    t = tt(d); x = noise(d); out = np.zeros_like(x); n = 14; e = np.linspace(0, len(x), n + 1).astype(int)
    for k in range(n):
        fc = f0 * (f1 / f0) ** (k / (n - 1)); seg = x[max(0, e[k] - 800):e[k + 1]]
        out[e[k]:e[k + 1]] = filt(seg, "bandpass", [fc * 0.7, min(fc * 1.3, SR / 2 - 100)])[-(e[k + 1] - e[k]):]
    return out * np.sin(np.pi * t / d) ** 2


def slide(d=0.25): t = tt(d); return filt(noise(d), "bandpass", [900, 2600]) * np.sin(np.pi * t / d) ** 1.5 * 0.7
def blip(f0, f1, d=0.1): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR) * np.exp(-t * 20) * np.minimum(1, t * 600)
def thud(g=1.0): t = tt(0.5); f = 55 + 40 * np.exp(-t * 20); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * g
def crunch(d=0.35): t = tt(d); x = filt(noise(d), "bandpass", [300, 4000]); return x * (np.abs(np.sin(2 * np.pi * 37 * t)) > 0.5) * np.exp(-t * 9)
def hiss(d=1.0): t = tt(d); return filt(noise(d), "highpass", 3500) * np.sin(np.pi * t / d) ** 2 * 0.5
def buzz(d=0.12, f=220): t = tt(d); return np.sign(np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 31 * t))) * np.exp(-t * 18) * 0.3


# ---------------- the bed, by section ----------------
SEC = [(0, B["meal"], "hook"), (B["meal"], B["t1"], "healthy"), (B["t1"], B["t2"], "t1"), (B["t2"], B["tests"], "t2"),
       (B["tests"], B["harm"], "tests"), (B["harm"], B["cta"], "harm"), (B["cta"], DUR, "cta")]
MAJ = [(62, 66, 69, 74), (59, 62, 66, 71), (55, 59, 62, 67), (57, 61, 64, 69)]     # D  Bm  G  A
MIN = [(62, 65, 69, 74), (58, 62, 65, 70), (55, 58, 62, 67), (57, 60, 64, 69)]     # Dm Bb Gm Am-ish
ROOTS = [38, 35, 31, 33]
for (s0, s1, kind) in SEC:
    nb = int(np.ceil((s1 - s0) / BAR))
    for k in range(nb):
        tb = s0 + k * BAR; c = k % 4
        if tb >= s1: break
        chords = MIN if kind in ("t1", "harm") else MAJ
        add(pad(chords[c], min(BAR + 0.3, s1 - tb + 0.3), 1100 if kind in ("t1", "harm") else 1600), tb, 0.10 if kind != "harm" else 0.13)
        add(bass(ROOTS[c] - (0 if kind != "harm" else 12), BAR * 0.95), tb, 0.16)
        for b in range(4):
            t0 = tb + b * BEAT
            if t0 >= s1: break
            if kind in ("healthy", "cta", "hook") and b in (0, 2): add(kick(0.6), t0, 0.35)
            if kind == "t2": add(kick(0.7), t0, 0.32); [add(shaker(), t0 + q * BEAT / 4, 0.1, pan=0.3) for q in range(4)]
            if kind in ("healthy", "cta", "hook"): add(shaker(), t0 + BEAT / 2, 0.08, pan=0.3)
            if kind == "tests": add(tick(2600, 0.02), t0, 0.18, pan=-0.2); add(tick(2100, 0.02), t0 + BEAT / 2, 0.12, pan=0.2)   # the clock
        if kind in ("healthy", "hook", "cta"):     # a mallet line climbing the chord
            for q in range(8): add(marimba(chords[c][q % 4] + 12, 0.45), tb + q * BEAT / 2, 0.05, pan=(-1) ** q * 0.35)
        if kind == "t1":
            for q in range(4): add(marimba(chords[c][q % 4], 0.6), tb + q * BEAT, 0.04, pan=(-1) ** q * 0.3)
# ---------------- the machine's own events ----------------
last = {}
for t, kind, x in EV:
    pan = max(-0.8, min(0.8, x / 150))
    gap = {"land": 0.05, "tube": 0.06}.get(kind, 0.02)
    if t - last.get(kind, -9) < gap: continue
    last[kind] = t
    if kind == "land": add(glass(2400 + (abs(hash((round(t, 2)))) % 600), 0.2), t, 0.045, pan)
    elif kind == "tube": add(glass(3100, 0.3), t, 0.05, pan)
    elif kind == "stamp": add(thunk(0.8), t + 0.08, 0.2, pan); add(ping(3400), t + 0.1, 0.05, pan)
    elif kind == "dock": add(slide(0.16), t, 0.12, pan)
    elif kind == "turn": add(click(1600), t, 0.25, pan); add(click(2400), t + 0.12, 0.18, pan)
    elif kind == "gate": add(slide(0.28), t, 0.16, pan); add(blip(700, 1100, 0.14), t + 0.05, 0.08, pan)
    elif kind == "store": add(glass(1900, 0.22), t, 0.06, pan)
    elif kind == "meal": add(filt(noise(1.1), "bandpass", [1200, 5000]) * (np.abs(np.sin(np.pi * 23 * tt(1.1))) ** 6) * np.sin(np.pi * tt(1.1) / 1.1), t, 0.22, pan)
    elif kind == "pen": add(click(2800), t, 0.3, pan); add(blip(900, 600, 0.12), t + 0.04, 0.1, pan)
# ---------------- the director's props ----------------
for c in CUTS: add(whoosh(0.32, 2600, 500), c - 0.16, 0.12); add(thud(0.5), c, 0.2)
add(blip(1200, 2400, 0.25), B["num"], 0.12)                                 # the 101 lights
for i in range(4): add(buzz(0.12, 200 + i * 30), B["immune"] - 0.3 + i * 0.12, 0.6, pan=-0.3 + i * 0.2)   # immune cells
add(crunch(0.45), B["destroy"], 0.5, 0.4); add(thud(1.0), B["destroy"], 0.35)
for i in range(10): add(hiss(0.9), B["work"] - 0.2 + i * 0.24, 0.08, pan=0.5)   # the overworked press
add(filt(noise(0.6), "lowpass", 900) * np.sin(np.pi * tt(0.6) / 0.6), B["jam"], 0.25)   # rust grinding
for i in range(8): add(tick(3200, 0.02), B["first"] + i * (B["eight"] + 0.5 - B["first"]) / 8, 0.25)   # clock hands spin to 8 h
for v, tq in ((126, B["f_126"]), (200, B["g_200"])): add(blip(500, 300, 0.25), tq, 0.2); add(thud(0.8), tq + 0.05, 0.25)   # into the red zone
add(filt(noise(0.9), "bandpass", [500, 2500]) * np.sin(np.pi * tt(0.9) / 0.9) ** 2, B["g75"], 0.25)   # the drink drains
add(filt(noise(2.6), "highpass", 4500) * 0.4 * np.sin(np.pi * tt(2.6) / 2.6), B["two_h"], 0.18)   # sand
for i in range(9): add(blip(1500 + i * 60, 1700 + i * 60, 0.06), B["rbc"] - 0.1 + i * (B["stick"] + 0.6 - B["rbc"]) / 9, 0.1, pan=-0.4 + i * 0.1)   # glucose sticks
add(blip(500, 300, 0.25), B["a_65"] + 0.3, 0.2)
for i, w in enumerate(("eyes", "kidney", "nerves", "heart")): add(thud(0.7), B[w], 0.28); add(crunch(0.22), B[w] + 0.05, 0.12, pan=-0.4 + i * 0.27)
for e in ("tests", "confirm", "damage", "months"): add(filt(noise(0.35), "bandpass", [2000, 6000]) * np.sin(np.pi * tt(0.35) / 0.35) * 0.5, B[e] + 0.15, 0.12)   # the highlighter
add(blip(800, 1600, 0.2), B["comment"], 0.25); add(marimba(74, 0.8), B["sugar"], 0.2); add(marimba(78, 0.8), B["sugar"] + 0.12, 0.18); add(marimba(81, 1.2), B["sugar"] + 0.24, 0.2)

mix = np.stack([L, R], 1)[: int(DUR * SR)]
fade = int(0.05 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = filt(mix.T, "highpass", 30).T
mix /= np.max(np.abs(mix)) + 1e-9
wavfile.write(ROOT / "audio/score_raw.wav", SR, (mix * 0.89 * 32767).astype(np.int16))
print("wrote audio/score_raw.wav", f"{DUR:.2f} s;", len(EV), "model events,", len(CUTS), "cuts")
