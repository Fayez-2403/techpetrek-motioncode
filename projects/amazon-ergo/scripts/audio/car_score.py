"""Carousel page audio: an ORIGINAL bed (the reel's palette: D minor pad + pulse) with hits on each page's own beats
(web/public/car_timeline.json, fitted to the English line), Liam's ENGLISH line on top (audio/vo_car/<page>.wav at vo_at),
the music ducked ~10 dB under the voice, mastered to -14 LUFS / -2 dBTP. Writes audio/car_p1..p4.wav.
    python -X utf8 -P scripts/audio/car_score.py
"""
import json, pathlib
import numpy as np, pyloudnorm as pyln
import scipy.signal as ss
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d
from pedalboard import Pedalboard, Limiter

ROOT = pathlib.Path(__file__).resolve().parents[2]
SR = 44100
CT = json.loads((ROOT / "web/public/car_timeline.json").read_text())
src = (pathlib.Path(__file__).parent / "score.py").read_text(encoding="utf-8")
ns = {"np": np, "SR": SR, "butter": ss.butter, "sosfilt": ss.sosfilt, "lfilter": ss.lfilter, "rng": np.random.default_rng(5)}
exec(src[src.index("def add(sig"):src.index("def words_at(")], ns)          # the score's own synth voices, one namespace
tp = lambda z: 20 * np.log10(np.max(np.abs(ss.resample_poly(z, 4, 1, axis=0))) + 1e-12)
for pid, P in CT.items():
    D, b = P["dur"], P["b"]; n = int(D * SR); L = np.zeros(n + SR)
    def add(sig, t, g=1.0):
        i = max(0, int(t * SR)); s = sig[: len(L) - i] * g; L[i:i + len(s)] += s
    add(ns["pad"]((50, 57, 62, 65), D, 1600), 0, 0.2)
    for k in range(int(D / 0.5)): add(ns["bass"](38 if k % 4 < 2 else 34, 0.42, 300), k * 0.5, 0.15)
    add(ns["boom"](0.5, 0.9), 0.0)
    if pid == "p1":
        for f in (b["prompt"] - 0.12, b["chess"] - 0.1): add(ns["whoosh"](0.32, 700, 3800), f - 0.08, 0.3); add(ns["thud"](0.8), f + 0.3, 0.35)
        for k in range(1, 32): add(ns["tick"](3600, 0.02), b["prompt"] + 0.08 + (1 - (1 - k / 31) ** 0.25) * (b["n31"] - 0.1 - b["prompt"]), 0.16)
        add(ns["pluck"](81, 0.5, 4200), b["no"], 0.14)
    if pid == "p2":
        for t in (b["over"] - 0.15, b["free"] - 0.15, b["and"] - 0.15): add(ns["whoosh"](0.3, 600, 3200), t - 0.1, 0.22)
        for t in (b["trillion"], b["hundred"], b["free"] + 0.25, b["number"]): add(ns["blip"](1200, 1800, 0.08), t, 0.14)
    if pid == "p3":
        add(ns["whoosh"](0.6, 300, 3000), b["four"] - 0.2, 0.26)
        for k, t in enumerate((b["bedrock"], b["open"], b["claude"], b["sage"])): add(ns["pluck"]([69, 72, 76, 81][k], 0.5, 4200), t, 0.2)
    if pid == "p4":
        for k, t in enumerate((b["follow"] + 0.3, b["daily"], b["ai"], b["drops"])): add(ns["tick"](2400, 0.03), t, 0.3); add(ns["pluck"]([76, 79, 83, 86][k], 0.4, 4200), t + 0.02, 0.14)
        add(ns["whoosh"](0.32, 700, 3800), b["comment"] - 0.2, 0.3); add(ns["boom"](0.8, 1.2), b["ergo"]); add(ns["pluck"](86, 0.6, 4500), b["ergo"] + 0.02, 0.2)
    m = L[:n]; f = int(0.25 * SR); m[:f] *= np.linspace(0, 1, f); m[-f:] *= np.linspace(1, 0, f)
    r, x = wavfile.read(ROOT / f"audio/vo_car/{pid}.wav"); x = x.astype(np.float64) / 32768
    if x.ndim > 1: x = x.mean(1)
    x = ss.resample_poly(x, SR, r); meter = pyln.Meter(SR); x = pyln.normalize.loudness(x, meter.integrated_loudness(x), -16.0)
    vo = np.zeros(n); i = int(P["vo_at"] * SR); x = x[: n - i]; vo[i:i + len(x)] = x
    env = maximum_filter1d(np.abs(vo), int(0.03 * SR)); env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
    sm = np.zeros_like(env); a1, a2 = 1 - np.exp(-1 / (0.03 * SR)), 1 - np.exp(-1 / (0.3 * SR)); y = 0.0
    for k in range(len(env)): e = env[k]; y += (a1 if e > y else a2) * (e - y); sm[k] = y
    mm = pyln.normalize.loudness(m, meter.integrated_loudness(m), -20.0)
    mix = mm * (1 - (1 - 10 ** (-10 / 20)) * sm) + vo
    st = np.stack([mix, mix], 1)                       # master the STEREO file (two identical channels are +3 dB over mono)
    st = pyln.normalize.loudness(st, meter.integrated_loudness(st), -14.0)
    for it in range(16):
        if tp(st) <= -2: break
        st = Pedalboard([Limiter(threshold_db=-2.4 - 0.35 * it, release_ms=90)])(st.T.astype(np.float32), SR).T.astype(np.float64)
        st = pyln.normalize.loudness(st, meter.integrated_loudness(st), -14.0)
    st = np.clip(st, -1, 1); mix = st
    wavfile.write(ROOT / f"audio/car_{pid}.wav", SR, (st * 32767).astype(np.int16))
    print(f"car_{pid}.wav {D:.2f} s {meter.integrated_loudness(mix):.1f} LUFS TP {tp(mix):.1f} dBTP")
