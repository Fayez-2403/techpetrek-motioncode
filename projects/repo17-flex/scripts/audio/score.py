"""The flex score: an ORIGINAL 120 BPM electronic track synthesised in NumPy/SciPy from the same timeline as the picture
(web/public/timeline.json + audio/events.json, which the page exports). Nothing sampled, nothing licensed.

  hook     neon buzz-on, a low hit on frame 0, 17 plucks that climb as the pads light (one per repo), the counter ticks,
           a riser into the dive and a ducked stop before the first downbeat
  run      four-on-the-floor kick, claps, hats, sub bass on Am-F-C-G (one chord per station bar); per station: the pen's
           scribble, a scan sweep, a colour stab whose top note climbs a step per repo, a power-on blip, a whoosh between
  finale   a big riser, a glissando of 17 notes exactly when the gold light passes each station, a hit when the board
           lights, a dive whoosh, a ducked stop, THE drop when the board lands (the loudest moment), pops and clicks for
           Follow / Like / Share / Save and the comment, and a button ending
Writes audio/score_raw.wav (then master: scripts/audio/master.sh or motion-studio master.py).
    python scripts/audio/score.py
"""
import json, pathlib
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
TL = json.loads((ROOT / "web/public/timeline.json").read_text())
EV = json.loads((ROOT / "audio/events.json").read_text())
SR = 44100
DUR = TL["duration"]
N = int(DUR * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(17)
ST, FN, HK = TL["station"], TL["finale"], TL["hook"]
Tst = [ST["first"] + i * ST["step"] for i in range(ST["count"])]
BEAT = 60 / TL["bpm"]


def hz(n):                       # midi note -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR)); n = len(L)
    if i >= n: return
    sig = sig[: n - i] * gain
    if i < 0: sig, i = sig[-i:], 0
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * l * 1.414; R[i:i + len(sig)] += sig * r * 1.414


def tt(d): return np.arange(int(d * SR)) / SR


def filt(x, kind, f, order=2):
    f = np.clip(np.atleast_1d(f), 20, SR / 2 - 100)
    return sosfilt(butter(order, f if len(f) > 1 else f[0], btype=kind, fs=SR, output="sos"), x)


def sweep_noise(d, f0, f1, q_bw=0.5, seed=0):      # band-passed noise whose centre glides f0 -> f1 (chunked)
    x = np.random.default_rng(seed).standard_normal(int(d * SR)); out = np.zeros_like(x); n = 24
    edges = np.linspace(0, len(x), n + 1).astype(int)
    for k in range(n):
        fc = f0 * (f1 / f0) ** (k / (n - 1))
        lo, hi = fc * (1 - q_bw / 2), fc * (1 + q_bw / 2)
        seg = x[max(0, edges[k] - 2000):edges[k + 1]]
        y = filt(seg, "bandpass", [lo, hi])
        out[edges[k]:edges[k + 1]] = y[-(edges[k + 1] - edges[k]):]
    return out


def kick(g=1.0):
    t = tt(0.42); f = 46 + 110 * np.exp(-t * 32)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    s += filt(rng.standard_normal(len(t)), "highpass", 2500) * np.exp(-t * 180) * 0.25
    return np.tanh(s * 1.6) * g


def clap():
    t = tt(0.3); n = filt(rng.standard_normal(len(t)), "bandpass", [900, 2600])
    e = np.zeros_like(t)
    for o in (0, 0.011, 0.022): e += (t >= o) * np.exp(-np.clip(t - o, 0, None) * 160)
    e += (t >= 0.03) * np.exp(-np.clip(t - 0.03, 0, None) * 16) * 0.6
    return n * e * 0.9


def hat(open_=False):
    t = tt(0.25 if open_ else 0.06)
    return filt(rng.standard_normal(len(t)), "highpass", 7000) * np.exp(-t * (14 if open_ else 90)) * 0.5


def saw(f, t, det=0.0):
    ph = (f * (1 + det)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def pluck(n, d=0.5, bright=1.0):
    t = tt(d); f = hz(n)
    s = saw(f, t) * 0.6 + saw(f, t, 0.006) * 0.4
    cut = 600 + 5000 * bright * np.exp(-t * 9)
    out = np.zeros_like(s); y = 0.0                      # one-pole low-pass with a decaying cutoff
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    for k in range(len(s)): y += a[k] * (s[k] - y); out[k] = y
    return out * np.exp(-t * 6) * np.minimum(1, t * 400)


def stab(notes, d=0.6, bright=1.0):
    return sum(pluck(n, d, bright) for n in notes) / len(notes)


def pad(notes, d):
    t = tt(d); s = sum(saw(hz(n), t, dt) for n in notes for dt in (-0.004, 0.0, 0.005)) / (3 * len(notes))
    s = filt(s, "lowpass", 1400, 2)
    a = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.3)
    return s * a


def sub(n, d):
    t = tt(d); return np.sin(2 * np.pi * hz(n) * t) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.02)


def riser(d, f0=300, f1=6000, seed=1):
    s = sweep_noise(d, f0, f1, 0.35, seed); t = tt(d)
    tone = np.sin(2 * np.pi * np.cumsum(110 * (8 ** (t / d))) / SR) * 0.25
    return (s * 1.8 + tone) * (t / d) ** 2


def whoosh(d=0.6, f0=500, f1=3500, seed=2):
    s = sweep_noise(d, f0, f1, 0.6, seed); t = tt(d)
    return s * np.sin(np.pi * t / d) ** 2 * 1.4


def blip(f0, f1, d=0.09):
    t = tt(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR) * np.exp(-t * 30) * np.minimum(1, t * 800)


def boom(g=1.0):
    t = tt(1.4); f = 38 + 70 * np.exp(-t * 9)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    s += filt(rng.standard_normal(len(t)), "lowpass", 900) * np.exp(-t * 6) * 0.5
    return np.tanh(s * 1.4) * g


def scribble(d, seed):
    t = tt(d); r = np.random.default_rng(seed)
    n = filt(r.standard_normal(len(t)), "bandpass", [2500, 7000])
    jit = np.abs(np.sin(2 * np.pi * (11 + 6 * r.random()) * t + r.random() * 6)) ** 3
    return n * jit * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08) * 0.35


# ---------------------------------------------------------------- hook (0 - 5 s)
CH = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]        # Am F C G
ROOTS = [33, 29, 36, 31]
f1, r1 = HK["flash"][1], HK["rewind"][1]
# flash-forward: the finished studio at full groove from frame 0 (rendered on its own track), then a tape stop
_L, _R = L, R
L = np.zeros(int((f1 + 0.8) * SR)); R = np.zeros(int((f1 + 0.8) * SR))
add(boom(0.8), 0.0)
for b in range(int((f1 + 0.6) / BEAT) + 1):
    tb = b * BEAT
    add(kick(0.9), tb, 0.9)
    if b % 2 == 1: add(clap(), tb, 0.42, pan=0.05)
    add(hat(), tb + BEAT / 2, 0.22, pan=0.35); add(hat(), tb + BEAT / 4, 0.09, pan=-0.35); add(hat(), tb + 3 * BEAT / 4, 0.09, pan=-0.35)
    add(sub(33, BEAT * 0.9), tb, 0.4)
    for k in range(4): add(pluck((69, 72, 76, 81)[(b * 4 + k) % 4], 0.16, 0.6), tb + k * BEAT / 4, 0.07, pan=(-1) ** k * 0.4)
add(pad((57, 60, 64, 69, 76), f1 + 0.7), 0.0, 0.24)
G = np.stack([L, R], 1)
L, R = _L, _R
i1 = int(f1 * SR); L[:i1] += G[:i1, 0]; R[:i1] += G[:i1, 1]
ts = 0.5; tau = np.arange(int(ts * SR)) / SR                          # the tape stop: speed 1 -> 0, so the pitch dives
phi = f1 + np.cumsum((1 - tau / ts) ** 1.6) / SR
src = np.arange(len(G)) / SR
for ch, buf in ((0, L), (1, R)):
    seg = np.interp(phi, src, G[:, ch]) * np.minimum(1, (ts - tau) / 0.08)
    buf[i1:i1 + len(seg)] += seg
# the rewind: backwards-tape chatter + a reversed riser, until the neon snaps on
rd = r1 - f1 - 0.08
tch = tt(rd); chat = filt(rng.standard_normal(len(tch)), "bandpass", [900, 4200]) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (22 + 30 * tch / rd) * tch)))
add(chat * np.minimum(1, tch / 0.05) * np.minimum(1, (rd - tch) / 0.03) * 0.35, f1 + 0.08, 0.8)
add(riser(rd, 300, 6000, 4)[::-1].copy(), f1 + 0.08, 0.45)
# the neon snaps on ("sirf"): the hit, the buzz, two flickers, the pad under the title
add(boom(0.75), r1)
t = tt(0.5); add(filt(rng.standard_normal(len(t)), "bandpass", [90, 140]) * np.exp(-t * 6) * 0.25 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 5) * 0.1, r1, 0.8)
for ft in (0.0, 0.12): add(filt(rng.standard_normal(1600), "highpass", 1500) * 0.25, r1 + ft, 0.6)
add(pad(CH[0], HK["dive"][1] - r1), r1, 0.22)
PENT = [57, 60, 62, 64, 67]
for i in range(17):                                                   # one pluck per pad, the line climbs
    n = PENT[i % 5] + 12 * (i // 5)
    add(pluck(n, 0.35, 0.8), HK["pads"]["first"] + i * HK["pads"]["step"], 0.18, pan=np.sin(i * 0.9) * 0.5)
for k in range(int((HK["counter"][1] - HK["counter"][0]) / 0.0625)):    # counter ticks
    add(blip(3200, 2800, 0.02), HK["counter"][0] + k * 0.0625, 0.05 * (1 - k / 40), pan=0.3)
d0, d1 = HK["dive"]
add(riser(d1 - d0 - 0.15, 250, 7000, 3), d0, 0.5)
add(sub(33, d1 - d0 - 0.15) * np.linspace(0, 1, int((d1 - d0 - 0.15) * SR)), d0, 0.25)

# ---------------------------------------------------------------- run (5 s -> rise)
run0, run1 = ST["first"], FN["rise"][0]
nb = int((run1 - run0) / BEAT)
duck = np.ones(N)
for b in range(nb):
    tb = run0 + b * BEAT
    add(kick(0.85), tb, 0.9)
    i0 = int(tb * SR); dk = np.minimum(1, np.arange(int(0.22 * SR)) / (0.22 * SR)) ** 0.6
    duck[i0:i0 + len(dk)] = np.minimum(duck[i0:i0 + len(dk)], 0.35 + 0.65 * dk)
    if b % 2 == 1: add(clap(), tb, 0.42, pan=0.05)
    add(hat(), tb + BEAT / 2, 0.22, pan=0.35)
    if b >= 16: add(hat(), tb + BEAT / 4, 0.09, pan=-0.35); add(hat(), tb + 3 * BEAT / 4, 0.09, pan=-0.35)
    if b >= 32 and b % 2 == 0: add(hat(True), tb + BEAT / 2, 0.12, pan=0.2)
bass = np.zeros(N); padL = np.zeros(N)
for i, T in enumerate(Tst):
    c = i % 4
    s = sub(ROOTS[c], 2.0) + 0.35 * np.tanh(3 * saw(hz(ROOTS[c] + 12), tt(2.0))) * 0.3
    j = int(T * SR); bass[j:j + len(s)] += s[: N - j]
    if i >= 4:
        p = pad(CH[c], 2.0); padL[j:j + len(p)] += p[: N - j]
    # per-station sounds from the picture's own phases
    add(scribble(ST["sketch"][1] - ST["sketch"][0], 100 + i), T + ST["sketch"][0], 0.55, pan=0.25)
    add(sweep_noise(0.42, 400, 5000, 0.3, 200 + i) * np.linspace(0, 1, int(0.42 * SR)) ** 1.5, T + ST["scan"][0], 0.35, pan=-0.2)
    top = 64 + [0, 2, 3, 5, 7, 8, 10][i % 7] + 12 * (i // 7)               # A natural minor, one step up per repo
    add(stab([CH[c][0] + 12, CH[c][2] + 12, top], 0.7, 1.0), T + ST["style"][0], 0.42 if i < 16 else 0.18)   # the last one leaves room for "premiere"
    add(blip(500, 1900, 0.12), T + ST["alive"], 0.12, pan=0.4)
    if i < 16: add(whoosh(0.7, 400, 2600, 300 + i), T + 0.65, 0.22, pan=-0.5 + (i % 2))
    if i >= 8 and i % 1 == 0:                                                 # arp from bar 8
        for k in range(8): add(pluck(CH[c][k % 3] + 24, 0.18, 0.5), T + k * BEAT / 2, 0.06, pan=(-1) ** k * 0.4)
add(bass * duck * 0.55, 0); add(padL * duck * 0.16, 0)                  # the kick ducks the bass + pad bus

i0, i1 = int(run0 * SR), int(run1 * SR)                                  # energy lifts across the 17 stations: 0.70 -> 0.92 (the drop at 44.2 stays the loudest)
ramp = np.linspace(0.64, 0.86, i1 - i0); L[i0:i1] *= ramp; R[i0:i1] *= ramp
# ---------------------------------------------------------------- finale
r0, r1 = FN["rise"]
add(riser(r1 - r0 + 0.6, 200, 8000, 9), r0, 0.55)
add(boom(0.5), r0, 0.6)
add(pad((57, 60, 64, 69), FN["dive"][1] - r0), r0, 0.22)
for k, tg in enumerate(EV["gold"]):                                       # a note exactly as the gold passes each station
    n = PENT[k % 5] + 12 * (k // 5) + 12
    add(pluck(n, 0.6, 1.0), tg, 0.16, pan=np.sin(k * 0.9) * 0.6)
add(stab([57, 64, 69, 76], 1.2, 1.0), FN["board_on"], 0.45); add(boom(0.55), FN["board_on"])
dv0, dv1 = FN["dive"]
add(riser(dv1 - dv0, 300, 9000, 11), dv0, 0.6)
add(sub(33, dv1 - dv0) * np.linspace(0.3, 1, int((dv1 - dv0) * SR)), dv0, 0.3)
add(whoosh(dv1 - dv0, 300, 5000, 12), dv0, 0.5)
i0 = int((dv1 - 0.15) * SR); i1 = int(dv1 * SR)                          # the stop: duck everything 150 ms before the drop
L[i0:i1] *= 0.07; R[i0:i1] *= 0.07
add(boom(1.0), dv1, 1.35); add(kick(1.0), dv1, 1.25); add(stab([45, 57, 64, 69, 72], 1.6, 1.0), dv1, 0.85)
add(filt(rng.standard_normal(int(0.5 * SR)), 'highpass', 3000) * np.exp(-tt(0.5) * 7) * 0.5, dv1, 0.6)
_t = tt(0.75); _ch = sum(saw(hz(n), _t, d) for n in (45, 52, 57, 64, 69, 76) for d in (-0.006, 0.0, 0.007)) / 18
add(np.tanh(filt(_ch, 'lowpass', 5000) * 3.0) * np.minimum(1, _t / 0.004) * np.clip((0.75 - _t) / 0.35, 0, 1), dv1, 0.95)   # dense drop chord
add(pad((57, 60, 64, 69, 76), FN["end"] - dv1), dv1, 0.25)
nb2 = int((FN["end"] - 0.6 - dv1) / BEAT)
for b in range(1, nb2 + 1):
    tb = dv1 + b * BEAT
    add(kick(0.8), tb, 0.85)
    if b % 2 == 1: add(clap(), tb, 0.4)
    add(hat(), tb + BEAT / 2, 0.2, pan=0.35)
    add(sub([33, 29, 36, 31][(b // 4) % 4], BEAT * 0.9), tb, 0.35)
for k, tb in enumerate(FN["buttons_in"]):
    add(blip(300, 900, 0.1), tb, 0.25, pan=(-0.4, 0.4, -0.4, 0.4)[k])
for k, tp in enumerate(FN["presses"]):
    add(filt(rng.standard_normal(882), "bandpass", [1800, 5000]) * np.exp(-tt(0.02) * 120) * 0.8, tp, 0.5)   # the click
    add(pluck(69 + [0, 3, 7, 12][k], 0.5, 1.0), tp + 0.04, 0.32)                                                    # its answer
add(stab([69, 76, 81], 0.9, 1.0), FN["comment"], 0.45); add(whoosh(0.35, 800, 5000, 30), FN["comment"] - 0.1, 0.3)
add(stab([45, 57, 64, 69], 0.5, 0.9), FN["end"] - 0.55, 0.55); add(kick(1.0), FN["end"] - 0.55, 0.9)              # button ending

mix = np.stack([L, R], 1)[: int(DUR * SR)]
fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = filt(mix.T, "highpass", 28).T
mix /= np.max(np.abs(mix)) + 1e-9
out = ROOT / "audio/score_raw.wav"
wavfile.write(out, SR, (mix * 0.89 * 32767).astype(np.int16))
print("wrote", out, f"{DUR:.2f} s")
