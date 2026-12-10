"""CAD.EXE original score (NumPy/SciPy, no samples): a drafting-room pulse in A minor, 96 BPM, shaped by the reel's sections
(timeline.json) plus SFX synthesised for every picture event (audio/events.json from window.EVENTS). Writes audio/score_raw.wav.
    python -X utf8 -P scripts/audio/score.py"""
import json, pathlib
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = pathlib.Path(__file__).resolve().parents[2]; SR = 48000
TL = json.loads((ROOT / 'web/public/timeline.json').read_text()); B = TL['beats']; DUR = TL['duration'] + 0.3
EV = json.loads((ROOT / 'audio/events.json').read_text())
N = int(DUR * SR); L = np.zeros(N); Rr = np.zeros(N); rng = np.random.default_rng(7)
t_ = lambda d: np.arange(int(d * SR)) / SR
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], btype='bandpass', fs=SR, output='sos'), x)
lp = lambda x, f: sosfilt(butter(2, f, btype='lowpass', fs=SR, output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f, btype='highpass', fs=SR, output='sos'), x)
def put(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]
    if i < 0 or len(x) == 0: return
    L[i:i + len(x)] += x * g * (1 - max(0, pan)); Rr[i:i + len(x)] += x * g * (1 + min(0, pan))
env = lambda n, a, d: np.minimum(1, np.arange(n) / max(1, a * SR)) * np.exp(-np.arange(n) / (d * SR))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---- sections: level of the groove (0 = pad only, 1 = full)
SEC = [(0, 0.25), (B['turn_s'], 0.45), (B['promise'], 0.6), (B['a1_s'], 1.0), (B['b1_s'], 1.0), (B['c1_s'], 1.0), (B['r1_s'], 0.2), (B['draft'], 0.55), (B['tools_s'], 0.85), (B['cta_s'], 1.0)]
lvl = lambda t: [g for s, g in SEC if t >= s][-1]
BPM = 96; beat = 60 / BPM
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]       # Am F C G
# pad: one chord per bar, slow attack
for k in range(int(DUR / (4 * beat)) + 1):
    t0 = k * 4 * beat; d = 4 * beat + 0.4; tt = t_(d); e = np.minimum(1, tt / 0.6) * np.minimum(1, (d - tt) / 0.5)
    x = sum(np.sin(2 * np.pi * hz(m) * tt + 0.3 * np.sin(2 * np.pi * 0.25 * tt)) + 0.4 * np.sin(2 * np.pi * hz(m + 12) * tt) for m in CH[k % 4])
    put(lp(x * e, 1800) * 0.05, t0, 1.0, (-0.2 if k % 2 else 0.2))
# groove: kick, pencil-tick hats, bass
for k in range(int(DUR / beat) + 1):
    t0 = k * beat; g = lvl(t0)
    if g >= 0.45:
        tt = t_(0.35); put(np.sin(2 * np.pi * (48 + 90 * np.exp(-tt * 28)) * tt) * env(len(tt), 0.002, 0.11) * 0.55, t0, g)
    for h in (0, 0.5):
        tt = t_(0.05); n = hp(rng.standard_normal(len(tt)), 6000) * env(len(tt), 0.0005, 0.012); put(n * 0.10, t0 + h * beat, max(0.35, g) * (0.7 if h else 1), 0.35 if h else -0.25)
    if g >= 0.6 and k % 2 == 0:
        m = CH[(k // 4) % 4][0] - 24; tt = t_(beat * 1.8); put(lp(np.sign(np.sin(2 * np.pi * hz(m) * tt)) * env(len(tt), 0.005, 0.35), 500) * 0.12, t0, g)
# a note per check that passes (melody climbs as the checks add up)
for i, w in enumerate(['ghusa', 'match', 'pass', 'takraav', 'alag']):
    tt = t_(0.9); m = [76, 79, 81, 84, 88][i]; put((np.sin(2 * np.pi * hz(m) * tt) + 0.3 * np.sin(2 * np.pi * hz(m + 12) * tt)) * env(len(tt), 0.003, 0.35) * 0.16, B[w] + 0.02)

# ---- SFX from picture events
def sfx(kind, dur=None):
    if kind == 'marker':   # highlighter squeak: band-passed noise sweep
        tt = t_(0.32); n = rng.standard_normal(len(tt)); return bp(n, 1800, 4200) * np.sin(np.pi * np.minimum(1, tt / 0.32)) * 0.35
    if kind in ('slide', 'whoosh', 'card'):
        d = {'slide': 0.5, 'whoosh': 0.55, 'card': 0.25}[kind]; tt = t_(d); n = rng.standard_normal(len(tt)); return bp(n, 300, 2600) * np.sin(np.pi * tt / d) ** 2 * (0.3 if kind != 'card' else 0.45)
    if kind == 'flip':
        tt = t_(0.4); n = rng.standard_normal(len(tt)); return bp(n, 400, 3000) * (np.sin(np.pi * tt / 0.4) ** 3) * (1 + np.sin(2 * np.pi * 18 * tt)) * 0.25
    if kind in ('clunk', 'drop', 'stamp', 'dim'):
        f, d, g = {'clunk': (170, 0.25, 0.8), 'drop': (110, 0.2, 0.6), 'stamp': (80, 0.45, 1.0), 'dim': (60, 0.5, 0.5)}[kind]; tt = t_(d)
        x = np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt * 30))) * env(len(tt), 0.001, d / 4) + lp(rng.standard_normal(len(tt)), 2500) * env(len(tt), 0.0005, 0.02) * 0.5
        if kind == 'clunk': x += np.sin(2 * np.pi * 1230 * tt) * env(len(tt), 0.001, 0.06) * 0.25
        return x * g
    if kind == 'bolt':
        tt = t_(0.12); return (np.sin(2 * np.pi * 2400 * tt) + 0.6 * np.sin(2 * np.pi * 3710 * tt)) * env(len(tt), 0.0005, 0.025) * 0.4
    if kind in ('tick', 'snap'):
        tt = t_(0.25); m = 93 if kind == 'tick' else 86; return (np.sin(2 * np.pi * hz(m) * tt) + 0.4 * np.sin(2 * np.pi * hz(m + 7) * tt)) * env(len(tt), 0.001, 0.07) * 0.45
    if kind == 'xray':
        tt = t_(0.7); return sum(np.sin(2 * np.pi * hz(m) * tt) for m in (88, 92, 95)) * env(len(tt), 0.08, 0.25) * 0.07
    if kind == 'glass':
        tt = t_(0.6); return (np.sin(2 * np.pi * 2637 * tt) + 0.5 * np.sin(2 * np.pi * 3951 * tt)) * env(len(tt), 0.001, 0.15) * 0.18
    if kind == 'buzz':
        tt = t_(0.32); return lp(np.sign(np.sin(2 * np.pi * 110 * tt)), 1800) * env(len(tt), 0.003, 0.2) * 0.32
    if kind in ('rebuild', 'rise'):
        d = dur or 0.9; tt = t_(d); f = 200 * (6 ** (tt / d)); ph = 2 * np.cumsum(np.pi * f) / SR
        x = np.sin(ph) * 0.25 + bp(rng.standard_normal(len(tt)), 2000, 7000) * 0.12 * (tt / d)
        return x * np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.08) * (0.9 if kind == 'rebuild' else 0.6)
    return None
for e in EV:
    x = sfx(e['sfx'], e.get('dur'))
    if x is not None: put(x, e['t'], e.get('gain', 0.5), float(np.clip(np.sin(e['t'] * 1.7) * 0.3, -0.3, 0.3)))
# ---- the two stops: everything falls away for 130 ms before "तीस" and "पचहत्तर" (the hit is then the loudest moment)
for w in ('tees', 'p75'):
    i0, i1 = int((B[w] - 0.14) * SR), int((B[w] - 0.005) * SR); L[i0:i1] *= 0.12; Rr[i0:i1] *= 0.12
    tt = t_(0.6); boom = np.sin(2 * np.pi * (45 + 60 * np.exp(-tt * 20)) * tt) * env(len(tt), 0.001, 0.22) * 0.9; put(boom, B[w], 1.0)
# fade in / out
f = np.ones(N); f[: int(0.03 * SR)] = np.linspace(0, 1, int(0.03 * SR)); f[-int(0.6 * SR):] = np.linspace(1, 0, int(0.6 * SR))
st = np.stack([L * f, Rr * f], 1); st /= np.max(np.abs(st)) + 1e-9
wavfile.write(ROOT / 'audio/score_raw.wav', SR, (st * 0.9 * 32767).astype(np.int16)); print('audio/score_raw.wav', round(DUR, 2), 's', len(EV), 'events')
