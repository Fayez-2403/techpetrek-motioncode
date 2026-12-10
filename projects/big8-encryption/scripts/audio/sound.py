"""The score, the SFX and the mix, all from web/public/timeline.json (the same beats the picture uses) + Liam's lines.
Original, synthesised in numpy: a low drone, a note per company as each cap docks (the melody climbs as the list grows),
metal clunks, the lock, a 100 BPM pulse under the threat, crackle under the cracks, marker swishes on the page phrases,
the pulse drops out on "panic mat karo", a lattice shimmer and a resolving chord for the CTA, a ducked stop before the
brand hit. Music ducks under the voice. Master: -14 LUFS integrated (stereo), -2 dBTP.
    python -X utf8 -P scripts/audio/sound.py
"""
import json, pathlib, subprocess
import numpy as np
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Limiter, Compressor, Reverb

ROOT = pathlib.Path(__file__).resolve().parents[2]
TL = json.loads((ROOT / "web/public/timeline.json").read_text(encoding="utf-8")); B = TL["beats"]
PL = json.loads((ROOT / "audio/vo/placement.json").read_text())
SR = 48000; DUR = TL["duration"]; N = int(DUR * SR) + SR // 2
rs = np.random.default_rng(808)
t_ = np.arange(N) / SR
L = np.zeros(N); Rr = np.zeros(N)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)


def lp(x, f, o=2):
    return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)


def add(sig, at, g=1.0, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, N - i)]
    if i < 0 or len(sig) == 0: return
    L[i:i + len(sig)] += sig * g * np.sqrt(0.5 * (1 - pan)); Rr[i:i + len(sig)] += sig * g * np.sqrt(0.5 * (1 + pan))


def env(n, a, d):
    k = np.arange(n) / SR
    return np.minimum(1, k / max(a, 1e-4)) * np.exp(-k / d)


def tone(f, dur, a=0.005, d=0.4, harm=(1, 0.5, 0.25)):
    n = int(dur * SR); k = np.arange(n) / SR
    return sum(h * np.sin(2 * np.pi * f * (i + 1) * k) for i, h in enumerate(harm)) * env(n, a, d)


def boom(dur=1.6, f0=70, f1=34):
    n = int(dur * SR); k = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-k * 9)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.45) + lp(rs.standard_normal(n), 300) * env(n, 0.001, 0.05) * 0.6


def clunk(f=180, dur=0.35):
    n = int(dur * SR); x = bp(rs.standard_normal(n), f, f * 6) * env(n, 0.001, 0.03) * 1.4
    k = np.arange(n) / SR
    x += sum(np.sin(2 * np.pi * f * m * k) * np.exp(-k * (14 + m * 6)) * (0.5 / m) for m in (1, 2.76, 5.4))
    return x


def swish(dur=0.32, lo=1800, hi=7000):
    n = int(dur * SR); x = bp(rs.standard_normal(n), lo, hi) * np.sin(np.pi * np.arange(n) / n) ** 2
    return x * 0.5


def kick(): return boom(0.35, 120, 45) * 0.9


def hat():
    n = int(0.06 * SR); return hp(rs.standard_normal(n), 7000) * env(n, 0.0005, 0.012) * 0.35


# drone: A1 + E2, slow filter swell; thins on "calm", lifts at the CTA
dr = np.sin(2 * np.pi * 55 * t_) + 0.6 * np.sin(2 * np.pi * 82.41 * t_ + 0.3) + 0.25 * np.sin(2 * np.pi * 110 * t_ * 1.002)
dr = lp(dr + 0.15 * rs.standard_normal(N), 420)
lvl = 0.16 + 0.05 * np.sin(2 * np.pi * t_ / 9)
lvl *= np.where(t_ < B["calm"], 1, np.where(t_ < B["cta"], 0.55, 0.8))
add(dr * lvl, 0, 1.0)

# the hook: the 8 lands (0.30), its sheen on "aath", the socket chase on "ek saath"
add(boom(2.0), 0.28, 0.9)
add(clunk(120, 0.6), 0.29, 0.5)
sh = hp(rs.standard_normal(int(0.7 * SR)), 5000) * np.sin(np.pi * np.arange(int(0.7 * SR)) / int(0.7 * SR)) ** 3 * 0.25
add(sh, B["eight"] - 0.05, 1.0, 0.3)
for i in range(8): add(tone(1760 * 2 ** (i / 12), 0.12, d=0.05, harm=(1,)), B["together"] + i * 0.055, 0.08, -0.7 + i * 0.2)

# a note per company as its cap docks (A minor pentatonic, climbing), with a clunk
NOTES = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]
for i, n in enumerate(["openai", "anthropic", "microsoft", "google", "cloudflare", "amazon", "oracle", "apple"]):
    at = B[n] + 0.2
    add(tone(NOTES[i], 1.3, d=0.5, harm=(1, 0.35, 0.18, 0.08)), at, 0.22, -0.4 + i * 0.11)
    add(clunk(160 + i * 12), at, 0.55, -0.4 + i * 0.11)
    add(swish(0.2, 900, 4000), B[n] - 0.02, 0.35)
# the lock: a ratchet turn and a heavy seat
for j in range(5): add(clunk(420, 0.12), B["apple"] + 0.3 + j * 0.08, 0.25)
add(boom(1.2, 90, 40), B["apple"] + 0.75, 0.6); add(clunk(110, 0.5), B["apple"] + 0.75, 0.6)

# the pulse under the threat (100 BPM), from the first page to "panic mat karo"; a ducked stop before it drops
bpm = 100; beat = 60 / bpm; t0 = B["ask"]
k = 0
while t0 + k * beat < B["calm"] - 0.15:
    tt = t0 + k * beat
    if k % 2 == 0: add(kick(), tt, 0.32)
    add(hat(), tt + beat / 2, 0.5, 0.35)
    k += 1
# page cards: a paper whoosh in, a marker swish on each phrase
for at in [B["ask"], B["nsa_word"] - 0.1, B["anthropic_line"] + 0.9, B["prince"] + 0.25, B["calm_nsa"] - 0.1]:
    n = int(0.25 * SR); flick = bp(rs.standard_normal(n), 700, 5000) * env(n, 0.002, 0.06)   # a paper flick: the onset is the cut
    add(flick, at, 0.7)
for at in [B["ask"] + 0.15, B["asap"], B["threat"], B["flaws"], B["prince"] + 0.45, B["yes"], B["immediate"]]:
    add(swish(0.4, 3000, 9000), at, 0.3, 0.2)
# a soft transient on every shot cut that has no other hit on it
for at in [B["nsa"], B["prince"], B["calm"], B["cta"]]: add(clunk(300, 0.18), at, 0.3); add(boom(0.5, 90, 50), at, 0.25)
# the cracks: crackle that grows from "discoveries" to "significant threat", then the hit
n = int((B["threat"] + 0.6 - B["discoveries"]) * SR); u = np.linspace(0, 1, n)
cr = hp(rs.standard_normal(n), 2500) * (rs.random(n) < 0.004 + 0.03 * u ** 2) * 3
add(cr * (0.3 + u), B["discoveries"], 0.4, -0.2)
add(boom(1.5, 80, 36), B["threat"], 0.55); add(clunk(700, 0.3), B["threat"], 0.3)
# Anthropic / Cloudflare caps rise out of their sockets
for at in [B["anthropic_line"], B["prince"]]: add(clunk(260, 0.3), at + 0.05, 0.35); add(swish(0.45, 400, 2500), at, 0.35)

# the CTA: a resolving chord (A major) under "plan", the lattice shimmer from "post-quantum"
pad_n = int((DUR - B["cta"]) * SR); kk = np.arange(pad_n) / SR
pad = sum(np.sin(2 * np.pi * f * kk + ph) for f, ph in [(220, 0), (277.18, 0.5), (329.63, 1.1), (440, 1.7)])
pad = lp(pad, 1800) * np.minimum(1, kk / 1.8) * 0.06
pad *= np.minimum(1, np.maximum(0, (DUR - B["cta"] - kk) / 1.2))
add(pad, B["cta"], 1.0, -0.3); add(np.roll(pad, 900), B["cta"], 1.0, 0.3)
for i in range(16):
    add(tone(880 * 2 ** ([0, 4, 7, 12][i % 4] / 12) * (2 if i >= 8 else 1), 0.5, d=0.25, harm=(1, 0.2)), B["pq"] + i * 0.1, 0.045, -0.8 + (i % 5) * 0.4)
# the ducked stop (150 ms of near-silence) and the brand hit on "follow"
stop0, stop1 = int((B["follow"] - 0.16) * SR), int(B["follow"] * SR)
add(boom(1.8, 75, 38), B["follow"], 0.7); add(tone(440, 2.2, d=1.0, harm=(1, 0.4, 0.2)), B["follow"], 0.12); add(tone(659.25, 2.2, d=1.0), B["follow"], 0.08)

music = np.stack([L, Rr], 0).astype(np.float32)
music[:, stop0:stop1] *= 0.12
music = Reverb(room_size=0.45, wet_level=0.16, dry_level=0.9, width=0.9)(music, SR)

# the voice, placed where fit_timeline put each line
vo = np.zeros(N, np.float32)
for lid, at in PL.items():
    p = ROOT / "audio/vo" / f"{lid}.wav"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32); i = int(at * SR); vo[i:i + len(x)] += x[: N - i]
vo = Pedalboard([Compressor(threshold_db=-20, ratio=3, attack_ms=4, release_ms=80)])(vo[None], SR)[0]
# duck: music sits ~9 dB under speech
e = np.abs(vo); e = lp(e, 6); e = e / (e.max() + 1e-9)
duck = 1 - 0.65 * np.clip(e * 6, 0, 1)
music = music * duck[None]
# carve 1-4 kHz of the music under the voice
mix = music * 0.9 + np.stack([vo, vo]) * 1.0
mix = mix.astype(np.float32)
meter = pyln.Meter(SR)
CEIL = 10 ** (-2.4 / 20)                      # JUCE's Limiter outputs a 0 dBFS ceiling: scale it to -2.4 dBFS (true peak < -2)
def master(x, g):
    y = Pedalboard([Limiter(threshold_db=-6.0, release_ms=80)])((x * g).astype(np.float32), SR)
    return y * CEIL
g = 10 ** ((-14.0 - meter.integrated_loudness(mix.T)) / 20) / 10 ** (6 / 20)
for _ in range(6):
    y = master(mix, g); lu = meter.integrated_loudness(y.T); g *= 10 ** ((-14.0 - lu) / 20)
mix = master(mix, g)
fade = np.ones(N, np.float32); fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR)); mix = mix * fade
mix = mix[:, : int(DUR * SR)]
out = ROOT / "audio/mix.wav"
import soundfile as sf
sf.write(out, mix.T, SR, subtype="PCM_24")
print("mix ->", out, f"{mix.shape[1] / SR:.2f} s", f"LUFS {meter.integrated_loudness(mix.T):.2f}", f"peak {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
