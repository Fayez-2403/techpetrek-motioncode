"""Original score + sound design for the factory reel: 48 kHz stereo, synthesised in numpy, plus 3 CC0 recordings from the
teardown kit (VHS rewind, triangle, mouth pop; sources in ~/.claude/skills/teardown/sfx/samples/SOURCES.md).
ONE timeline: web/public/timeline.json (Liam's word beats) + audio/events.json (window.EVENTS dumped from the page: every
sound the picture makes, at its frame time). Nothing is typed by hand.

  music  112 BPM, D minor (Dm - Bb - F - C, one chord a bar). The grid's downbeat sits on "factory" (17.22 s): the drop.
         hook + pain: a low 8th-note pulse; "Model wahi hai": silence; "fark ... factory": the hall powers on lamp by lamp
         (7 rising notes + a riser), a 140 ms stop, then the drop. Andon: the tape rewinds, the bed drops to a drone, the
         andon horn lands on "ruk". Kaizen: fast-forward 16ths. Thesis: drums out, F-major pad swell. CTA: groove, then it
         ends small on one chord.
  sfx    one generator per event kind (stamps, presses, doors, servos, shutters, clicks ...).
  hits   the two hero hits (the drop, the andon horn): never ducked under the voice.
Writes audio/music.wav, audio/sfx.wav, audio/hits.wav.
    python -I scripts/audio/score_factory.py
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
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT; G0 = B["t_factory"]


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
DPENT = [62, 65, 67, 69, 72, 74, 77]                        # D minor pentatonic, the stacks climb it
POWER = [45, 50, 53, 57, 60, 62, 65]                        # A2 D3 F3 A3 C4 D4 F4: the lamps
def gen(k, i):
    if k == "stack": return S(pluck(mtof(DPENT[i]), 0.7, 0.5, 1.4), 0.4 * paper(0.25))
    if k == "count_land": return S(thud(70, 0.16, 0.8), paper(0.35))
    if k == "drop": return metal(1900, 0.5, 0.22, vel=0.35)
    if k == "clatter": return S(metal(2400, 0.35, 0.08, vel=0.2), rattle(0.25, 22, 2600, 0.25))
    if k == "whip": return sweep(0.3, 500, 3200, 0.8, 0.45, 0.45)
    if k == "whoosh_up": return sweep(0.7, 300, 3600, 0.9, 0.75, 0.4)
    if k == "servo": return motor(0.38, 420 + 60 * i, 760 + 60 * i, 0.22)
    if k == "clash": return S(metal(620, 0.7, 0.22, vel=0.55), metal(655, 0.6, 0.18, vel=0.45), hp(noise(int(0.25 * SR)), 2000) * dec(int(0.25 * SR), 0.05) * 0.5)
    if k == "done": return blip(mtof([81, 84, 88][i % 3]), 0.25, 0.32)
    if k == "power": return S(click(1800, 0.35), thud(110, 0.06, 0.3, 0.2), pluck(mtof(POWER[i % 7]), 1.2, 0.55, 0.8))
    if k == "sign": return S(wood(0.9, 120), 0.5 * rattle(0.3, 30, 4200, 0.2))
    if k == "unroll": return S(sweep(0.6, 700, 4800, 0.8, 0.3, 0.3), rattle(0.5, 40, 5200, 0.12))
    if k == "paper": return S(paper(0.45), sweep(0.25, 1500, 5000, 0.8, 0.4, 0.15))
    if k == "press": return S(thud(60, 0.14, 0.7), sweep(0.35, 2500, 900, 0.8, 0.2, 0.15))
    if k == "print": return rattle(0.45, 34, 2200, 0.3)
    if k == "stamp": return S(thud(95, 0.07, 0.65, 0.25), lp(noise(int(0.08 * SR)), 900) * dec(int(0.08 * SR), 0.02) * 0.4)
    if k == "status": return blip(mtof(81), 0.18, 0.3)
    if k == "door": return S(sweep(0.5, 2200, 700, 0.8, 0.3, 0.25), np.pad(click(1500, 0.35), (int(0.45 * SR), 0)))
    if k == "file": return S(click(2200 + 140 * i, 0.4), 0.6 * thud(220, 0.02, 0.2, 0.06))
    if k == "deny": return np.concatenate([fade(lp(np.sign(np.sin(2 * np.pi * f * T(int(0.16 * SR)))), 1800) * 0.25, 0.003, 0.02) for f in (164.8, 130.8)])
    if k == "tests": return rattle(1.0, 16, 3200, 0.28, accel=1.6)
    if k == "shutter": return S(click(4200, 0.5), np.pad(hp(noise(int(0.05 * SR)), 3000) * 0.3, (int(0.02 * SR), 0)), np.pad(click(3000, 0.4), (int(0.07 * SR), 0)))
    if k == "pass": return S(bell(mtof(81), 1.2, 0.3), np.pad(bell(mtof(88), 1.4, 0.3), (int(0.11 * SR), 0)))
    if k == "stamp_merge": return S(thud(85, 0.09, 0.8, 0.3), np.pad(S(bell(mtof(86), 1.4, 0.28), bell(mtof(93), 1.2, 0.18)), (int(0.05 * SR), 0)))
    if k == "air": return hp(noise(int(0.6 * SR)), 2500) * dec(int(0.6 * SR), 0.18, 0.02) * 0.3
    if k == "land": return S(thud(75, 0.12, 0.7), bell(mtof(74), 1.0, 0.18))
    if k == "chime": return sample("fs-349504-triangle-open-04.ogg", 0, 2.2, 0.35)
    if k == "rewind": return sample("fs-339521-vhs-rewind-forward-and-eject.ogg", 0, 1.15, 0.6)
    if k == "count0": return rattle(0.95, 18, 2800, 0.3, accel=2.0)
    if k == "tick": return S(click(2000, 0.5), blip(mtof(76), 0.12, 0.2))
    if k == "chute": return S(sweep(0.55, 300, 1400, 0.9, 0.6, 0.35), np.pad(wood(0.8, 95), (int(0.5 * SR), 0)))
    if k == "ff": return S(motor(1.2, 900, 2400, 0.12), rattle(1.2, 44, 3600, 0.12))
    if k == "printer": return rattle(0.9, 30, 2400, 0.3)
    if k == "pin": return S(click(3400, 0.45), thud(260, 0.02, 0.2, 0.06))
    if k == "swell": return z(10)
    if k == "pop": return sample("fs-258269-mouth-pop.ogg", 0, None, 0.6)
    if k == "click": return S(click(2400, 0.5), (blip(mtof(84), 0.2, 0.25) if i == 1 else blip(mtof([76, 79, 81, 83][i % 4]), 0.14, 0.18)))
    raise KeyError(k)


SFX_GAIN = {"andon": 0.0, "swell": 0.0}
sfxL, sfxR, hitL, hitR = z(), z(), z(), z()
for e in EV:
    k, t, i = e["k"], e["t"], e.get("i", 0)
    if k == "andon": continue
    x = gen(k, i); pan = {"servo": -0.3, "clash": 0.0, "done": 0.25 * (i - 1), "power": -0.4 + 0.13 * i, "file": 0.3, "stamp": 0.1, "click": -0.2 + 0.13 * i}.get(k, 0.0)
    add(sfxL, x, t, (1 - pan) * 0.7); add(sfxR, x, t, (1 + pan) * 0.7)

# ---------- the two hero hits (never ducked) ----------
drop = S(kick(1.0) * 1.2, thud(41, 0.5, 1.0, 1.6) * 0.9, hp(noise(int(1.6 * SR)), 5000) * dec(int(1.6 * SR), 0.45) * 0.35)
drop = np.tanh(2.2 * drop / np.max(np.abs(drop))) / np.tanh(2.2)          # saturated: more weight at the same peak
add(hitL, drop, G0); add(hitR, drop, G0)
ak = next(e["t"] for e in EV if e["k"] == "andon"); hn = S(horn(), thud(50, 0.35, 0.9, 1.0) * 0.8)
add(hitL, hn, ak, 0.95); add(hitR, hn, ak + 0.004, 0.95)

# ---------- the music ----------
CH = [([62, 65, 69], 38), ([58, 62, 65], 34), ([57, 60, 65], 41), ([55, 60, 64], 36)]   # Dm, Bb, F, C (voicings + bass roots)
def sec(t):
    for name, a, b in (("pre", -9, B["turn"]), ("quiet", B["turn"], G0 - 0.14), ("bed", G0, B["andon"] - 0.12), ("andon", B["andon"] - 0.12, B["kaizen"]),
                       ("kaizen", B["kaizen"], B["thesis"]), ("thesis", B["thesis"], B["cta"] - 0.1), ("cta", B["cta"] - 0.1, 99)):
        if a <= t < b: return name
    return "stop"
mL, mR, low, drm = z(), z(), z(), z()
k0 = int(np.floor((0 - G0) / BEAT)); k1 = int(np.ceil((DUR - G0) / BEAT))
for k in range(k0, k1):
    tb = G0 + k * BEAT
    if tb < 0: continue
    s = sec(tb); bi = (k // 4) % 4; bt = k % 4; notes, root = CH[bi]
    spec_on, wt_on = tb >= B["spec"], tb >= B["wt"]
    if s == "pre":                                                    # hook + pain: a low pulse, darker in the pain
        for h in (0, 0.5): add(low, bass(mtof(38), 0.22, 0.42 if h == 0 else 0.28), tb + h * BEAT)
        add(drm, hat(0.12), tb + 0.5 * BEAT)
        if bt == 0: add(mL, pad([mtof(50), mtof(53), mtof(57)], BAR + 0.2, 0.22, 0.4, 0.4, 900), tb); add(mR, pad([mtof(50), mtof(53), mtof(57)], BAR + 0.2, 0.22, 0.4, 0.4, 900), tb + 0.01)
        if B["pain"] <= tb < B["turn"] and bt == 0: add(mL, pad([mtof(51), mtof(56)], BAR, 0.12, 0.2, 0.3, 1200), tb); add(mR, pad([mtof(51), mtof(56)], BAR, 0.12, 0.2, 0.3, 1200), tb)
    elif s in ("bed", "cta", "kaizen"):
        thin = B["insp"] <= tb < B["insp_end"]
        if bt == 0:
            for j, m in enumerate(notes):
                add(mL, epiano(mtof(m), BAR * 0.95, 0.42), tb + 0.008 * j); add(mR, epiano(mtof(m), BAR * 0.95, 0.42), tb + 0.008 * j + 0.006)
        for h, v in ((0, 0.9), (1.5, 0.55), (2.5, 0.7), (3.5, 0.45)):
            if bt == int(h): add(low, bass(mtof(root), 0.42 * BEAT * 2, v * 0.75), tb + (h - int(h)) * BEAT)
        if bt in (0, 2): add(drm, kick(0.85 if bt == 0 else 0.7), tb)
        if bt in (1, 3) and spec_on and not thin: add(drm, clap(0.45) if B["merge"] <= tb < B["merge_end"] or s == "cta" else snare(0.32), tb)
        for e8 in (0, 0.5): add(drm, hat(0.2 if e8 == 0 else 0.13), tb + e8 * BEAT + (0.06 * BEAT if e8 else 0))
        if wt_on:                                                      # the arp: 8ths, 16ths in the kaizen fast-forward
            steps = 4 if s == "kaizen" else 2; arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
            for q in range(steps):
                m = arp[(bt * steps + q) % 4]; g = 0.22 if not thin else 0.14
                x = pluck(mtof(m), 0.32, g, 1.2); pn = 0.35 if q % 2 else -0.35; tt = tb + q * BEAT / steps
                add(mL, x, tt, 1 - pn); add(mR, x, tt + 0.003, 1 + pn)
        if (B["merge"] <= tb < B["merge_end"] or s == "cta") and bi % 2 == 1:   # a 4-note answer in the merge and the CTA
            m = [74, 77, 81, 79][bt]; add(mL, epiano(mtof(m), 0.6, 0.22), tb + 0.5 * BEAT); add(mR, epiano(mtof(m), 0.6, 0.22), tb + 0.5 * BEAT + 0.01)
    elif s == "andon":                                                # the bed is gone: a drone and a nervous pulse
        if tb > B["andon"] + 0.9:
            for h in (0, 0.5): add(low, bass(mtof(38), 0.16, 0.38 if h == 0 else 0.24), tb + h * BEAT)
            if bt == 0: add(drm, hat(0.1, True), tb)
    elif s == "thesis":                                               # drums out; the line resolves to F major
        if bt == 0:
            ch = [65, 69, 72] if bi % 2 == 0 else [62, 65, 70]
            add(mL, pad([mtof(m) for m in ch], BAR + 0.6, 0.5, 0.5, 0.8, 1800), tb); add(mR, pad([mtof(m) for m in ch], BAR + 0.6, 0.5, 0.5, 0.8, 1800), tb + 0.012)
            add(low, bass(mtof(41 if bi % 2 == 0 else 34), BAR * 0.9, 0.6), tb)
        add(drm, hat(0.1), tb + 0.5 * BEAT)
# drone under the andon (added after the gate below)
a0, a1 = B["andon"] + 0.6, B["kaizen"]; dr = pad([mtof(38), mtof(45), mtof(50)], a1 - a0 + 0.4, 0.55, 0.9, 0.5, 600)
# the power-on riser into the drop, cut 140 ms early (the stop)
r0, r1 = B["t_fark"], G0 - 0.14; rs = S(sweep(r1 - r0, 200, 5200, 0.6, 0.97, 0.5), pad([mtof(50), mtof(57), mtof(62)], r1 - r0, 0.35, (r1 - r0) * 0.9, 0.02, 2600))
rs[-int(0.005 * SR):] *= np.linspace(1, 0, int(0.005 * SR)); add(mL, rs, r0); add(mR, rs, r0)
# the thesis swell into the CTA
s0, s1 = B["th_agents"], B["cta"] - 0.1; sw = sweep(s1 - s0, 300, 4200, 0.7, 0.92, 0.25); add(mL, sw, s0); add(mR, sw, s0)
# the end: one small chord, let it ring out
end = B["presses"][-1] + 0.15
for j, m in enumerate([62, 65, 69, 74]): add(mL, epiano(mtof(m), 1.6, 0.3), end + 0.02 * j); add(mR, epiano(mtof(m), 1.6, 0.3), end + 0.02 * j + 0.006)

# gate the bed's sections: the quiet under "Model wahi hai.", the tape stop into the andon; then a room reverb on the music bus
q0, q1 = int(B["turn"] * SR), int((B["t_fark"] - 0.05) * SR); fq = int(0.25 * SR)
for buf in (mL, mR, low, drm):
    buf[q0 - fq:q0] *= np.linspace(1, 0, fq); buf[q0:q1] = 0
i0, i1 = int((B["andon"] - 0.12) * SR), int((B["andon"] + 0.18) * SR); j = int((B["kaizen"] - 0.05) * SR)
for buf in (mL, mR, low, drm):
    buf[i0:i1] *= np.linspace(1, 0, i1 - i0) ** 2                    # the bed bends down and dies in 0.3 s
mL[i1:j] = 0; mR[i1:j] = 0; drm[i1:i1 + int(0.6 * SR)] = 0           # no chord tails inside the andon
add(mL, dr, a0); add(mR, dr, a0 + 0.01)
# room tone under the quiet "Model wahi hai." pause: a breath, never digital zero
qn = q1 - q0 + fq; rt = lp(noise(qn), 500) * 0.07 + 0.022 * np.sin(2 * np.pi * 73.4 * T(qn)); rt *= np.minimum(1, np.minimum(T(qn), T(qn)[::-1]) / 0.08)
mL[q0 - fq // 2:q0 - fq // 2 + qn] += rt; mR[q0 - fq // 2:q0 - fq // 2 + qn] += rt[::-1] * 0.9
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
# room tone from frame 0 (the first tick is at 70 ms): the film never opens on digital zero
h0 = int(0.22 * SR); rt0 = (lp(noise(h0), 500) * 0.07 + 0.022 * np.sin(2 * np.pi * 73.4 * T(h0))) * np.minimum(1, T(h0)[::-1] / 0.12)
musL[:h0] += rt0; musR[:h0] += rt0 * 0.9


def write(name, L, R, peak=0.9):
    y = np.stack([L, R], 1); m = np.max(np.abs(y)) + 1e-9; sf.write(str(ROOT / "audio" / name), y / m * peak, SR, subtype="PCM_16"); return m
write("music.wav", musL, musR); write("sfx.wav", sfxL, sfxR); write("hits.wav", hitL, hitR)
print(f"music/sfx/hits written, {DUR:.2f} s, {len(EV)} events; drop at {G0:.3f}, andon horn at {ak:.3f}")
