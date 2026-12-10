"""The gamedev10 score: an ORIGINAL game-trailer bed (128 BPM, E minor, four-on-the-floor from the drop on "GameFactory")
plus sound on every picture event, read from web/public/timeline.json (fitted to Liam's words). The Jolt crate impacts
are the REAL simulation's impacts (audio/jolt_hits.json from scripts/capture/export_hits.mjs). Nothing sampled.
Writes audio/score_raw.wav; mix_vo.py ducks it under the voice, master_score.py masters it.
    python -X utf8 -P scripts/audio/score.py
"""
import json, pathlib
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
TL = json.loads((ROOT / "web/public/timeline.json").read_text()); B = TL["beats"]
HITS = json.loads((ROOT / "audio/jolt_hits.json").read_text())
SR, DUR = 44100, TL["duration"]
N = int(DUR * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
BPM = 128; BEAT = 60 / BPM; BAR = 4 * BEAT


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


# ---------------- the bed ----------------
CH = [(52, 55, 59, 64), (48, 52, 55, 60), (55, 59, 62, 67), (50, 54, 57, 62)]      # Em  C  G  D
RT = [40, 36, 43, 38]
G0 = B["gf"]                                       # the drop
STOP = B["flex"]                                   # the second drop after a 150 ms stop
END = B["presses"][-1] + 0.25
# hook: a pulsing sub + a riser into the drop
add(pad((40, 47, 52), G0, 900), 0.0, 0.16)
for k in range(int(G0 / (BEAT / 2))):
    add(bass(28, BEAT / 2 * 0.9, 300), k * BEAT / 2, 0.22 * min(1, 0.4 + k / 18))
add(riser(B["hook_end"] - B["pull"] + 0.25, 180, 3800), B["pull"], 0.35)
# groove from the drop to the CTA
nbars = int((END - G0) / BAR) + 1
for k in range(nbars):
    tb = G0 + k * BAR; c = k % 4
    add(pad(CH[c], BAR + 0.15), tb, 0.12)
    for b in range(4):
        t0 = tb + b * BEAT
        if t0 > END: break
        if STOP - 0.16 <= t0 < STOP: continue
        lite = t0 >= B["cta"]
        add(kick(0.8 if not lite else 0.55), t0, 0.62)
        if b in (1, 3): add(clap(), t0, 0.22 if not lite else 0.14, pan=0.05)
        add(hat(), t0 + BEAT / 2, 0.11, pan=0.3)
        add(hat(0.02, 9000), t0 + BEAT / 4, 0.05, pan=-0.3); add(hat(0.02, 9000), t0 + 3 * BEAT / 4, 0.05, pan=-0.3)
        for e in range(2):
            n = RT[c] + (12 if (b * 2 + e) % 4 == 3 else 0)
            add(bass(n, BEAT / 2 * 0.85), t0 + e * BEAT / 2, 0.2)
    for q in range(16):
        if tb + q * BEAT / 4 > END: break
        add(pluck(CH[c][(q * 3) % 4] + 24, 0.16, 2600), tb + q * BEAT / 4, 0.03, pan=(-1) ** q * 0.45)
# the stop before the flex drop: everything ducks for 150 ms (done in the mix below), then the hit
# ---------------- the hard cuts on the line starts (same times as main.js CUT) ----------------
CAP = json.loads((ROOT / "web/public/captions.json").read_text(encoding="utf-8"))
LS = {l["id"]: l["chunks"][0][0]["t0"] for l in CAP["lines"]}
for k, c in enumerate([LS["r05"] - 0.05, LS["r06"] - 0.05, LS["r07"] - 0.05, LS["r09"] - 0.05, LS["r10"] - 0.05, LS["cta"] - 0.08]):
    add(filt(thud(1.0), "lowpass", 220), c, 0.5); add(hat(0.03, 6000), c, 0.22, pan=(-1) ** k * 0.3)   # kept out of the speech band: the word starts 50 ms later
# ---------------- the hook montage ----------------
for k, c in enumerate([B["cut1"], B["cut2"], B["cut3"], B["cut4"]]):
    add(boom(0.75 if k else 0.95, 0.9), c); add(clap() * 1.2, c, 0.35); add(whoosh(0.22, 2500, 600), c - 0.2, 0.16, pan=(-1) ** k * 0.4)
    add(filt(noise(0.06), "bandpass", [800, 5000]) * np.exp(-tt(0.06) * 60), c, 0.4)              # the cut snap
add(whoosh(0.9, 3200, 300), B["pull"] + 0.02, 0.45); add(boom(0.5, 0.8), B["pull"])                                               # the pull back from the screen
# the drop
add(boom(1.0), G0 - 0.02); add(crash(), G0, 0.5); add(whoosh(0.4, 400, 4000), G0 - 0.38, 0.4)
# ---------------- engines + bridges ----------------
for k, w in enumerate([B["unity"], B["unreal"], B["godot"], B["threejs"]]):
    if k: add(whoosh(0.28, 600, 4200), w - 0.16, 0.42, pan=(-1) ** k * 0.5)                          # the whip to the next screen
    add(power_on(), w, 0.5, pan=(-1) ** k * 0.3); add(blip(660 * 2 ** (k / 6), 1320 * 2 ** (k / 6), 0.12), w + 0.03, 0.18)
for k, w in enumerate([B["br_unity"], B["br_godot"], B["br_unreal"]]):
    add(zap(), w - 0.03, 0.32, pan=(-0.5, -0.3, 0.5)[k]); add(riser(0.4, 600, 5000), w - 0.05, 0.18)
add(blip(900, 2400, 0.15), B["codex"], 0.2)
for k in range(10): add(tick(5200, 0.02), B["live"] + k * 0.05, 0.13, pan=(k % 2) * 0.6 - 0.3)
# ---------------- Scenario ----------------
for k in range(12): add(blip(1800 + k * 130, 2600 + k * 160, 0.1), B["sc"] + k * 0.03, 0.05, pan=-0.6 + k * 0.1)   # shimmer
add(whoosh(0.5, 300, 2000), B["textures"] - 0.1, 0.45)                                                 # the paint swipe
add(whoosh(1.0, 200, 6000), B["skyboxes"] - 0.15, 0.4); add(pad((64, 67, 71, 76), 1.4, 3000), B["skyboxes"], 0.1)
for k in range(4): add(thud(0.9), B["models"] + 0.18 + k * 0.12, 0.55, pan=(-0.5, 0.5, -0.3, 0.3)[k]); add(knock(240, 0.5), B["models"] + 0.26 + k * 0.12, 0.3)
# ---------------- Terrain3D ----------------
rd = 1.1; t = tt(rd); add(filt(noise(rd), "lowpass", 160) * np.sin(np.pi * t / rd) * 1.4 + boom(0.35, rd)[: len(t)], B["hills"] - 0.05, 0.6)   # the hills rise
add(filt(noise(0.7), "bandpass", [2500, 9000]) * np.sin(np.pi * tt(0.7) / 0.7) ** 2, B["grass"], 0.3, pan=0.2)    # grass rustle
add(blip(700, 1050, 0.12), B["km"], 0.18)
# ---------------- Jolt: the real impacts ----------------
last = {"box": -1, "barrel": -1, "sphere": -1}
for h in HITS:
    if h["t"] - last[h["type"]] < 0.014: continue
    last[h["type"]] = h["t"]; g = min(1.0, h["mag"] / 9) * 0.32; pan = max(-0.8, min(0.8, h["x"] / 7))
    if h["type"] == "box": add(knock(150 + rng.uniform(-30, 40), 1), h["t"], g, pan)
    elif h["type"] == "barrel": add(clank(1), h["t"], g * 0.8, pan)
    else: add(blip(500, 300, 0.08), h["t"], g * 0.6, pan)
add(riser(0.9, 300, 3000), B["jolt"] - 0.85, 0.3); add(boom(0.6), B["jolt"])
for k, w in enumerate([B["horizon"], B["death"]]): add(whoosh(0.35, 800, 3000), w - 0.12, 0.3, pan=(-0.4, 0.4)[k]); add(pluck(76 + k * 3, 0.5), w, 0.12)
# ---------------- ozz ----------------
for k, w in enumerate([B["skeleton"], B["blending"], B["ik"]]): add(whoosh(0.25, 1500, 4000), w - 0.15, 0.25, pan=(k - 1) * 0.5); add(blip(880 * 2 ** (k / 4), 1760 * 2 ** (k / 4), 0.1), w, 0.18)
# ---------------- Recast ----------------
add(whoosh(1.0, 250, 2500), B["nav"] + 0.1, 0.3)
for k in range(26): add(blip(1200 + k * 40, 2400 + k * 60, 0.05), B["path"] + k * 0.025, 0.07, pan=-0.7 + k * 0.055)   # paths drawn
c0 = B["path"] + 0.45
for k in range(int((B["mo"] + 1.0 - c0) / 0.07)): add(tick(1800 + (k * 37) % 600, 0.025), c0 + k * 0.07 + (k % 3) * 0.012, 0.09, pan=((k * 7) % 11 - 5) / 7)   # footsteps
# ---------------- meshoptimizer ----------------
add(whoosh(1.0, 3000, 300), B["mo"] - 0.3, 0.35)
for k in range(4): add(riser(0.55, 400, 6000) * 0.8, B["gltfpack"] + k * 0.15, 0.2, pan=(-0.5, 0.5, -0.3, 0.3)[k])   # scans
for k in range(14): add(tick(4200, 0.015), B["pct"] - 0.2 + k * 0.05, 0.14)                                         # the counter
add(blip(1600, 300, 0.3), B["smaller"], 0.25); add(thud(0.8), B["smaller"] + 0.05, 0.4)
# ---------------- the flex drop + the recap + the CTA ----------------
add(boom(1.0, 1.6), STOP); add(crash(2.0), STOP, 0.6)
for k in range(10): add(pluck([64, 67, 71, 74, 76, 79, 83, 86, 88, 91][k], 0.3, 4000), STOP + k * 0.07, 0.11, pan=(-1) ** k * 0.4)
add(whoosh(1.2, 200, 3000), B["studio"] - 0.2, 0.35)
add(whoosh(0.6, 300, 3000), B["cta"] - 0.1, 0.4); add(thud(0.7), B["cta"] + 0.45)
for k, p in enumerate([B["comment"]] + B["presses"]):
    add(filt(noise(0.02), "bandpass", [1800, 5000]) * np.exp(-tt(0.02) * 120), p, 0.5); add(pluck([76, 79, 83, 86, 88][k], 0.5, 4000), p + 0.03, 0.2)
add(pad((52, 59, 64, 67), DUR - B["presses"][-1] + 0.1, 2500), B["presses"][-1] - 0.1, 0.22)
add(boom(0.5, 0.9), DUR - 0.55); add(pluck(52, 0.6, 2000), DUR - 0.55, 0.25)

mix = np.stack([L, R], 1)[: int(DUR * SR)]
# the 150 ms stop before the flex drop: the whole bed dips ~18 dB so the hit is the loudest moment
i0, i1 = int((STOP - 0.16) * SR), int((STOP - 0.01) * SR); mix[i0:i1] *= 10 ** (-18 / 20)
fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = filt(mix.T, "highpass", 30).T
mix /= np.max(np.abs(mix)) + 1e-9
(ROOT / "audio").mkdir(exist_ok=True)
wavfile.write(ROOT / "audio/score_raw.wav", SR, (mix * 0.89 * 32767).astype(np.int16))
print("wrote audio/score_raw.wav", f"{DUR:.2f} s;", len(HITS), "Jolt impacts")
