"""MERA AI, EK CHALK: the original score and every sound effect, synthesised here (no samples, licence-clean).

Reads web/public/timeline.json (Liam's word beats) and audio/events.json (the picture's own events, dumped from
window.EVENTS by `node scripts/capture/frames.mjs --events audio/events.json`), so sound and picture share one timeline.

  hook    0-5 s     golden-hour rooftop: city hum, birds, vinyl dust, a Rhodes chord; a riser into the "15" hit
  groove  5-52.8 s  112 BPM lo-fi: Rhodes I-vi-IV-V in F, plucked bass, dusty kick/snare/hats with swing; one marimba
                    note per repo on its first beat, climbing F4 -> F6 as the list grows
  dhamaka a snare build under bang-motion, a 140 ms stop (mix_vo.py), then the boom on the word itself
  night   from 44 s the string lights: a celesta glints in, crickets replace the birds
  wrap    drums out, a rising chime on each of draw / build / animate / cut / post, a swell into "kiya"
  end     a dry classroom room: chalk taps per row, a bell on CHALK, an F add9 that blooms after "Tech pe Trek"

    python -P scripts/audio/score.py      -> audio/score_raw.wav (48 kHz stereo, un-mastered)
"""
import json, pathlib
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = pathlib.Path(__file__).resolve().parents[2]
SR = 48000
TL = json.loads((ROOT / "web/public/timeline.json").read_text(encoding="utf-8"))
B = TL["beats"]; DUR = TL["duration"]; N = int(round(DUR * SR))
EV = json.loads((ROOT / "audio/events.json").read_text(encoding="utf-8"))
RNG = np.random.default_rng(20261208)
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)
def noise(n): return RNG.standard_normal(n)
def env(n, a, tau):
    t = T(n); e = np.exp(-t / tau); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def fade(x, a=0.004, r=0.02):
    x = x.copy(); na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x

L = np.zeros(N); R = np.zeros(N)          # dry bus
RL = np.zeros(N); RR = np.zeros(N)        # reverb send
def put(x, t, g=1.0, pan=0.0, rev=0.0):
    i = int(round(t * SR))
    if i >= N or len(x) == 0: return
    if i < 0: x, i = x[-i:], 0
    x = x[: N - i] * g; gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(x)] += x * gl * 1.414 * (1 - rev * 0.3); R[i:i + len(x)] += x * gr * 1.414 * (1 - rev * 0.3)
    if rev: RL[i:i + len(x)] += x * gl * rev; RR[i:i + len(x)] += x * gr * rev

# time of day, same keys as world.js (0 golden hour .. 1 night)
def tod(t): return float(np.interp(t, [0, 30, 46, 52.6, 55.4, 99], [0, 0.33, 0.6, 0.8, 1, 1]))
NIGHT = lambda t: float(np.clip((tod(t) - 0.5) / 0.5, 0, 1))
CUT = B["wrap_end"] + 0.08

# ---------------------------------------------------------------- instruments
def rhodes(f, d, vel=1.0):
    n = int(d * SR); t = T(n); idx = 1.6 * vel * np.exp(-t / 0.35)
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) + 0.22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.25)
    y += 0.05 * np.sin(2 * np.pi * 7.02 * f * t) * np.exp(-t / 0.05)            # the tine
    return fade(y * env(n, 0.004, 1.5) * (1 + 0.06 * np.sin(2 * np.pi * 4.8 * t)), 0.004, 0.15)
def marimba(f, d=1.2):
    n = int(d * SR); t = T(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.55) + 0.35 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / 0.09) + 0.12 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t / 0.03)
    return fade(y * env(n, 0.002, 2.0), 0.002, 0.05)
def celesta(f, d=1.6):
    n = int(d * SR); t = T(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.7) + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.06)
    return fade(y * env(n, 0.001, 3), 0.001, 0.1)
def bass(f, d):
    n = int(d * SR); t = T(n); y = np.sin(2 * np.pi * f * t) + 0.3 * np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.06)
    return fade(lp(y, 520) * env(n, 0.006, 0.45), 0.006, 0.06)
def pad(freqs, d):
    n = int(d * SR); t = T(n); y = np.zeros(n)
    for f in freqs:
        for dt in (-0.004, 0.0, 0.005):
            y += np.sin(2 * np.pi * f * (1 + dt) * t + RNG.random() * 6) + 0.3 * np.sin(2 * np.pi * 2 * f * (1 + dt) * t)
    y = lp(y, 1400); a = min(n, int(0.6 * SR)); e = np.ones(n); e[:a] = np.linspace(0, 1, a) ** 2; e[-a:] *= np.linspace(1, 0, a)
    return y * e / (len(freqs) * 3)
def kick():
    n = int(0.45 * SR); t = T(n); f = 46 + 70 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.16) + 0.25 * bp(noise(n), 1500, 5000) * np.exp(-t / 0.004)
def snare(g=1.0):
    n = int(0.3 * SR); t = T(n)
    return g * (0.8 * bp(noise(n), 1200, 7000) * np.exp(-t / 0.09) + 0.4 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.04))
def hat(open_=False):
    n = int((0.22 if open_ else 0.06) * SR); t = T(n); return hp(noise(n), 7500) * np.exp(-t / (0.08 if open_ else 0.018))

# ---------------------------------------------------------------- sound effects (each from a picture event)
def chalk_scratch(d, gain=1.0):
    """Chalk on cement: band-passed grit with a granular flutter; louder at the start of a stroke."""
    n = max(int(d * SR), int(0.06 * SR)); t = T(n)
    grit = bp(noise(n), 1800, 7500) + 0.5 * bp(noise(n), 500, 1400)
    flutter = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (38 + 14 * RNG.random()) * t + RNG.random() * 6)) ** 3
    shape = np.minimum(1, t / 0.012) * (0.75 + 0.25 * np.exp(-t / 0.08))
    return fade(grit * flutter * shape * gain, 0.006, 0.035)
def tap(): n = int(0.05 * SR); t = T(n); return bp(noise(n), 1200, 6000) * np.exp(-t / 0.006) + 0.4 * np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.01)
def pop(): n = int(0.12 * SR); t = T(n); f = 380 + 600 * np.exp(-t * 60); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
def puff(): n = int(0.7 * SR); t = T(n); return lp(noise(n), 1800) * (t / 0.02).clip(0, 1) * np.exp(-t / 0.18) * 0.8
def boom(big=1.0):
    n = int(1.8 * SR); t = T(n); f = 34 + 60 * np.exp(-t * 9); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.5 * big))
    return y + 0.5 * lp(noise(n), 900) * np.exp(-t / 0.12) + 0.3 * bp(noise(n), 3000, 9000) * np.exp(-t / 0.03)
def crash(): n = int(2.2 * SR); t = T(n); return hp(noise(n), 4000) * np.exp(-t / 0.6) * 0.5 + bp(noise(n), 600, 3000) * np.exp(-t / 0.2) * 0.3
def paper():
    n = int(0.32 * SR); t = T(n); y = bp(noise(n), 900, 6500) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 26 * t))) * np.exp(-t / 0.07)
    return y + 0.6 * lp(noise(n), 300) * np.exp(-((t - 0.16) / 0.012) ** 2)
def snap(): n = int(0.2 * SR); t = T(n); return 0.7 * bp(noise(n), 2500, 9000) * np.exp(-t / 0.004) + 0.5 * np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.05)
def tick(): n = int(0.06 * SR); t = T(n); return np.sin(2 * np.pi * 2100 * t) * np.exp(-t / 0.008) + 0.3 * bp(noise(n), 3000, 9000) * np.exp(-t / 0.003)
def ding(f=1568): n = int(1.6 * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.2)) * np.exp(-t / 0.55)
def diya():
    n = int(0.9 * SR); t = T(n); strike = bp(noise(n), 2000, 8000) * np.exp(-t / 0.05)
    flame = lp(noise(n), 700) * np.clip((t - 0.08) / 0.1, 0, 1) * np.exp(-np.clip(t - 0.08, 0, None) / 0.35); return strike * 0.7 + flame
def roll(d=1.2):
    n = int(d * SR); t = T(n); y = lp(noise(n), 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)); return fade(y, 0.1, 0.25)
def lid(): n = int(0.25 * SR); t = T(n); f = 520 * np.exp(-t * 3); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05) + 0.4 * bp(noise(n), 800, 3000) * np.exp(-t / 0.02)
def coin():
    y = np.zeros(int(0.9 * SR))
    for k, (dt, f) in enumerate([(0, 3200), (0.11, 2900), (0.19, 3100), (0.24, 2700)]):
        n = int(0.4 * SR); t = T(n); c = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 1.53 * f * t)) * np.exp(-t / 0.07) * (0.8 ** k)
        i = int(dt * SR); y[i:i + n] += c[: len(y) - i]
    return y
def rise():
    n = int(0.55 * SR); t = T(n); sw = bp(noise(n), 400, 2500) * np.clip(t / 0.3, 0, 1) * np.exp(-np.clip(t - 0.3, 0, None) / 0.05)
    th = np.zeros(n); i = int(0.3 * SR); m = n - i; tt = T(m); th[i:] = np.sin(2 * np.pi * (70 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt / 0.09)
    return sw * 0.5 + th
def whoosh(d=0.45):
    n = int(d * SR); t = T(n); ph = np.linspace(0, 1, n); y = bp(noise(n), 300, 4000) * np.sin(np.pi * ph) ** 2; return y
def whistle():
    """The pressure-cooker whistle: a breathy pitched shriek that rises, holds and dies."""
    n = int(1.15 * SR); t = T(n); f = 2350 + 250 * np.clip(t / 0.25, 0, 1) + 20 * np.sin(2 * np.pi * 9 * t)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * bp(noise(n), 5, 40) * 3).clip(0, 1.4)
    air = bp(noise(n), 1800, 4200); e = np.clip(t / 0.08, 0, 1) * np.clip((1.15 - t) / 0.25, 0, 1)
    return (0.55 * tone + 0.5 * air) * e
def flip(): n = int(0.25 * SR); t = T(n); return bp(noise(n), 700, 5000) * np.sin(np.pi * np.clip(t / 0.2, 0, 1)) ** 2
def thump(): n = int(0.35 * SR); t = T(n); f = 60 + 90 * np.exp(-t * 35); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09) + 0.35 * bp(noise(n), 800, 4000) * np.exp(-t / 0.01)
def flick(): n = int(0.1 * SR); t = T(n); return bp(noise(n), 1000, 5000) * np.exp(-t / 0.008) + 0.5 * np.sin(2 * np.pi * 600 * t) * np.exp(-t / 0.015)
def clack(v=1.0):
    n = int(0.12 * SR); t = T(n); f = 1800 + 700 * RNG.random()
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) + 0.5 * bp(noise(n), 2000, 8000) * np.exp(-t / 0.003)) * v
def pocket(): n = int(0.3 * SR); t = T(n); return lp(noise(n), 500) * np.exp(-t / 0.05) + 0.6 * np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.06)
def snip(): n = int(0.18 * SR); t = T(n); y = bp(noise(n), 3000, 9000) * (np.exp(-t / 0.01) + 0.6 * np.exp(-np.abs(t - 0.07) / 0.008)); return y
def shutter(): n = int(0.3 * SR); t = T(n); return 0.7 * bp(noise(n), 1500, 7000) * (np.exp(-t / 0.01) + 0.8 * np.exp(-np.abs(t - 0.09) / 0.012)) + 0.3 * np.sin(2 * np.pi * 220 * t) * np.exp(-t / 0.05)
def glide(d=0.5):
    n = max(int(d * SR), int(0.2 * SR)); t = T(n); ph = np.linspace(0, 1, n); return lp(noise(n), 900) * np.sin(np.pi * ph) ** 1.5 * 0.6
def cut_knock():
    n = int(0.5 * SR); t = T(n); return np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.06) + 0.5 * bp(noise(n), 300, 2500) * np.exp(-t / 0.02)

PLUCK = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84, 86, 88, 89]   # F4 .. F6, one per repo, climbing
WRAP_NOTES = [77, 79, 81, 84, 86]                                         # draw build animate cut post

def place_events():
    last_clack = -1
    for e in EV:
        t, k, g = e["t"], e["sfx"], e.get("gain", 0.6); d = e.get("dur", 0.3); pan = float(np.clip((RNG.random() - 0.5) * 0.5, -0.4, 0.4))
        if k == "scratch":   put(chalk_scratch(d, 1.0), t, 0.11 * g / 0.5, pan, 0.05)
        elif k == "scratch2": put(chalk_scratch(max(d, 0.3), 1.0), t, 0.13, pan, 0.05)
        elif k == "tap":     put(tap(), t, 0.16 * g / 0.25, pan, 0.1)
        elif k == "pop":     put(pop(), t, 0.25 * g, pan, 0.15)
        elif k == "puff":    put(puff(), t, 0.18 * g, pan, 0.2)
        elif k == "hit":     put(boom(0.8), t, 0.5, 0, 0.3); put(ding(1397), t, 0.12, 0.2, 0.5)
        elif k == "paper":   put(paper(), t, 0.22 * g, -0.3, 0.1)
        elif k == "snap":    put(snap(), t, 0.3 * g, pan, 0.2)
        elif k == "tick":    put(tick(), t, 0.18 * g, pan, 0.1)
        elif k == "diya":    put(diya(), t, 0.3, 0.1, 0.2)
        elif k == "roll":    put(roll(e.get("dur", 1.2)), t, 0.35, 0, 0.1)
        elif k == "ding":    put(ding(1760), t, 0.18 * g, 0.15, 0.5)
        elif k == "lid":     put(lid(), t, 0.3 * g, 0, 0.15)
        elif k == "coin":    put(coin(), t, 0.25, 0.1, 0.25)
        elif k == "rise":    put(rise(), t - 0.3, 0.32 * g, 0, 0.2)
        elif k == "whoosh":  put(whoosh(0.5), t - 0.2, 0.22 * g, pan, 0.2)
        elif k == "whistle": put(whistle(), t, 0.32, 0.25, 0.35)
        elif k == "flip":    put(flip(), t, 0.25 * g, pan, 0.15)
        elif k == "thump":   put(thump(), t, 0.42 * g, float(np.clip(-0.5 + 0.14 * ((t * 22.7) % 8), -0.5, 0.5)), 0.2)
        elif k == "flick":   put(flick(), t, 0.4, 0, 0.1)
        elif k == "clack":
            if t - last_clack < 1 / 30: continue
            last_clack = t; put(clack(), t, 0.22 * g, pan, 0.12)
        elif k == "pocket":  put(pocket(), t, 0.35, pan, 0.1)
        elif k == "snip":    put(snip(), t, 0.4, 0, 0.15)
        elif k == "shutter": put(shutter(), t, 0.35, 0, 0.2)
        elif k == "glide":   put(glide(d + 0.15), t - 0.05, 0.09, 0, 0.1)
        elif k == "chime":   pass                     # the wrap chimes are musical, placed below
        elif k == "cut":     put(cut_knock(), t, 0.4, 0, 0.0)

def ambience():
    # city hum + distant traffic, the whole rooftop scene
    n = int(CUT * SR); t = T(n); hum = lp(np.cumsum(noise(n)) * 0.002, 260); hum /= np.max(np.abs(hum)) + 1e-9
    traffic = lp(bp(noise(n), 200, 1200), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t) ** 2)
    put(hum * 0.05 + traffic * 0.02, 0, 1.0, 0, 0.0)
    # birds at golden hour, thinning out by sunset
    tb = 0.6
    while tb < 34:
        if RNG.random() < 1 - tod(tb) * 2.2:
            for j in range(int(2 + RNG.integers(0, 4))):
                n2 = int(0.07 * SR); tt = T(n2); f0 = 3000 + 1800 * RNG.random()
                ch = np.sin(2 * np.pi * np.cumsum(f0 + 1600 * tt / 0.07) / SR) * np.sin(np.pi * tt / 0.07) ** 2
                put(ch, tb + j * 0.09, 0.03, float(RNG.random() * 1.6 - 0.8), 0.4)
        tb += 1.3 + 1.7 * RNG.random()
    # crickets as night falls
    tc = 44.0
    while tc < CUT - 0.2:
        n2 = int(0.36 * SR); tt = T(n2); f = 4500 + 300 * RNG.random()
        ch = np.sin(2 * np.pi * f * tt) * (np.sin(2 * np.pi * 32 * tt) > 0.2) * np.sin(np.pi * tt / 0.36) ** 2
        put(ch, tc, 0.012 * NIGHT(tc) + 0.004, float(RNG.random() * 1.2 - 0.6), 0.3); tc += 0.45 + 0.5 * RNG.random()
    # steam hiss from the chai while it is still hot
    n3 = int(3.2 * SR); put(fade(hp(noise(n3), 5000) * 0.6, 0.4, 1.2), 0, 0.012, -0.4, 0.1)
    # vinyl dust over everything before the cut
    n4 = int(CUT * SR); dust = np.zeros(n4); idx = RNG.integers(0, n4, int(CUT * 7)); dust[idx] = RNG.choice([-1, 1], len(idx)) * RNG.random(len(idx))
    put(hp(dust, 2000) * 0.25 + hp(noise(n4), 6000) * 0.004, 0, 1.0, 0, 0.0)

CH = [[53, 57, 60, 64], [50, 53, 57, 60], [46, 50, 53, 57], [48, 52, 55, 58]]   # Fmaj7, Dm7, Bbmaj7, C7
RT = [41, 38, 34, 36]

def music():
    g0, g1 = B["hook_end"] + 0.12, B["wrap"]           # the groove runs from repo 1 to the wrap
    # hook: one Rhodes Fmaj9 under "Mera AI ab mere bina kaam karta hai", a second on "aur wajah"
    for f in [53, 57, 60, 64, 67]: put(rhodes(midi(f), 3.0, 0.6), 0.25, 0.05, -0.2 + 0.1 * (f % 5), 0.35)
    for f in [50, 53, 57, 60]: put(rhodes(midi(f), 2.4, 0.6), B["wajah"] - 0.25, 0.05, 0.1, 0.35)
    put(pad([midi(41), midi(48), midi(57)], 5.0), 0, 0.10, 0, 0.3)
    # riser into "15"
    n = int((B["fifteen"] - B["wajah"] + 0.1) * SR); t = T(n); ph = t / t[-1]
    put(bp(noise(n), 400, 6000) * ph ** 2.5 * 0.4 + np.sin(2 * np.pi * np.cumsum(220 + 660 * ph ** 2) / SR) * ph ** 2 * 0.08, B["wajah"] - 0.1, 0.5, 0, 0.3)
    # groove
    bars = int((g1 - g0) / BAR) + 1
    for b in range(bars):
        tb = g0 + b * BAR; ci = b % 4; night = NIGHT(tb)
        if tb >= g1: break
        for f in CH[ci]: put(rhodes(midi(f), BAR + 0.3, 0.55 + 0.2 * night), tb, 0.042, -0.25 + 0.17 * (f % 4), 0.35)
        if night > 0.2: put(pad([midi(f) for f in CH[ci][:3]], BAR + 0.6), tb, 0.05 * night, 0, 0.4)
        put(bass(midi(RT[ci]), BEAT * 1.7), tb, 0.33, 0, 0.0); put(bass(midi(RT[ci] + 12 if b % 2 else RT[ci]), BEAT * 0.9), tb + 2.5 * BEAT, 0.24, 0, 0.0)
        for s in range(8):                                                     # swung eighths
            ts = tb + s * BEAT / 2 + (0.07 * BEAT if s % 2 else 0)
            if ts >= g1: break
            if s in (0, 3) or (s == 5 and b % 2): put(kick(), ts, 0.42, 0, 0.0)
            if s in (2, 6): put(snare(), ts, 0.2, 0.05, 0.25)
            put(hat(s == 7 and b % 4 == 3), ts, 0.05 if s % 2 else 0.075, 0.3, 0.05)
    # one marimba note per repo, on its first board beat, climbing
    for i in range(1, 16):
        s = B[f"s{i:02d}"]; f = midi(PLUCK[i - 1])
        put(marimba(f), s + 0.02, 0.15, -0.3 + 0.04 * i, 0.4); put(marimba(f * 2), s + 0.02 + BEAT / 2, 0.05, 0.3, 0.5)
    # the string lights: a celesta glint per string as it comes on (world.js: 44.2 + j * 0.55)
    for j, nn in enumerate([84, 88, 91, 93, 96]): put(celesta(midi(nn)), 44.2 + j * 0.55, 0.07, -0.4 + 0.2 * j, 0.6)
    # bang-motion: a snare build into the stop, then the boom on the word
    tb = B["punch"] - 0.6; k = 0
    while tb < B["dhamaka"] - 0.16:
        put(snare(0.6 + 0.4 * k / 16), tb, 0.12 + 0.012 * k, 0.05, 0.2); tb += max(0.045, BEAT / 4 - k * 0.006); k += 1
    put(boom(1.4), B["dhamaka"], 0.85, 0, 0.35); put(crash(), B["dhamaka"], 0.4, 0, 0.5)
    for f in [41, 53, 57, 60, 65]: put(rhodes(midi(f), 2.2, 1.0), B["dhamaka"], 0.06, 0.2 - 0.1 * (f % 3), 0.4)
    # wrap: drums out, a chime per word, a swell into "sab AI ne kiya"
    for w, nn in zip(["draw", "build", "animate", "wcut", "post"], WRAP_NOTES):
        put(celesta(midi(nn)), B[w], 0.13, -0.3 + 0.15 * WRAP_NOTES.index(nn), 0.6); put(marimba(midi(nn - 12)), B[w], 0.08, 0, 0.4)
    put(pad([midi(41), midi(48), midi(57), midi(64)], B["kiya"] - B["draw"] + 0.9), B["draw"] - 0.2, 0.13, 0, 0.5)
    for f in [53, 57, 60, 64]: put(rhodes(midi(f), 1.2, 0.7), B["draw"], 0.05, 0, 0.4)
    n = int((B["kiya"] - B["sab"] + 0.05) * SR); t = T(n)
    put(bp(noise(n), 500, 5000) * (t / t[-1]) ** 2 * 0.25, B["sab"], 0.35, 0, 0.3)
    put(tick(), B["kiya"] + 0.02, 0.25, -0.3, 0.2); put(ding(1047), B["kiya"] + 0.02, 0.08, -0.3, 0.6)
    # end card: a dry room, a bell on CHALK, F add9 ringing under the follow
    put(pad([midi(41), midi(53), midi(57), midi(67)], DUR - CUT), CUT, 0.08, 0, 0.2)
    put(ding(1319), B["chalk"], 0.16, 0.1, 0.4); put(ding(1760), B["chalk"] + 0.11, 0.08, 0.2, 0.4)
    # the brand is said over a quiet bed; the chord blooms and the chalk rolls to the tray only after "Trek."
    for f in [53, 57, 60, 67, 72]: put(rhodes(midi(f), DUR - B["cta_end"] + 0.2, 0.7), B["cta_end"] - 0.02, 0.055, -0.2 + 0.1 * (f % 5), 0.4)
    put(roll(0.4), B["cta_end"] + 0.02, 0.2, 0.2, 0.05); put(tap(), B["cta_end"] + 0.41, 0.25, 0.2, 0.1)

def reverb(x, sec=1.1, seed=3):
    r = np.random.default_rng(seed); n = int(sec * SR); t = T(n)
    ir = r.standard_normal(n) * np.exp(-t / (sec / 4.5)); ir = lp(ir, 5000); ir[: int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
    return fftconvolve(x, ir)[: len(x)]

ambience(); music(); place_events()
wl, wr = reverb(RL, 1.3, 3), reverb(RR, 1.3, 4)
mixL, mixR = L + wl * 0.6, R + wr * 0.6
# end hold: everything rings out and fades over the last 0.6 s
fe = np.ones(N); k0 = int((DUR - 0.6) * SR); fe[k0:] = np.linspace(1, 0, N - k0) ** 1.5
out = np.stack([mixL * fe, mixR * fe], 1); out = hp(out.T, 28).T
pk = np.max(np.abs(out)); out = out / (pk + 1e-9) * 0.89
wavfile.write(ROOT / "audio/score_raw.wav", SR, (out * 32767).astype(np.int16))
print(f"audio/score_raw.wav  {DUR:.2f} s  peak-normalised  ({len(EV)} picture events)")
