"""Original score + sound design for the rate-limit reel: 48 kHz stereo, synthesised in numpy (instruments shared with
ai-factory-line/scripts/audio/score_factory.py), plus 2 CC0 recordings from the teardown kit (triangle, mouth pop; sources in
~/.claude/skills/teardown/sfx/samples/SOURCES.md).
ONE timeline: web/public/timeline.json (Liam's word beats) + audio/events.json (window.EVENTS dumped from the page: every sound
the picture makes, at its frame time). Nothing is typed by hand.

  music  104 BPM, A minor (Am - F - C - G, one chord a bar). The grid's downbeat sits on "diagram" (s_diagram): the drop, when
         every box of the sheet rises out of the paper.
         hook: a clock-like tick and a held low note; the 429 stamp is a hero hit; turn: a drone, then a riser from "alag" into a
         150 ms stop and the drop. The walk (identity → bucket): e-piano chords, bass, kick/snare, an arp from the estimate on.
         The race: the groove tightens (16th hats, an 8th-note bass, E7 on the turnaround); the atomic clamp is the second hero
         hit. Decision → reconcile: the walk again. Thesis: drums out, the line resolves to C major. CTA: groove, one small chord.
  sfx    one generator per event kind (pops climb the pentatonic box by box, stamps, coins, ticks, drips, clicks ...).
  hits   the 429 stamp, the drop, the clamp: never ducked under the voice.
Writes audio/music.wav, audio/sfx.wav, audio/hits.wav.
    python -I scripts/audio/score_limit.py
"""
import json, pathlib, site, sys
sys.path.append(site.getusersitepackages())
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

ROOT = pathlib.Path(__file__).resolve().parents[2]
SR = 48000
TL = json.loads((ROOT / "web/public/timeline.json").read_text()); B = TL["beats"]
DUR = TL["duration"] + 0.4
EV = json.loads((ROOT / "audio/events.json").read_text())["sfx"]
KIT = pathlib.Path.home() / ".claude/skills/teardown/sfx/samples"
rng = np.random.default_rng(20261208)
N = int(DUR * SR)
BPM = 104; BEAT = 60 / BPM; BAR = 4 * BEAT; G0 = B["s_diagram"]


def z(n=N): return np.zeros(n)
def T(n): return np.arange(n) / SR
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp(x, fc, o=2): return sosfilt(butter(o, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [max(lo, 20), min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)
def noise(n): return rng.standard_normal(n)
def add(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0: x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g
def S(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def fade(x, a=0.003, r=0.03):
    x = x.copy(); na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x
def dec(n, tau, a=0.002):
    e = np.exp(-T(n) / tau); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def sample(name, start=0.0, dur=None, g=1.0):
    x, r = sf.read(str(KIT / name), always_2d=True); x = x.mean(1)
    if r != SR: x = resample_poly(x, SR, r)
    x = x[int(start * SR):]; x = x[: int(dur * SR)] if dur else x
    return fade(x * g, 0.004, 0.08)


# ---------- instruments ----------
def epiano(f, dur=1.6, vel=0.8):
    n = int(dur * SR); t = T(n); I = 1.4 * np.exp(-t / 0.22)
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.95) + 0.22 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.2)
    return fade(y * vel, 0.002, 0.12)
def pluck(f, dur=0.6, vel=0.7, bright=1.0):
    n = int(dur * SR); t = T(n); y = z(n)
    for h in range(1, 9): y += np.sin(2 * np.pi * f * h * t + 0.7 * h) * np.exp(-t * (4 + h * h * 2.6 / bright)) / h
    return fade(y * vel, 0.001, 0.05)
def bass(f, dur, vel=0.9):
    n = int(dur * SR); t = T(n); ph = 2 * np.pi * f * t
    saw = sum(np.sin(ph * k) / k for k in range(1, 14))
    y = lp(saw, 520) * 0.55 + np.sin(ph) * 0.85
    return fade(y * np.exp(-t / max(dur * 0.8, 0.05)) * vel, 0.004, 0.04)
def kick(vel=1.0):
    n = int(0.5 * SR); t = T(n); f = 44 + 92 * np.exp(-t / 0.032); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t / 0.17) + 0.22 * hp(noise(n), 2500) * np.exp(-t / 0.004)) * vel
def snare(vel=0.5):
    n = int(0.3 * SR); t = T(n)
    return (bp(noise(n), 1400, 7500) * np.exp(-t / 0.075) + 0.45 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)) * vel
def clap(vel=0.5):
    n = int(0.32 * SR); t = T(n); nz = bp(noise(n), 900, 5200)
    e = sum(np.exp(-np.maximum(t - d, 0) / 0.007) * (t >= d) for d in (0, 0.011, 0.023)) + 0.7 * np.exp(-np.maximum(t - 0.032, 0) / 0.1) * (t >= 0.032)
    return nz * e * vel * 0.55
def hat(vel=0.25, op=False):
    n = int((0.28 if op else 0.06) * SR); t = T(n)
    return hp(noise(n), 7500) * np.exp(-t / (0.09 if op else 0.014)) * vel
def saw(f, n, k=10):
    ph = 2 * np.pi * f * T(n); return sum(np.sin(ph * j) / j for j in range(1, k + 1))
def pad(freqs, dur, vel=0.5, a=0.8, r=1.0, fc=1500):
    n = int(dur * SR); y = z(n)
    for f in freqs:
        for c in (-8, 0, 8): y += saw(f * 2 ** (c / 1200), n, 8)
    y = lp(y, fc) / (3 * len(freqs))
    e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na) ** 2; e[-nr:] *= np.linspace(1, 0, nr)
    return y * e * vel
def metal(f0, dur=0.6, tau=0.25, ratios=(1, 2.76, 5.40, 8.93, 13.3), vel=0.6):
    n = int(dur * SR); t = T(n); y = z(n)
    for k, r in enumerate(ratios): y += np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t / (tau / (1 + 0.6 * k))) / (1 + k * 0.7)
    return fade(y * vel, 0.0005, 0.05)
def sweep(dur, f0, f1, bw=0.7, peak=0.5, vel=0.5):
    n = int(dur * SR); x = noise(n + 2048); out = z(n + 2048); w = np.hanning(1024)
    for s in range(0, n, 512):
        fc = f0 * (f1 / f0) ** (s / n); out[s:s + 1024] += bp(x[s:s + 1024] * w, fc * (1 - bw / 2), fc * (1 + bw / 2))
    u = T(n) / dur; e = np.where(u < peak, u / peak, (1 - u) / (1 - peak)) ** 1.6
    return out[:n] * e * vel
def thud(f=80, tau=0.12, vel=0.8, dur=0.45):
    n = int(dur * SR); t = T(n); ph = 2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t / 0.02))) / SR
    return (np.sin(ph) * np.exp(-t / tau) + 0.3 * lp(noise(n), 900) * np.exp(-t / 0.02)) * vel
def click(f=2600, vel=0.4, dur=0.03):
    n = int(dur * SR); t = T(n); return (bp(noise(n), f * 0.6, f * 1.6) * np.exp(-t / 0.004) + 0.4 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006)) * vel
def wood(vel=0.7, f=170):
    n = int(0.35 * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.06) + 0.5 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / 0.03) + 0.6 * bp(noise(n), 400, 2500) * np.exp(-t / 0.012)) * vel
def paper(vel=0.4, dur=0.14):
    n = int(dur * SR); t = T(n); y = hp(noise(n), 1800) * np.exp(-t / 0.035)
    for k in range(5): add(y, click(3800 + 900 * k, 0.25), 0.01 + 0.018 * k)
    return y * vel
def rattle(dur, rate=28, f=3000, vel=0.35, accel=0.0):
    y = z(int(dur * SR)); t = 0.0; k = 0
    while t < dur - 0.02:
        add(y, click(f * (1 + 0.1 * np.sin(k)), 0.6 + 0.4 * ((k * 7) % 3) / 2), t); k += 1; t += 1 / (rate * (1 + accel * t / dur))
    return y * vel
def blip(f, dur=0.22, vel=0.4):
    n = int(dur * SR); t = T(n); return fade((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / (dur / 3)) * vel, 0.001, 0.02)
def bell(f, dur=1.4, vel=0.4):
    n = int(dur * SR); t = T(n); y = z(n)
    for r, a, tau in ((1, 1, 0.6), (2.0, 0.5, 0.35), (2.76, 0.35, 0.25), (4.07, 0.2, 0.15)): y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / tau)
    return fade(y * vel, 0.001, 0.05)
def motor(dur, f0, f1, vel=0.3):
    n = int(dur * SR); t = T(n); f = f0 + (f1 - f0) * np.sin(np.pi * t / dur) ** 0.5; ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(ph * k) / k for k in range(1, 7)) + 0.3 * bp(noise(n), 1500, 4000)
    return fade(lp(y, 2400) * np.sin(np.pi * t / dur) ** 0.8 * vel, 0.005, 0.03)
def horn(dur=0.95, vel=0.9):   # the andon: a two-tone factory horn with a pulse, over a low hit
    n = int(dur * SR); t = T(n); y = z(n)
    for f in (370.0, 466.2):
        ph = 2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 5.5 * t); y += np.sign(np.sin(ph)) * 0.5 + np.sin(ph * 2) * 0.2
    y = bp(y, 260, 3200) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 7.5 * t))) * np.minimum(1, t / 0.012) * np.exp(-np.maximum(t - 0.55, 0) / 0.18)
    return fade(y * vel * 0.5, 0.002, 0.08)


# ---------- the sound design: one generator per event kind ----------
APENT = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98]   # A minor pentatonic: the boxes climb it
def coinx(i): return S(metal(3100 + 170 * (i % 5), 0.32, 0.07, vel=0.22), click(5200, 0.2))
def gen(k, i):
    if k == "slide": return S(sweep(0.42, 900, 2600, 0.8, 0.35, 0.18), paper(0.18, 0.1))
    if k == "fit": return S(wood(0.5, 210), click(2400, 0.25))
    if k == "pop":
        if i < len(APENT) and i < 18: return S(pluck(mtof(APENT[i]), 0.55, 0.42, 1.3), 0.5 * wood(0.35, 150 + 12 * i))
        return sample("fs-258269-mouth-pop.ogg", 0, None, 0.5)
    if k == "gate": return S(sweep(0.25, 600, 2400, 0.8, 0.6, 0.2), np.pad(S(metal(820, 0.5, 0.12, vel=0.45), thud(90, 0.06, 0.5, 0.2)), (int(0.22 * SR), 0)))
    if k == "draw": return S(bp(noise(int(0.4 * SR)), 1800, 5200) * dec(int(0.4 * SR), 0.16, 0.03) * 0.22, rattle(0.35, 26, 4200, 0.08))
    if k == "whoosh": return sweep(0.5, 400, 3000, 0.85, 0.5, 0.36)
    if k == "whip": return sweep(0.3, 500, 3200, 0.8, 0.45, 0.45)
    if k == "land": return S(thud(80, 0.1, 0.5), paper(0.25))
    if k == "scan": return S(sweep(0.5, 1800, 5200, 0.25, 0.5, 0.18), blip(mtof(88), 0.3, 0.12))
    if k == "chip": return S(blip(mtof([76, 79, 83][i % 3]), 0.2, 0.26), click(3000, 0.2))
    if k == "tick": return S(click(2600, 0.42), blip(mtof([81, 84, 86, 88, 91, 93, 96][i % 7]), 0.12, 0.16))
    if k == "peel": return S(sweep(0.6, 3500, 900, 0.9, 0.2, 0.22), rattle(0.4, 36, 5400, 0.1))
    if k == "count": return rattle(0.6, 22, 3000, 0.22, accel=1.2)
    if k == "pen": return S(bp(noise(int(0.3 * SR)), 2200, 6000) * dec(int(0.3 * SR), 0.1) * 0.2, click(1800, 0.2))
    if k == "stamp": return S(thud(95, 0.07, 0.65, 0.25), lp(noise(int(0.08 * SR)), 900) * dec(int(0.08 * SR), 0.02) * 0.4)
    if k == "panel": return S(sweep(0.35, 2600, 700, 0.8, 0.3, 0.16), np.pad(wood(0.55, 140 + 20 * i), (int(0.3 * SR), 0)))
    if k == "tally": return S(click(2000, 0.4), bp(noise(int(0.12 * SR)), 1500, 4500) * dec(int(0.12 * SR), 0.03) * 0.3, blip(mtof(76 + 3 * i), 0.16, 0.18))
    if k == "rise": return S(sweep(0.55, 300, 1900, 0.9, 0.85, 0.26), np.pad(click(1400, 0.3), (int(0.5 * SR), 0)))
    if k == "pour": return S(bp(noise(int(1.0 * SR)), 500, 2600) * np.sin(np.pi * T(int(1.0 * SR)) / 1.0) ** 0.6 * 0.12)
    if k == "coin": return coinx(i) if i < 20 else S(*[np.pad(coinx(j), (int(j * 0.1 * SR), 0)) for j in range(4)])
    if k == "drip": return S(*[np.pad(blip(1300 + 140 * (j % 3), 0.07, 0.12), (int(j * 0.45 * SR), 0)) for j in range(3)])
    if k == "ding": return bell(mtof([84, 88, 93][i % 3]), 1.0, 0.24)
    if k == "thud": return S(thud(70, 0.12, 0.6), metal(400, 0.3, 0.08, vel=0.2))
    if k == "alarm": return S(*[np.pad(fade(lp(np.sign(np.sin(2 * np.pi * 740 * T(int(0.11 * SR)))), 2600) * 0.16, 0.003, 0.02), (int(j * 0.17 * SR), 0)) for j in range(3)])
    if k == "buzz": return np.concatenate([fade(lp(np.sign(np.sin(2 * np.pi * f * T(int(0.15 * SR)))), 1800) * 0.22, 0.003, 0.02) for f in (164.8, 130.8)])
    if k == "queue": return S(wood(0.6, 190), np.pad(wood(0.4, 160), (int(0.12 * SR), 0)))
    if k == "slot": return S(thud(130, 0.04, 0.45, 0.12), metal(1500, 0.25, 0.05, vel=0.2), bell(mtof(81), 0.8, 0.14))
    if k == "stream": return S(*[np.pad(blip(mtof(88 + (j % 3) * 2), 0.06, 0.09), (int(j * 0.085 * SR), 0)) for j in range(14)])
    if k == "stampN": return S(thud(90, 0.08, 0.7, 0.28), np.pad(bell(mtof([69, 72, 76, 81][i % 4]), 1.1, 0.24), (int(0.03 * SR), 0)))
    if k == "click": return S(click(2400, 0.5), (blip(mtof(84), 0.2, 0.25) if i == 1 else blip(mtof([76, 79, 81, 83][i % 4]), 0.14, 0.18)))
    raise KeyError(k)


HERO = {"stamp429", "clamp"}
sfxL, sfxR, hitL, hitR = z(), z(), z(), z()
for e in EV:
    k, t, i = e["k"], e["t"], e.get("i", 0)
    if k in HERO: continue
    x = gen(k, i); pan = {"pop": -0.5 + i / 17, "chip": 0.25 * (i - 1), "tick": -0.3 + 0.1 * i, "coin": 0.3 * np.sin(i), "click": -0.2 + 0.13 * i, "ding": -0.3 + 0.3 * i}.get(k, 0.0)
    g = {"pop": 0.55, "tick": 0.6, "coin": 0.55, "stamp": 0.5}.get(k, 0.7)   # stamp 0.5: the "3,000 reserve" stamp was 0.2 dB over the drop
    add(sfxL, x, t, (1 - pan) * g); add(sfxR, x, t, (1 + pan) * g)

# ---------- the hero hits (never ducked) ----------
def sat(x, k=2.2): return np.tanh(k * x / (np.max(np.abs(x)) + 1e-9)) / np.tanh(k)
t429 = next(e["t"] for e in EV if e["k"] == "stamp429"); tcl = next(e["t"] for e in EV if e["k"] == "clamp")
h429 = sat(S(thud(62, 0.22, 1.0, 0.9), kick(0.8), lp(noise(int(0.12 * SR)), 1200) * dec(int(0.12 * SR), 0.03) * 0.6, np.pad(pad([mtof(57), mtof(60), mtof(63)], 0.9, 0.35, 0.005, 0.6, 2400), (0, 0))))
add(hitL, h429, t429, 0.85); add(hitR, h429, t429 + 0.003, 0.85)
drop = sat(S(kick(1.0) * 1.2, thud(41, 0.5, 1.0, 1.6) * 0.9, hp(noise(int(1.6 * SR)), 5000) * dec(int(1.6 * SR), 0.45) * 0.35))
add(hitL, drop, G0); add(hitR, drop, G0)
hcl = sat(S(metal(310, 0.9, 0.3, vel=0.7), metal(466, 0.8, 0.25, vel=0.45), thud(55, 0.3, 0.9, 0.9), hp(noise(int(0.3 * SR)), 2500) * dec(int(0.3 * SR), 0.05) * 0.4))
add(hitL, hcl, tcl, 0.9); add(hitR, hcl, tcl + 0.004, 0.9)

# ---------- the music ----------
CH = [([57, 60, 64], 45), ([53, 57, 60], 41), ([55, 60, 64], 48), ([55, 59, 62], 43)]   # Am, F, C, G (voicings + bass roots)
RACE = [([57, 60, 64], 45), ([57, 60, 64], 45), ([53, 57, 60], 41), ([56, 59, 64], 40)]  # Am, Am, F, E: the race turns on E
RC0, RC1 = B["race"] - 0.04, B["decision"] - 0.04
def sec(t):
    for name, a, b in (("hook", -9, B["turn"] - 0.1), ("turn", B["turn"] - 0.1, G0 - 0.15), ("walk", G0, RC0), ("race", RC0, RC1), ("walk2", RC1, B["thesis"]),
                       ("thesis", B["thesis"], B["cta"] - 0.1), ("cta", B["cta"] - 0.1, 99)):
        if a <= t < b: return name
    return "stop"
mL, mR, low, drm = z(), z(), z(), z()
k0 = int(np.floor((0 - G0) / BEAT)); k1 = int(np.ceil((DUR - G0) / BEAT))
for k in range(k0, k1):
    tb = G0 + k * BEAT
    if tb < 0: continue
    s = sec(tb); bi = (k // 4) % 4; bt = k % 4
    if s == "hook":                                                   # a clock tick on every beat, one held low A
        add(drm, click(3200, 0.22 if bt else 0.32), tb); add(drm, click(2400, 0.12), tb + 0.5 * BEAT)
        if bt == 0: add(low, bass(mtof(33), BAR * 1.04, 0.5), tb)          # rings past the bar: no hole after "Kyun?"
    elif s == "turn":                                                 # a drone under "do alag cheezein", the riser does the rest
        if bt == 0: add(mL, pad([mtof(45), mtof(52)], BAR + 0.3, 0.3, 0.5, 0.4, 700), tb); add(mR, pad([mtof(45), mtof(52)], BAR + 0.3, 0.3, 0.5, 0.4, 700), tb + 0.01)
    elif s in ("walk", "walk2", "cta", "race"):
        race = s == "race"; notes, root = (RACE if race else CH)[bi]
        if bt == 0:
            for j, m in enumerate(notes):
                v = 0.32 if race else 0.4; add(mL, epiano(mtof(m), BAR * 0.95, v), tb + 0.008 * j); add(mR, epiano(mtof(m), BAR * 0.95, v), tb + 0.008 * j + 0.006)
        if race:
            for h in range(8): add(low, bass(mtof(root), 0.42 * BEAT, 0.62 if h % 2 == 0 else 0.42), tb + h * BEAT / 2) if bt == 0 else None
        else:
            for h, v in ((0, 0.9), (1.5, 0.55), (2.5, 0.7), (3.5, 0.45)):
                if bt == int(h): add(low, bass(mtof(root), 0.42 * BEAT * 2, v * 0.75), tb + (h - int(h)) * BEAT)
        if bt in (0, 2): add(drm, kick(0.85 if bt == 0 else 0.7), tb)
        if bt in (1, 3): add(drm, clap(0.42) if s == "cta" else snare(0.3), tb)
        sub = 4 if race else 2
        for q in range(sub): add(drm, hat(0.2 if q == 0 else 0.12), tb + q * BEAT / sub + (0.05 * BEAT if q % 2 else 0))
        if tb >= B["estimate"] and not race:                           # the arp joins when the card starts carrying numbers
            arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
            for q in range(2):
                m = arp[(bt * 2 + q) % 4]; x = pluck(mtof(m), 0.32, 0.2, 1.2); pn = 0.35 if q % 2 else -0.35; tt = tb + q * BEAT / 2
                add(mL, x, tt, 1 - pn); add(mR, x, tt + 0.003, 1 + pn)
        if s == "cta" and bi % 2 == 1:
            m = [76, 79, 84, 81][bt]; add(mL, epiano(mtof(m), 0.6, 0.22), tb + 0.5 * BEAT); add(mR, epiano(mtof(m), 0.6, 0.22), tb + 0.5 * BEAT + 0.01)
    elif s == "thesis":                                               # drums out; the line resolves to C major
        if bt == 0:
            ch = [60, 64, 67] if bi % 2 == 0 else [57, 62, 65]
            add(mL, pad([mtof(m) for m in ch], BAR + 0.6, 0.5, 0.5, 0.8, 1800), tb); add(mR, pad([mtof(m) for m in ch], BAR + 0.6, 0.5, 0.5, 0.8, 1800), tb + 0.012)
            add(low, bass(mtof(36 if bi % 2 == 0 else 38), BAR * 0.9, 0.6), tb)
        add(drm, hat(0.1), tb + 0.5 * BEAT)
# the riser into the drop, cut 150 ms early (the stop)
r0, r1 = B["t_alag"], G0 - 0.15; rs = S(sweep(r1 - r0, 200, 5200, 0.6, 0.97, 0.5), pad([mtof(45), mtof(52), mtof(57)], r1 - r0, 0.35, (r1 - r0) * 0.9, 0.02, 2600))
rs[-int(0.005 * SR):] *= np.linspace(1, 0, int(0.005 * SR)); add(mL, rs, r0); add(mR, rs, r0)
# the thesis swell into the CTA
s0, s1 = B["th_pipeline"], B["cta"] - 0.1; sw = sweep(s1 - s0, 300, 4200, 0.7, 0.92, 0.25); add(mL, sw, s0); add(mR, sw, s0)
# the end: one small chord
end = B["presses"][-1] + 0.15
for j, m in enumerate([57, 60, 64, 69]): add(mL, epiano(mtof(m), 1.6, 0.3), end + 0.02 * j); add(mR, epiano(mtof(m), 1.6, 0.3), end + 0.02 * j + 0.006)
# the stop before the drop: everything on the bus dies for 150 ms; a breath of room tone keeps it from digital zero
g0, g1 = int((G0 - 0.15) * SR), int(G0 * SR)
for buf in (mL, mR, low, drm): buf[g0 - int(0.02 * SR):g0] *= np.linspace(1, 0, int(0.02 * SR)); buf[g0:g1] = 0
qn = g1 - g0; rt = lp(noise(qn), 500) * 0.05; mL[g0:g1] += rt; mR[g0:g1] += rt[::-1]
ir_n = int(1.9 * SR); irL = noise(ir_n) * np.exp(-T(ir_n) / 0.42); irR = noise(ir_n) * np.exp(-T(ir_n) / 0.42); irL, irR = lp(irL, 4500), lp(irR, 4500)
irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
wetL, wetR = fftconvolve(mL, irL)[:N], fftconvolve(mR, irR)[:N]
lowm = lp(low, 900); drm = lp(drm, 9000)
musL = mL * 0.8 + wetL * 0.32 + lowm * 0.9 + drm * 0.75
musR = mR * 0.8 + wetR * 0.32 + lowm * 0.9 + drm * 0.75
fo = int(0.6 * SR); musL[-fo:] *= np.linspace(1, 0, fo); musR[-fo:] *= np.linspace(1, 0, fo)

# a crisp paper flick exactly on every picture cut (added last, so it changes no earlier noise draw; on the hits bus)
for c in json.loads((ROOT / "audio/events.json").read_text())["cuts"]:
    x = S(click(1700, 0.5), paper(0.4, 0.09), thud(150, 0.03, 0.3, 0.08)); add(hitL, x, c, 0.5); add(hitR, x, c, 0.5)   # in the hits stem: never ducked, so the cut is heard


def write(name, L, R, peak=0.9):
    y = np.stack([L, R], 1); m = np.max(np.abs(y)) + 1e-9; sf.write(str(ROOT / "audio" / name), y / m * peak, SR, subtype="PCM_16"); return m
write("music.wav", musL, musR); write("sfx.wav", sfxL, sfxR); write("hits.wav", hitL, hitR)
print(f"music/sfx/hits written, {DUR:.2f} s, {len(EV)} events; 429 at {t429:.3f}, drop at {G0:.3f}, clamp at {tcl:.3f}")
