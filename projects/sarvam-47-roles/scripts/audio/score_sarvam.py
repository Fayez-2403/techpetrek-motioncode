"""Original score + sound design for the Sarvam 47-roles reel: 48 kHz stereo, synthesised in numpy (instruments shared with
llm-rate-limit/scripts/audio/score_limit.py). No samples, no song.
ONE timeline: web/public/timeline.json (Liam's word beats) + audio/events.json (window.EVENTS dumped from the page: every flap,
counter flip, ring and tap the picture makes, at its frame time). Nothing is typed by hand.

  music  116 BPM, D major (D - Bm - G - A, one chord a bar). The grid's downbeat sits on "saintalees" (r_47): the drop, when the
         big counter lands on 47.
         hook: station room tone, a clock tick on every beat, a held low D; Motion Designer is the first hero hit; a riser from
         "Technical" into a 150 ms stop and the drop. walk (47 -> security): e-piano, bass, light kit. lift (the 22 beyond
         engineering, the point of the reel): an arp joins. cities: the bass goes to 8ths (a train under three cities). tip: drums
         out, pads under the posting's own words. cta: the groove back with claps, one small D chord at the end.
  sfx    the board's rattle is built per cell: every changed cell flips 2-5 times, 42 ms apart (the board's STEP), staggered
         across the line's flip time; the 3D counter's digit flaps are heavier; each counter landing rings one note of the
         D major pentatonic, climbing as the count goes on; our own three-note chime (F#5, A5, D6), no railway jingle.
  hits   Motion Designer, the drop, the cut flicks: never ducked under the voice.
Writes audio/music.wav, audio/sfx.wav, audio/hits.wav.
    python -I scripts/audio/score_sarvam.py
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
rng = np.random.default_rng(20261207)
N = int(DUR * SR)
BPM = 116; BEAT = 60 / BPM; BAR = 4 * BEAT; G0 = B["h_47"]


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


# ---------- the sound design: one generator per event kind ----------
DPENT = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93]       # D major pentatonic: the counter's landings climb it
CB = [S(click(2100 + 240 * j, 0.5, 0.024), bp(noise(int(0.018 * SR)), 1100, 5200) * dec(int(0.018 * SR), 0.003) * 0.55) for j in range(12)]   # one plastic flap, 12 variants
def cloud(cells, d, vel, step=0.042):
    """`cells` changed cells, each flipping 2-5 times `step` apart, starting staggered across d: the board's rattle."""
    m = int(min(cells, 90)); y = z(int((d + 0.35) * SR))
    for c in range(m):
        t0 = rng.uniform(0, max(d - 0.18, 0.04))
        for f in range(int(rng.integers(2, 6))): add(y, CB[int(rng.integers(12))], t0 + f * step, rng.uniform(0.5, 1.0))
    return y * vel / np.sqrt(max(m, 1)) * (max(m, 1) / 12) ** 0.3
def chime():   # our own three notes, rising: F#5, A5, D6
    return S(*[np.pad(bell(mtof(m), 1.7, 0.28), (int(j * 0.24 * SR), 0)) for j, m in enumerate((78, 81, 86))])
def gen(k, i, d):
    if k == "clat": return cloud(i, d, 0.5)
    if k == "clatB": return S(cloud(i, d, 0.6, 0.05), lp(noise(int(0.08 * SR)), 700) * dec(int(0.08 * SR), 0.02) * 0.1)
    if k == "clatP": return cloud(i, d, 0.55)
    if k == "flip": return S(wood(0.4, 250 + 40 * i), click(1500, 0.28, 0.03))
    if k == "chime": return chime()
    if k == "ring": return S(bp(noise(int(0.35 * SR)), 2500, 7000) * dec(int(0.35 * SR), 0.12, 0.05) * 0.16, blip(mtof([81, 83, 86, 88, 90][i % 5]), 0.22, 0.2))
    if k == "scroll": return S(sweep(0.4, 700, 2400, 0.8, 0.35, 0.16), rattle(0.3, 30, 4200, 0.06))
    if k == "slip": return S(sweep(0.45, 900, 2600, 0.8, 0.4, 0.2), paper(0.3, 0.12))
    if k == "nope": return np.concatenate([fade(lp(np.sign(np.sin(2 * np.pi * f * T(int(0.13 * SR)))), 1500) * 0.18, 0.003, 0.02) for f in (155.6, 130.8)])
    if k == "tap": return S(click(2000, 0.45), thud(160, 0.03, 0.25, 0.1))
    if k == "page": return S(sweep(0.3, 600, 3000, 0.8, 0.4, 0.3), paper(0.25, 0.1))
    if k == "pen": return S(bp(noise(int(0.4 * SR)), 2200, 6000) * dec(int(0.4 * SR), 0.14, 0.04) * 0.22, click(1800, 0.2))
    raise KeyError(k)


HERO = {"md"}
sfxL, sfxR, hitL, hitR = z(), z(), z(), z()
for e in EV:
    k, t, i, d = e["k"], e["t"], e.get("i", 0), e.get("d", 0)
    if k in HERO: continue
    x = gen(k, i, d); pan = {"flip": -0.18 + 0.36 * i, "ring": -0.2 + 0.1 * i}.get(k, float(rng.uniform(-0.15, 0.15)) if k.startswith("clat") else 0.0)
    g = {"flip": 0.42, "clatP": 0.6, "clat": 0.62, "clatB": 0.66, "chime": 0.7, "ring": 0.6}.get(k, 0.7)
    add(sfxL, x, t, (1 - pan) * g); add(sfxR, x, t, (1 + pan) * g)
# each counter landing (the last flip of a run) rings one note, climbing; the first landing is the drop itself
fl = sorted(e["t"] for e in EV if e["k"] == "flip"); runs = [[fl[0]]]
for t in fl[1:]: (runs[-1].append(t) if t - runs[-1][-1] < 0.3 else runs.append([t]))
LAND = [r[-1] for r in runs]
for j, t in enumerate(LAND[1:], 1):
    x = bell(mtof(DPENT[min(j, len(DPENT) - 1)]), 1.0, 0.15); add(sfxL, x, t + 0.01, 0.9); add(sfxR, x, t + 0.014, 0.9)

# ---------- the hero hits (never ducked) ----------
def sat(x, k=2.2): return np.tanh(k * x / (np.max(np.abs(x)) + 1e-9)) / np.tanh(k)
tmd = next(e["t"] for e in EV if e["k"] == "md")
hmd = sat(S(thud(68, 0.16, 0.9, 0.6), cloud(18, 0.22, 0.9), metal(mtof(74), 0.9, 0.3, vel=0.32), np.pad(bell(mtof(86), 1.2, 0.3), (int(0.02 * SR), 0))))
add(hitL, hmd, tmd, 0.42); add(hitR, hmd, tmd + 0.003, 0.42)
drop = sat(S(kick(1.0) * 1.2, thud(41, 0.5, 1.0, 1.6) * 0.9, hp(noise(int(1.6 * SR)), 5000) * dec(int(1.6 * SR), 0.45) * 0.35,
             pad([mtof(50), mtof(57), mtof(62), mtof(66)], 1.0, 0.4, 0.005, 0.7, 2600),
             fade(np.sin(2 * np.pi * mtof(26) * T(int(1.3 * SR))) * dec(int(1.3 * SR), 0.6, 0.006) * 0.8, 0.006, 0.2)))   # a D1 sub under the 47
add(hitL, drop, G0); add(hitR, drop, G0)

# ---------- the music ----------
CH = [([62, 66, 69], 38), ([62, 66, 71], 35), ([62, 67, 71], 43), ([61, 64, 69], 45)]   # D, Bm, G, A (voicings + bass roots)
def sec(t):
    for name, a, b in (("hook", -9, G0 - 0.15), ("walk", G0, B["beyond"] - 0.1), ("lift", B["beyond"] - 0.1, B["cities"] - 0.15),
                       ("cities", B["cities"] - 0.15, B["tip"] - 0.1), ("tip", B["tip"] - 0.1, B["cta"] - 0.1), ("cta", B["cta"] - 0.1, 99)):
        if a <= t < b: return name
    return "stop"
END = B["k_trek"] + 0.35                                                 # the last small chord, just after "Trek"
mL, mR, low, drm = z(), z(), z(), z()
k0 = int(np.floor((0 - G0) / BEAT)); k1 = int(np.ceil((DUR - G0) / BEAT))
for k in range(k0, k1):
    tb = G0 + k * BEAT
    if tb < 0: continue
    s = sec(tb); bi = (k // 4) % 4; bt = k % 4; notes, root = CH[bi]
    if s == "hook":                                                   # the station clock: a tick on every beat, one held low D
        add(drm, click(3200, 0.2 if bt else 0.3), tb)
        if bt == 0: add(low, bass(mtof(38), BAR * 1.05, 0.42), tb)
    elif s in ("walk", "lift", "cities", "cta"):
        if tb > END - 0.05: continue
        if bt == 0:
            for j, m in enumerate(notes): add(mL, epiano(mtof(m), BAR * 0.95, 0.36), tb + 0.008 * j); add(mR, epiano(mtof(m), BAR * 0.95, 0.36), tb + 0.008 * j + 0.006)
        if s == "cities":                                             # a train under the three cities: straight 8ths
            for h in range(2): add(low, bass(mtof(root), 0.42 * BEAT, 0.6 if h == 0 else 0.42), tb + h * BEAT / 2)
        else:
            for h, v in ((0, 0.9), (1.5, 0.55), (2.5, 0.7), (3.5, 0.45)):
                if bt == int(h): add(low, bass(mtof(root), 0.42 * BEAT * 2, v * 0.75), tb + (h - int(h)) * BEAT)
        if bt in (0, 2): add(drm, kick(0.85 if bt == 0 else 0.7), tb)
        if bt in (1, 3): add(drm, clap(0.42) if s == "cta" else snare(0.28), tb)
        for q in range(2): add(drm, hat(0.16 if q == 0 else 0.1), tb + q * BEAT / 2 + (0.05 * BEAT if q % 2 else 0))
        if s in ("lift", "cities", "cta"):                            # the arp joins when the count leaves engineering
            arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
            for q in range(2):
                m = arp[(bt * 2 + q) % 4]; x = pluck(mtof(m), 0.32, 0.18, 1.2); pn = 0.35 if q % 2 else -0.35; tt = tb + q * BEAT / 2
                add(mL, x, tt, 1 - pn); add(mR, x, tt + 0.003, 1 + pn)
        if s == "cta" and bi % 2 == 1:
            m = [74, 78, 81, 78][bt]; add(mL, epiano(mtof(m), 0.6, 0.2), tb + 0.5 * BEAT); add(mR, epiano(mtof(m), 0.6, 0.2), tb + 0.5 * BEAT + 0.01)
    elif s == "tip":                                                  # drums out under the posting's own words; pads + a soft hat
        if bt == 0:
            add(mL, pad([mtof(m) for m in notes], BAR + 0.6, 0.42, 0.5, 0.8, 1700), tb); add(mR, pad([mtof(m) for m in notes], BAR + 0.6, 0.42, 0.5, 0.8, 1700), tb + 0.012)
            add(low, bass(mtof(root), BAR * 0.9, 0.5), tb)
        add(drm, hat(0.08), tb + 0.5 * BEAT)
# station room tone under everything: a low hush and a slow, far murmur
rt = lp(noise(N), 380) * 0.05 + bp(noise(N), 300, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * T(N))) * 0.018
mL += rt; mR += np.roll(rt, int(0.011 * SR))
# the riser into the drop, cut 150 ms early (the stop)
r0, r1 = B["h_company"], G0 - 0.15; rs = S(sweep(r1 - r0, 200, 5200, 0.6, 0.97, 0.5), pad([mtof(50), mtof(57), mtof(62)], r1 - r0, 0.35, (r1 - r0) * 0.9, 0.02, 2600))
rs[-int(0.005 * SR):] *= np.linspace(1, 0, int(0.005 * SR)); add(mL, rs, r0); add(mR, rs, r0)
# the swell from "easing curves" into the CTA
s0, s1 = B["t_easing"], B["cta"] - 0.1; sw = sweep(s1 - s0, 300, 4200, 0.7, 0.92, 0.22); add(mL, sw, s0); add(mR, sw, s0)
# the end: one small D chord
for j, m in enumerate([62, 66, 69, 74]): add(mL, epiano(mtof(m), 1.6, 0.3), END + 0.02 * j); add(mR, epiano(mtof(m), 1.6, 0.3), END + 0.02 * j + 0.006)
# the stop before the drop: everything on the bus dies for 150 ms; a breath of room tone keeps it from digital zero
g0, g1 = int((G0 - 0.15) * SR), int(G0 * SR)
for buf in (mL, mR, low, drm): buf[g0 - int(0.02 * SR):g0] *= np.linspace(1, 0, int(0.02 * SR)); buf[g0:g1] = 0
qn = g1 - g0; br = lp(noise(qn), 500) * 0.04; mL[g0:g1] += br; mR[g0:g1] += br[::-1]
ir_n = int(1.9 * SR); irL = noise(ir_n) * np.exp(-T(ir_n) / 0.42); irR = noise(ir_n) * np.exp(-T(ir_n) / 0.42); irL, irR = lp(irL, 4500), lp(irR, 4500)
irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
wetL, wetR = fftconvolve(mL, irL)[:N], fftconvolve(mR, irR)[:N]
lowm = lp(low, 900); drm = lp(drm, 9000)
musL = mL * 0.8 + wetL * 0.32 + lowm * 0.9 + drm * 0.75
musR = mR * 0.8 + wetR * 0.32 + lowm * 0.9 + drm * 0.75
fo = int(0.6 * SR); musL[-fo:] *= np.linspace(1, 0, fo); musR[-fo:] *= np.linspace(1, 0, fo)

# a crisp paper flick exactly on every picture cut (on the hits bus: never ducked, so the cut is heard)
for c in json.loads((ROOT / "audio/events.json").read_text())["cuts"]:
    x = S(click(1700, 0.5), paper(0.4, 0.09), thud(150, 0.03, 0.3, 0.08)); add(hitL, x, c, 0.5); add(hitR, x, c, 0.5)


def write(name, L, R, peak=0.9):
    y = np.stack([L, R], 1); m = np.max(np.abs(y)) + 1e-9; sf.write(str(ROOT / "audio" / name), y / m * peak, SR, subtype="PCM_16"); return m
write("music.wav", musL, musR); write("sfx.wav", sfxL, sfxR); write("hits.wav", hitL, hitR)
print(f"music/sfx/hits written, {DUR:.2f} s, {len(EV)} events; Motion Designer at {tmd:.3f}, drop at {G0:.3f}; {len(LAND)} counter landings")
