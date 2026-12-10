"""The mix, from web/public/timeline.json (the same times the picture uses): the a cappella nasheed (audio/song/nasheed_1.mp3,
ElevenLabs Music, voices only) full on the sung opening and the salawat window, very low under the narration with 1-4 kHz
carved out while he speaks; the narrator's lines where fit_timeline put them; soft foley that is not music (an air swish
as each object flies to its place, a small wooden tick as it lands, water for the two wudu, a breath of flame).
Master: -14 LUFS integrated, -2.4 dBFS ceiling.
    python -X utf8 -P scripts/audio/sound.py [--v en_m|en_nm|ur_m|ur_nm]      -> audio/mix_<v>.wav (en_m also -> audio/mix.wav)
The no-music versions (nm) have no song at all: voice, foley and the room tone only.
"""
import json, pathlib, subprocess, sys, shutil
import numpy as np, pyloudnorm as pyln, soundfile as sf
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Limiter, Compressor, Reverb, HighpassFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
V = sys.argv[sys.argv.index("--v") + 1] if "--v" in sys.argv else "en_m"; LANG, MUS = V.split("_")
VO_DIR = ROOT / ("audio/vo_ur" if LANG == "ur" else "audio/vo")
SONG = {"en": "nasheed_4.mp3", "ur": "nasheed_3.mp3"}[LANG] if MUS == "m" else None   # v6 takes, fitted to the humble read (v5: 1 and 2)
TL = json.loads((ROOT / f"web/public/timeline_{V}.json").read_text(encoding="utf-8")); B = TL["beats"]; SL = TL["slots"]
PL = json.loads((VO_DIR / f"placement_{MUS}.json").read_text())
SR = 48000; DUR = TL["duration"]; N = int(DUR * SR)
rs = np.random.default_rng(1104)
t_ = np.arange(N) / SR


def load(p, ch=2):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).T.copy()


def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def env(n, a, d): k = np.arange(n) / SR; return np.minimum(1, k / max(a, 1e-4)) * np.exp(-k / d)
def smooth(x, sec):
    n = max(1, int(sec * SR)); c = np.cumsum(np.concatenate([np.zeros(n // 2 + 1), x, np.zeros(n)])); return (c[n:n + len(x)] - c[:len(x)]) / n


# the voice
vo = np.zeros(N, np.float32)
for lid, at in PL.items():
    x = load(VO_DIR / f"{lid}.wav", 1)[0]; i = int(max(0, at) * SR); x = x[: N - i]; vo[i:i + len(x)] += x
vo = Pedalboard([HighpassFilter(70), Compressor(threshold_db=-22, ratio=2.5, attack_ms=5, release_ms=90),
                 Reverb(room_size=0.18, wet_level=0.06, dry_level=1.0, width=0.5)])(vo[None], SR)[0]
speak = smooth((np.abs(vo) > 0.01).astype(float), 0.25); speak = np.clip(speak * 3, 0, 1)

# the nasheed: a gain curve by section, then the duck and the carve under speech
song = load(ROOT / "audio/song" / SONG, 2)[:, :N] if SONG else np.zeros((2, N), np.float32)
if song.shape[1] < N: song = np.pad(song, ((0, 0), (0, N - song.shape[1])))
def ramp(a, b, va, vb):
    g = np.clip((t_ - a) / max(b - a, 1e-3), 0, 1); return va + (vb - va) * (0.5 - 0.5 * np.cos(np.pi * g))
FULL, BED = 1.0, 0.13   # v6: lower under the humble read (v5: 0.2)
g = np.full(N, BED)
g = np.where(t_ < B["hook"], FULL, g)
g = np.where((t_ >= B["hook"]) & (t_ < B["hook"] + 0.7), ramp(B["hook"], B["hook"] + 0.7, FULL, BED), g)
sw0, sw1 = B["salawat"] - 0.6, B["end"] - 0.15
g = np.where((t_ >= sw0) & (t_ < sw0 + 0.8), ramp(sw0, sw0 + 0.8, BED, FULL), g)
g = np.where((t_ >= sw0 + 0.8) & (t_ < sw1), FULL, g)
g = np.where((t_ >= sw1) & (t_ < sw1 + 0.5), ramp(sw1, sw1 + 0.5, FULL, 0.28), g)
g = np.where(t_ >= sw1 + 0.5, 0.28, g)
g = np.where(t_ >= B["tail"], ramp(B["tail"], B["tail"] + 0.6, 0.28, 0.55), g)
duck = 1 - 0.55 * speak
mid = np.stack([bp(song[0], 1000, 4000), bp(song[1], 1000, 4000)])
song = (song - mid * 0.7 * speak[None]) * (g * duck)[None]

# foley (not music): an air swish as each object flies to its place, a small wooden tick as it lands
L = np.zeros(N); Rr = np.zeros(N)
def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, N - i)]
    if i < 0 or len(sig) == 0: return
    L[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 - pan)); Rr[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 + pan))
def swish(d=0.36, lo=900, hi=5000):
    n = int(d * SR); return bp(rs.standard_normal(n), lo, hi) * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.45
def tick(f=1500):
    n = int(0.09 * SR); k = np.arange(n) / SR
    return (bp(rs.standard_normal(n), f, f * 3) * env(n, 0.0005, 0.008) * 1.2 + np.sin(2 * np.pi * f * 0.6 * k) * np.exp(-k * 70) * 0.5)
for j, s in enumerate(SL):
    ang = -np.pi / 2 + j * 2 * np.pi / 24; pan = float(np.cos(ang)) * 0.6
    add(swish(), s["out"] - 0.36, 0.22, pan * 0.5); add(tick(1300 + 30 * (j % 6)), s["out"] - 0.01, 0.16, pan)
def water(d=1.2):
    n = int(d * SR); x = bp(rs.standard_normal(n), 400, 3500) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 23) ** 2)
    return x * np.minimum(1, np.arange(n) / (0.1 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.3 * SR)) * 0.3
def drip():
    n = int(0.25 * SR); k = np.arange(n) / SR; f = 900 + 1400 * np.exp(-k * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 30) * 0.4
S = {s["id"]: s for s in SL}
add(water(1.3), S["s04"]["in"] + 0.4, 0.5)
add(water(max(0.8, S["s20"]["out"] - S["s20"]["in"] - 0.6)), S["s20"]["in"] + 0.15, 0.45)
for k in range(2): add(drip(), S["s20"]["in"] + 0.7 + k * 0.6, 0.3)
for k in range(int((S["s15"]["out"] - S["s15"]["in"] - 0.6) / 0.26)): add(tick(2600), S["s15"]["in"] + 0.26 * (k + 1), 0.05)   # tasbih beads
n = int(0.8 * SR); add(lp(rs.standard_normal(n), 900) * env(n, 0.05, 0.25) * 0.6, S["s13"]["in"] + 0.05, 0.4)
add(swish(0.5, 300, 2400), S["s21"]["in"] + 0.1, 0.35); add(swish(0.4, 2500, 8000), S["s02"]["in"] + 0.3, 0.12)
# night air: a soft room tone under everything, so the nasheed's breaths are never dead silence
air = np.stack([lp(rs.standard_normal(N), 700), lp(rs.standard_normal(N), 700)]) * 0.02 * (1 + 0.25 * np.sin(2 * np.pi * t_ / 7.3))[None]
L += air[0]; Rr += air[1]
fol = np.stack([L, Rr]).astype(np.float32) * (1 - 0.35 * speak)[None]
fol = Reverb(room_size=0.35, wet_level=0.18, dry_level=0.9, width=0.8)(fol, SR)

mix = (song + fol + np.stack([vo, vo])).astype(np.float32)
meter = pyln.Meter(SR); CEIL = 10 ** (-2.4 / 20)
def master(x, gg): return Pedalboard([Limiter(threshold_db=-6.0, release_ms=80)])((x * gg).astype(np.float32), SR) * CEIL
gg = 10 ** ((-14.0 - meter.integrated_loudness(mix.T)) / 20) / 10 ** (6 / 20)
for _ in range(6): y = master(mix, gg); gg *= 10 ** ((-14.0 - meter.integrated_loudness(y.T)) / 20)
mix = master(mix, gg)
fade = np.ones(N, np.float32); fade[-int(0.45 * SR):] = np.linspace(1, 0.08, int(0.45 * SR)); mix = mix * fade
sf.write(ROOT / f"audio/mix_{V}.wav", mix.T, SR, subtype="PCM_24")
if V == "en_m": shutil.copy(ROOT / f"audio/mix_{V}.wav", ROOT / "audio/mix.wav")
print("mix", V, "->", f"{N / SR:.2f} s", f"LUFS {meter.integrated_loudness(mix.T):.2f}", f"peak {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
