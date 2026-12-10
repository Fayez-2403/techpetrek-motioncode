"""Feed ka Muqabla mix: an original qawwali (harmonium in Kafi with two detuned reeds, a dholak keherwa at 100 BPM, a clapping
party, a mehfil crowd's waah), the refrains sung by a chorus stacked from the leads' own lines, a stop-time before the superstar,
SFX from the picture's events (film.shots.events()), the voice on top, music ducked under it, -14 LUFS / TP -3.5.

    python scripts/audio/mix_reel.py
"""
import json, pathlib, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from scipy.ndimage import uniform_filter1d
from scipy.signal import fftconvolve

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from film import shots as SH                      # noqa: E402
from film.engine import S, E, P, Wd, TOTAL, LINES, SUFFIX     # noqa: E402

SR = 44100
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(42)


def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)


def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    k = int(a * SR)
    if k:
        e[:k] *= np.linspace(0, 1, k)
    return e


def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[:j - i] * g


def tone(f, dur, d=0.3, a=0.002):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, a, d)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def sweep(f0, f1, dur, d=None, shape="sine"):
    n = int(dur * SR)
    f = np.geomspace(f0, f1, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    w = np.sin(ph) if shape == "sine" else np.sign(np.sin(ph)) * 0.5
    return w * (env(n, 0.005, d) if d else np.sin(np.pi * np.linspace(0, 1, n)))


mf = lambda m: 440 * 2 ** ((m - 69) / 12)


# ---------------- instruments ----------------
def tuba(m, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mf(m)
    w = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.2 for k in range(1, 7))
    a = np.minimum(1, t / 0.025) * np.exp(-t / (dur * 0.7))
    return lp(w * a, 900) * 0.5


def pizz(m, d=0.16):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = mf(m)
    w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return w * env(n, 0.001, d) * 0.4


def reed(m, dur, vib=5.2):
    """Harmonium: odd-heavy reed tone, slow attack, slight vibrato."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mf(m) * (1 + 0.004 * np.sin(2 * np.pi * vib * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    w = np.sin(ph) + 0.5 * np.sin(3 * ph) + 0.3 * np.sin(5 * ph) + 0.18 * np.sin(2 * ph)
    a = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.12)
    return lp(w * a, 3200) * 0.22


def glock(m):
    return sum(tone(mf(m) * k, 1.2, d, 0.001) * g for k, d, g in ((1, 0.8, 0.5), (2.76, 0.3, 0.2), (5.4, 0.12, 0.08)))


def dhol_low():
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    f = 120 * np.exp(-t * 9) + 70
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.16) * 0.9


def dhol_high():
    return add(bp(noise(0.08), 900, 3500) * env(int(0.08 * SR), 0.0005, 0.02) * 0.7, tone(420, 0.1, 0.04) * 0.3)


def add(*xs):
    o = np.zeros(max(len(x) for x in xs))
    for x in xs:
        o[:len(x)] += x
    return o


def chug():
    return hp(noise(0.12), 1800) * env(int(0.12 * SR), 0.004, 0.04) * 0.35


# ---------------- SFX ----------------
def whoosh(d=0.3):
    n = int(d * SR)
    x = noise(d)
    out = np.zeros(n)
    for i in range(0, n, 512):
        f = 500 + 3000 * i / n
        seg = x[i:i + 1024]
        out[i:i + len(seg)] += bp(seg, f, f * 1.8)[:len(out[i:i + len(seg)])] * 0.5
    return out * np.sin(np.pi * np.linspace(0, 1, n)) * 1.4


def slap():
    return add(bp(noise(0.06), 600, 5000) * env(int(0.06 * SR), 0.0003, 0.015) * 1.6, tone(140, 0.2, 0.05) * 0.9)


def stamp():
    return add(tone(70, 0.35, 0.09) * 1.3, bp(noise(0.08), 300, 3000) * env(int(0.08 * SR), 0.0005, 0.02) * 1.2)


def clunk():
    return add(tone(95, 0.5, 0.14) * 1.2, bp(noise(0.1), 400, 2500) * env(int(0.1 * SR), 0.0005, 0.03),
               tone(620, 0.4, 0.12) * 0.3, tone(930, 0.3, 0.08) * 0.2)


def click():
    return add(bp(noise(0.02), 2000, 8000) * env(int(0.02 * SR), 0.0002, 0.004), tone(1800, 0.06, 0.015) * 0.3)


def boing():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 200 + 130 * np.sin(2 * np.pi * 10 * t) * np.exp(-t * 5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.3) * 0.7


def spring_fx():
    return add(boing() * 0.8, sweep(300, 1400, 0.25, 0.12) * 0.4, tone(1046, 0.4, 0.2) * 0.3)


def bell(f=1046.5):
    return add(*[tone(f * m, 1.6, d, 0.001) * g for m, d, g in [(1, 0.9, 0.6), (2.76, 0.45, 0.25), (5.4, 0.2, 0.12)]])


def scratch(d=0.8):
    n = int(d * SR)
    x = bp(noise(d), 2500, 7500) * 0.35
    a = 0.5 + 0.5 * np.sin(2 * np.pi * 11 * np.arange(n) / SR) ** 2
    return x * a * np.minimum(1, (d - np.arange(n) / SR) / 0.1)


def crowd(d=1.2, rise=True):
    n = int(d * SR)
    x = sum(bp(noise(d), 200 + 140 * k, 600 + 200 * k) for k in range(4)) * 0.25
    a = np.linspace(0.2, 1, n) if rise else np.sin(np.pi * np.linspace(0, 1, n))
    return x * a


def rewind_fx(d=0.7):
    return add(sweep(1800, 200, d, None, "square") * 0.25, hp(noise(d), 2000) * np.linspace(1, 0.2, int(d * SR)) * 0.25)


def tick_fast(d=1.4):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.07)):
        put(o, bp(noise(0.02), 3000, 7000) * env(int(0.02 * SR), 0.0003, 0.005), i * 0.07, 0.8)
    return o


def train_whistle(d=1.1):
    n = int(d * SR)
    t = np.arange(n) / SR
    a = np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.3)
    w = sum(np.sin(2 * np.pi * f * t * (1 - 0.01 * t)) for f in (587, 740, 880)) / 3
    return (w + 0.15 * bp(noise(d), 500, 3000)[:n]) * a * 0.5


def chugging(d=3.0):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.25)):
        put(o, chug(), i * 0.25 * (1 - 0.004 * i), 1.0 if i % 2 == 0 else 0.6)
    return o


def sand(d=2.5):
    n = int(d * SR)
    return hp(noise(d), 4000) * 0.15 * np.minimum(1, np.arange(n) / SR / 0.2) * np.minimum(1, (d - np.arange(n) / SR) / 0.2)


def teleprinter(d=1.0):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.055)):
        put(o, add(bp(noise(0.02), 1500, 5000) * env(int(0.02 * SR), 0.0003, 0.006), tone(160, 0.03, 0.01) * 0.4), i * 0.055, 0.9)
    return o


def snore(d=1.6):
    n = int(d * SR)
    t = np.arange(n) / SR
    return lp(noise(d), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t)) ** 2 * 0.5


def slide_whistle(d=0.55):
    return sweep(1500, 420, d, None) * 0.4


def slurp():
    return bp(noise(0.5), 600, 2500) * np.sin(np.pi * np.linspace(0, 1, int(0.5 * SR))) ** 2 * 0.5


def gallop(d=1.6):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.36)):
        for k, dt in enumerate((0, 0.09, 0.17)):
            put(o, add(tone(260 - k * 30, 0.06, 0.02) * 0.6, bp(noise(0.03), 800, 3000) * env(int(0.03 * SR), 0.0003, 0.008)), i * 0.36 + dt)
    return o



def morse(d=1.0, f=820):
    """A dot-dash beep phrase (the reel's signature)."""
    o = np.zeros(int(d * SR))
    pat = [0.06, 0.18, 0.06, 0.06, 0.18, 0.18, 0.06]
    x = 0.0
    for L in pat:
        n = int(L * SR)
        tt = np.arange(n) / SR
        put(o, np.sin(2 * np.pi * f * tt) * np.minimum(1, np.minimum(tt, L - tt) / 0.005) * 0.5, x)
        x += L + 0.06
        if x > d:
            break
    return o


def thunder(d=1.8):
    n = int(d * SR)
    t_ = np.arange(n) / SR
    rumble = lp(noise(d), 220) * np.exp(-t_ / 0.7) * 2.2
    crack = hp(noise(0.2), 1500) * env(int(0.2 * SR), 0.001, 0.05) * 1.2
    return add(rumble, crack)


def snap_fx():
    n = int(0.5 * SR)
    t_ = np.arange(n) / SR
    tw = np.sin(2 * np.pi * (900 * np.exp(-t_ * 6) + 120) * t_) * env(n, 0.001, 0.12) * 0.6
    return add(tw, bp(noise(0.08), 1000, 6000) * env(int(0.08 * SR), 0.0003, 0.02) * 1.3)


def cash():
    o = np.zeros(int(0.6 * SR))
    for i, f in enumerate((2637, 3136, 2794, 3520, 2960)):
        put(o, tone(f, 0.18, 0.05, 0.001) * 0.3, 0.04 * i + 0.01 * (i % 2))
    return add(o, bp(noise(0.3), 2500, 7000)[:len(o)] * 0.1)



def chimta(n=1.0):
    """One chimta jingle: a bright metallic shimmer."""
    return add(*[tone(f, 0.12, 0.05, 0.001) * 0.18 for f in (3520, 4186, 4699, 5274)], hp(noise(0.08), 6000) * env(int(0.08 * SR), 0.0003, 0.03) * 0.5)


def chimta_roll(d=0.9):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.09)):
        put(o, chimta(), i * 0.09, 0.6 + 0.4 * (i % 2))
    return o


def taali():
    return add(bp(noise(0.06), 900, 3500) * env(int(0.06 * SR), 0.0003, 0.02) * 1.2, bp(noise(0.05), 1500, 5000) * env(int(0.05 * SR), 0.0003, 0.015) * 0.6)


def projector(d=2.4):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.042)):
        put(o, bp(noise(0.02), 1200, 5000) * env(int(0.02 * SR), 0.0002, 0.006), i * 0.042, 0.35 + 0.15 * (i % 3 == 0))
    return add(o, lp(noise(d), 180) * 0.15)


def ooh(d=1.2):
    n = int(d * SR)
    t_ = np.arange(n) / SR
    f = 220 + 60 * np.sin(np.pi * t_ / d)
    v = sum(np.sin(2 * np.pi * f * k * t_ + k) / k for k in range(1, 5))
    return lp(v + 0.3 * bp(noise(d), 300, 1500)[:n], 1500) * np.sin(np.pi * t_ / d) ** 2 * 0.35


FX = {"cut_tick": lambda: add(pizz(74, 0.07) * 1.4, bp(noise(0.025), 1500, 6000) * env(int(0.025 * SR), 0.0002, 0.005) * 1.4, tone(160, 0.08, 0.025) * 0.8),
      "whip_hit": lambda: add(tone(90, 0.25, 0.06) * 1.2, bp(noise(0.04), 800, 5000) * env(int(0.04 * SR), 0.0002, 0.01) * 1.2),
      "whoosh": whoosh, "slide": lambda: whoosh(0.35) * 0.7, "slap": slap, "stamp": stamp,
      "tuba_hit": lambda: add(tuba(38, 0.6) * 1.6, tuba(50, 0.5)), "glint": lambda: tone(2637, 0.4, 0.15) * 0.4,
      "steps": lambda: add(*[np.pad(tone(110, 0.08, 0.03), (int(i * 0.16 * SR), 0)) for i in range(3)]),
      "book": lambda: bp(noise(0.25), 400, 3000) * np.sin(np.pi * np.linspace(0, 1, int(0.25 * SR))) * 0.6,
      "shock_sting": lambda: add(reed(74, 0.6) * 2, reed(78, 0.6) * 1.6, reed(81, 0.6) * 1.4, tuba(38, 0.6)),
      "rewind": rewind_fx, "clock_bell": lambda: bell(880), "crowd_roar": lambda: crowd(1.2),
      "nib_hit": lambda: add(stamp() * 1.2, slap(), tone(55, 0.5, 0.2) * 0.8), "scratch": scratch,
      "crowd_cheer": lambda: crowd(1.6, rise=False), "gallop": gallop, "clunk": clunk,
      "tap": lambda: add(tone(300, 0.08, 0.03), click()), "click": click, "boing": boing, "slide_whistle": slide_whistle,
      "slurp": slurp, "tick_fast": tick_fast, "train_whistle": train_whistle, "chug": chugging, "sand": sand,
      "spring": spring_fx, "teleprinter": teleprinter, "marker": lambda: scratch(0.25),
      "beep": lambda: add(tone(1320, 0.12, 0.08), np.pad(tone(1320, 0.12, 0.08), (int(0.18 * SR), 0))),
      "pop": lambda: add(tone(880, 0.12, 0.05) * 0.7, tone(1320, 0.08, 0.03) * 0.3), "snore": snore,
      "flip": lambda: bp(noise(0.18), 900, 5000) * np.sin(np.pi * np.linspace(0, 1, int(0.18 * SR))) * 0.8,
      "morse": lambda: morse(1.0), "thunder": thunder, "snap": snap_fx, "ticker": lambda: tick_fast(0.6),
      "drawer": lambda: bp(noise(0.35), 300, 1800) * np.sin(np.pi * np.linspace(0, 1, int(0.35 * SR))) * 0.7,
      "cash": cash, "deflate": lambda: add(sweep(400, 120, 0.6, None) * 0.4, hp(noise(0.6), 2000) * np.linspace(0.4, 0, int(0.6 * SR))),
      "key_chime": lambda: add(bell(1046.5), np.pad(bell(1318.5), (int(0.09 * SR), 0)) * 0.8, np.pad(bell(1568), (int(0.18 * SR), 0)) * 0.6),
      "success": lambda: add(tone(1046.5, 0.25, 0.1) * 0.6, np.pad(tone(1568, 0.4, 0.2) * 0.6, (int(0.12 * SR), 0))),
      "chimta": lambda: chimta_roll(0.9), "projector": lambda: projector(2.4), "iris": lambda: sweep(300, 1400, 0.35, None) * 0.3,
      "thunder_soft": lambda: thunder(1.2) * 0.5, "van": lambda: add(tone(392, 0.18, 0.1), np.pad(tone(330, 0.22, 0.12), (int(0.2 * SR), 0))) * 0.6,
      "snip": lambda: add(bp(noise(0.06), 2500, 9000) * env(int(0.06 * SR), 0.0002, 0.012) * 1.6, tone(1800, 0.05, 0.02) * 0.3),
      "ooh": lambda: ooh(1.2),
      "brand_sting": lambda: add(glock(93) * 0.6, np.pad(glock(97), (int(0.08 * SR), 0)) * 0.5),   # high only: never on the words
      "brand_tail": lambda: add(glock(81), np.pad(glock(85), (int(0.08 * SR), 0)), reed(62, 1.4) * 1.2, reed(66, 1.4), tuba(38, 1.2))}


# ================= Feed ka Muqabla: qawwali instruments + extra SFX =================
def harm(m, dur, vib=5.0, att=0.06):
    """Harmonium: two reed banks a few cents apart (the beating), a bellows swell, odd-heavy reed tone."""
    n = int(dur * SR)
    t_ = np.arange(n) / SR
    out = np.zeros(n)
    for det, g in ((0.0, 1.0), (0.0035, 0.7)):
        f = mf(m) * (1 + det) * (1 + 0.002 * np.sin(2 * np.pi * vib * t_))
        ph = 2 * np.pi * np.cumsum(f) / SR
        out += g * (np.sin(ph) + 0.55 * np.sin(3 * ph) + 0.32 * np.sin(5 * ph) + 0.2 * np.sin(2 * ph) + 0.12 * np.sin(7 * ph))
    a = np.minimum(1, t_ / att) * np.minimum(1, np.maximum(0, dur - t_) / 0.1) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.7 * t_))
    return lp(out * a, 3600) * 0.16


def dha():
    return add(dhol_low() * 1.0, dhol_high() * 0.5)


def ge():
    n = int(0.35 * SR)
    t_ = np.arange(n) / SR
    f = 95 * np.exp(-t_ * 5) + 62
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.2) * 0.8


def na():
    return add(bp(noise(0.06), 1500, 5000) * env(int(0.06 * SR), 0.0003, 0.016) * 0.8, tone(620, 0.12, 0.05) * 0.35)


def group_clap(k=0, size=6):
    """A party of clappers: several claps a few ms apart, each its own colour."""
    o = np.zeros(int(0.12 * SR))
    r = np.random.default_rng(500 + k)
    for i in range(size):
        lo = r.uniform(700, 1300)
        c = bp(noise(0.05), lo, lo * 3.2) * env(int(0.05 * SR), 0.0003, r.uniform(0.012, 0.022))
        put(o, c, r.uniform(0, 0.014), r.uniform(0.6, 1.0))
    return o


def wah_crowd(d=0.9, n_=7, seed=0):
    """A mehfil's 'waaah!': several voices, an 'aa' vowel (formants ~750/1200 Hz) gliding down."""
    o = np.zeros(int(d * SR))
    r = np.random.default_rng(900 + seed)
    for i in range(n_):
        n = int(r.uniform(0.45, d) * SR)
        t_ = np.arange(n) / SR
        f0 = r.uniform(130, 240) * (1.08 - 0.16 * t_ / (n / SR))
        ph = 2 * np.pi * np.cumsum(f0) / SR
        saw = sum(np.sin(k * ph) / k for k in range(1, 18))
        v = bp(saw, 600, 900) * 1.2 + bp(saw, 1050, 1400) * 0.7 + bp(saw, 2300, 2800) * 0.25
        a = np.minimum(1, t_ / 0.05) * np.exp(-np.maximum(0, t_ - 0.12) / 0.3)
        put(o, v * a * 0.5, r.uniform(0, 0.12), r.uniform(0.6, 1.0))
    return o + bp(noise(d), 300, 2000) * np.linspace(0.3, 0, int(d * SR)) * 0.15


def flutter(d=0.8):
    o = np.zeros(int(d * SR))
    r = np.random.default_rng(31)
    for i in range(int(d / 0.018)):
        put(o, bp(noise(0.02), 800, 4000) * env(int(0.02 * SR), 0.0003, 0.006), i * 0.018 + r.uniform(0, 0.01), r.uniform(0.3, 1.0))
    return o * np.linspace(1, 0.3, len(o))


def whirr(d=1.4):
    n = int(d * SR)
    t_ = np.arange(n) / SR
    w = np.sin(2 * np.pi * (300 + 40 * np.sin(2 * np.pi * 9 * t_)) * t_) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t_))
    return lp(w + 0.3 * bp(noise(d), 1000, 3000), 2500) * np.minimum(1, t_ / 0.1) * np.minimum(1, (d - t_) / 0.3) * 0.35


def feather():
    return bp(noise(0.5), 1500, 6000) * np.sin(np.pi * np.linspace(0, 1, int(0.5 * SR))) ** 2 * 0.5


def steps_run(d=1.6):
    o = np.zeros(int(d * SR))
    for i in range(int(d / 0.13)):
        put(o, add(tone(140, 0.06, 0.02) * 0.7, bp(noise(0.03), 600, 2500) * env(int(0.03 * SR), 0.0003, 0.01) * 0.6), i * 0.13)
    return o


FX.update({
    "harm_hit": lambda: add(harm(62, 1.2, att=0.01) * 2.2, harm(69, 1.2, att=0.01) * 1.6, harm(74, 1.2, att=0.01) * 1.4, dha() * 1.2),
    "flutter": lambda: flutter(0.8), "wah": lambda: wah_crowd(0.9, 8, 1), "wah_short": lambda: wah_crowd(0.6, 4, 2) * 0.7,
    "whirr": lambda: whirr(1.4), "feather": feather, "steps_run": lambda: steps_run(1.6),
    "clasp": lambda: add(group_clap(9, 10) * 1.6, harm(62, 0.9, att=0.01) * 1.6, harm(66, 0.9, att=0.01) * 1.2, harm(69, 0.9, att=0.01), dha()),
    "brand_sting": lambda: add(glock(93) * 0.6, np.pad(glock(97), (int(0.08 * SR), 0)) * 0.5),
    "open_hit": lambda: add(dha() * 1.3, group_clap(2, 9) * 0.9),
    "cut_clap": lambda: add(group_clap(3, 6), na() * 0.6),
})

ev = SH.events()
(ROOT / "film" / f"events{SUFFIX}.json").write_text(json.dumps([{"t": round(t, 3), "sfx": n, "gain": g} for t, n, g in ev], indent=1))
sfx = np.zeros(N)
for t, n, g in ev:
    put(sfx, FX[n](), t, g)

BED = ROOT / f"public/audio/song_bed{SUFFIX}.wav"
_q3_pre = -0.2 if "g_maango" in LINES else -0.35            # v3: Maango's sung verse ends just before q3
t_stop0, t_stop1 = S("q3", _q3_pre), Wd("q3", 1, 1)
t_hit = P("q3", 2)
SA = 62
BPM = 100
BEAT = 60 / BPM
mus = np.zeros(N)
claps = np.zeros(N)
if not BED.exists():
    # ---------------- score: an original qawwali, 100 BPM keherwa from t = 0 (new lines snap to this grid) ----------------
    BPM = 100
    BEAT = 60 / BPM
    mus = np.zeros(N)
    claps = np.zeros(N)
    # Kafi (D): Sa Re ga Ma Pa Dha ni Sa' = D E F G A B C D
    SA = 62
    KAF = {"S": 0, "R": 2, "g": 3, "M": 5, "P": 7, "D": 9, "n": 10, "S'": 12, "R'": 14, "g'": 15}
    mel_bhejo = ["S", "R", "g", "M", "P", "M", "g", "R", "S", "R", "g", "R", "S", "n", "S", "S"]        # low, proud
    mel_maango = ["P", "D", "n", "S'", "R'", "S'", "n", "D", "P", "M", "P", "D", "P", "M", "g", "R"]   # higher, a reply
    mel_milan = ["S'", "n", "D", "P", "M", "P", "D", "n", "S'", "R'", "S'", "n", "D", "P", "M", "P"]
    sec = [("alaap", 0.0, S("h2", -0.25)), ("bhejo", S("h2", -0.25), S("q1", -0.2)), ("maango", S("q1", -0.2), t_stop0),
           ("stop", t_stop0, t_stop1), ("riser", t_stop1, t_hit), ("taunt", t_hit, S("j1", -0.2)), ("scale", S("j1", -0.2), S("j2", -0.2)),
           ("milan", S("j2", -0.2), P("cta", 2, -0.1)), ("end", P("cta", 2, -0.1), TOTAL + 1)]
    TEK = [(S(i, -0.05), E(i, 0.1)) for i in ("p_tek", "q_tek", "u_l")]


    def section(t):
        for name, a, b in sec:
            if a <= t < b:
                return name
        return "end"


    # alaap: a free harmonium phrase over the hook (no drums), the drone under it
    for k, (nt, a, d) in enumerate((("S", 0.0, 1.2), ("R", 1.2, 0.5), ("g", 1.7, 0.9), ("M", 2.6, 0.5), ("P", 3.1, 1.4), ("M", 4.5, 0.4), ("g", 4.9, 0.85))):
        put(mus, harm(SA + 12 + KAF[nt], d + 0.15), a, 0.55)
    put(mus, harm(SA - 12, S("h2", -0.25) + 0.3, att=0.3), 0.0, 0.45)
    put(mus, harm(SA - 5, S("h2", -0.25) + 0.3, att=0.3), 0.0, 0.3)
    # keherwa: dha ge na ti | na ka dhi na  (8 beats), plus 8th-note drive and fills
    KEH = ["dha", "ge", "na", "ti", "na", "ka", "dhi", "na"]
    STARTS = [LINES[i]["start"] for i in LINES]            # no clap on a line's first consonant
    nb = int(TOTAL / BEAT) + 2
    for k in range(nb):
        t = k * BEAT
        nm = section(t)
        if t >= TOTAL - 0.1 or nm in ("alaap",):
            continue
        if nm == "stop":
            continue
        if nm == "riser":
            continue
        bol = KEH[k % 8]
        soft = 0.55 if nm == "scale" else 1.0
        if bol in ("dha", "dhi"):
            put(mus, dha(), t, 0.75 * soft)
        elif bol == "ge":
            put(mus, ge(), t, 0.6 * soft)
        elif bol in ("na", "ti"):
            put(mus, na(), t, 0.5 * soft)
        else:
            put(mus, slap(), t, 0.25 * soft)
        if nm != "scale":
            put(mus, na(), t + BEAT / 2, 0.28)
            if k % 16 == 15:
                for r_ in range(4):
                    put(mus, na(), t + r_ * BEAT / 4, 0.35)
        # taali: the party claps on every beat; louder (and doubled) on the refrains and in the milan
        tek = any(a <= t < b for a, b in TEK)
        if nm != "scale" and not any(abs(t - s0) < 0.07 for s0 in STARTS):
            g = 0.7 if tek or nm in ("milan", "end") else 0.55
            put(claps, group_clap(k % 7, 8 if g > 0.6 else 5), t, g)
            if nm in ("milan", "end") and k % 2:
                put(claps, group_clap(k % 5 + 3, 4), t + BEAT / 2, 0.35)
        # harmonium: drone per bar + the party's melody on beats
        if k % 4 == 0:
            root = SA if nm in ("bhejo", "taunt", "scale") else SA + 7 if nm == "maango" else SA
            put(mus, harm(root - 12, BEAT * 4 + 0.05, att=0.15), t, 0.45)
            put(mus, harm(root - 5, BEAT * 4 + 0.05, att=0.15), t, 0.3)
        mel = {"bhejo": mel_bhejo, "maango": mel_maango, "taunt": mel_bhejo, "scale": None, "milan": mel_milan, "end": mel_milan}[nm]
        if mel:
            put(mus, harm(SA + 12 + KAF[mel[k % 16]], BEAT * 0.95), t, 0.34 if not tek else 0.42)
        elif k % 2 == 0:
            put(mus, harm(SA + 12 + (KAF["P"] if (k // 2) % 2 else KAF["M"]), BEAT * 1.9), t, 0.22)
    # the stop-time: everything drops; one held high Sa and a riser of claps into the hit
    put(mus, harm(SA + 24, t_hit - t_stop0 + 0.1, att=0.05), t_stop0, 0.32)
    n_r = int((t_hit - t_stop1) / 0.075)
    for i in range(n_r):
        put(claps, group_clap(i % 6, 3 + i // 3), t_stop1 + i * 0.075, 0.25 + 0.6 * i / max(1, n_r))
    put(mus, add(dha() * 1.6, harm(SA, 1.2, att=0.01) * 2.0, harm(SA + 7, 1.2, att=0.01) * 1.4, thunder(1.4) * 0.6), t_hit, 0.9)
    # brand: the drone resolves on Sa under the logo (after the words)
    tb = P("cta", 2, edge="t1") + 0.12
    for m in (SA, SA + 7, SA + 12):
        put(mus, harm(m, TOTAL - tb + 0.3, att=0.05), tb, 0.38)

# ---------------- v2: the SONG (ElevenLabs Music take 3, vocals only where the chorus sings; scripts/audio/song_bed.py) ----------------
if BED.exists():
    b, bsr = sf.read(BED, dtype="float64")
    b = b.mean(1) if b.ndim > 1 else b
    mus = np.zeros(N)
    mus[:min(N, len(b))] = b[:N] * 1.8
    # the stop-time: the song drops away before the superstar's post, a clap riser, and the hit on "31 million inbox"
    sg = np.ones(N)
    i0, i1 = int(t_stop0 * SR), int(t_hit * SR)
    sg[i0:i1] = 0.18
    sg = uniform_filter1d(sg, size=int(0.08 * SR))
    mus *= sg
    claps = np.zeros(N)
    n_r = int((t_hit - t_stop1) / 0.075)
    for i in range(n_r):
        put(claps, group_clap(i % 6, 3 + i // 3), t_stop1 + i * 0.075, 0.25 + 0.6 * i / max(1, n_r))
    put(mus, add(dha() * 1.4, thunder(1.4) * 0.5), t_hit, 0.8)
    if "g_bhejo" in LINES:                          # v3: the song ends ~74 s; a harmonium drone on its home chord (F# minor) to the end
        t_end0 = 73.8
        for mm, gg in ((54, 0.5), (57, 0.32), (61, 0.3), (66, 0.2)):
            put(mus, harm(mm, TOTAL - t_end0 + 0.3, att=0.4), t_end0, gg)
    # the hook before the song enters (its first beat is 2.44 s): a soft harmonium drone in the song's key, G
    for mm, gg in ((55, 0.5), (62, 0.32), (67, 0.18)):
        put(mus, harm(mm, 2.75, att=0.35) * np.r_[np.ones(int(2.3 * SR)), np.linspace(1, 0, int(0.45 * SR) + 1)][:int(2.75 * SR)], 0.0, gg)

# ---------------- the chorus: each refrain stacked from the lead's own line (detuned, delayed copies + a room) ----------------
vo, _ = sf.read(ROOT / f"public/audio/vo{SUFFIX}.wav", dtype="float64")
v = np.zeros(N)
v[:len(vo)] = vo
chorus = np.zeros(N)
from scipy.signal import resample                     # noqa: E402
room = np.random.default_rng(5).standard_normal(int(0.5 * SR)) * np.exp(-np.arange(int(0.5 * SR)) / SR / 0.16)
room = lp(room, 5000) / np.sqrt((room ** 2).sum())
for lid in [i for i in ("p_tek", "q_tek", "u_l", "u_a") if i in LINES and not ("g_bhejo" in LINES and i in ("u_l", "u_a"))]:
    cg = 0.55 if lid in ("u_l", "u_a") else 1.0
    a, b = int(S(lid, -0.03) * SR), int(E(lid, 0.08) * SR)
    seg = v[a:b].copy()
    for k, (ratio, dl, g) in enumerate(((1.006, 0.019, 0.5), (0.994, 0.033, 0.5), (1.011, 0.047, 0.4), (0.989, 0.061, 0.4))):
        c = resample(seg, int(len(seg) / ratio))
        c[:int(0.15 * SR)] *= np.linspace(0, 1, int(0.15 * SR))   # the copies come in after the first consonant
        put(chorus, lp(c, 6000) * g * cg, a / SR + dl)
chorus = fftconvolve(chorus, room, mode="same") * 0.7 + chorus * 0.6

# ---------------- voice, duck, master ----------------
e = np.abs(v)
k = int(0.05 * SR)
e = uniform_filter1d(e, size=max(1, k))
duck = 1 - (0.78 if BED.exists() else 0.55) * np.clip(e / 0.02, 0, 1)
duck = uniform_filter1d(duck, size=int(0.12 * SR))
clear = np.ones(N)                                  # the brand words sit almost dry
clear[int((P("cta", 2, -0.1)) * SR):int((P("cta", 2, edge="t1") + 0.12) * SR)] = 0.15
if BED.exists() and "u_l" in LINES:                  # the usool sits in the song's loudest section: clear it more
    clear[int(S("u_l", -0.12) * SR):int(E("u_l", 0.12) * SR)] = np.minimum(clear[int(S("u_l", -0.12) * SR):int(E("u_l", 0.12) * SR)], 0.4)
clear = uniform_filter1d(clear, size=int(0.08 * SR))
if BED.exists():                                     # carve the song's 1-4 kHz (consonants) while anyone speaks
    act = uniform_filter1d(np.clip(e / 0.02, 0, 1), size=int(0.1 * SR))
    mus = mus - 0.75 * bp(mus, 1000, 4000) * act
duck_c = uniform_filter1d(1 - 0.78 * np.clip(e / 0.02, 0, 1), size=int(0.06 * SR))
mix = v * 1.0 + chorus * 0.38 + mus * duck * clear * 0.55 + claps * duck_c * clear * 0.42 + sfx * clear * 0.32
mix = mix[: int(TOTAL * SR)]
f = int(0.06 * SR)
mix[-f:] *= np.linspace(1, 0, f)
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 3.0) / np.tanh(3.0)
(ROOT / "audio/out").mkdir(parents=True, exist_ok=True)
raw = ROOT / f"audio/out/mix_raw{SUFFIX}.wav"
sf.write(raw, (mix / max(1e-9, np.abs(mix).max()) * 0.9).astype(np.float32), SR, subtype="FLOAT")
out = ROOT / f"public/audio/mix{SUFFIX}.wav"
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(raw), "-af", "lowpass=f=15000,loudnorm=I=-14:TP=-3.5:LRA=11:print_format=json",
                    "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
af = (f"lowpass=f=15000,loudnorm=I=-14:TP=-3.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(raw), "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le",
                str(out)], check=True)
chk = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(out), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True,
                     text=True).stderr
print("mix:", out, "|", [l.strip() for l in chk.splitlines() if l.strip().startswith(("I:", "Peak:"))][-2:], "|", len(ev), "events")
