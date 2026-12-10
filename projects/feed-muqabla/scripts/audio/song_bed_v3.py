"""v3 song bed: the main ElevenLabs Music song (song_v3, Demucs-split) plays its instrumental everywhere and its own chorus only
where it sings "aaj ki mehfil mein, muqabla"; each gharana's SUNG verse (verses.py: verse_g_bhejo / verse_g_maango, same key
and tempo) is crossfaded in for its reserved window, its singing placed just inside the window and nudged onto the main song's
measured beat grid. Writes public/audio/song_bed_v3.wav and audio/out/v3/song_lines.json (captions + lead singers' mouths from
Scribe word times).

    python scripts/audio/song_bed_v3.py --version v3
"""
import io, json, pathlib, subprocess, sys
import numpy as np, soundfile as sf, librosa
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from version import OUT, TIMINGS, SUFFIX  # noqa: E402
ROOT = HERE.parent.parent
SR = 44100
TL = json.loads(TIMINGS.read_text(encoding="utf-8"))
L = {l["id"]: l for l in TL["lines"]}
total = TL["total"]
N = int(total * SR)


def load(p, sr=SR):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(sr), "pipe:1"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


ST = ROOT / "audio/song/stems/htdemucs/song_v3"
inst, voc = load(ST / "no_vocals.wav"), load(ST / "vocals.wav")
n = max(N, len(inst))
bed = np.zeros((n, 2))
bed[:len(inst)] += inst
m = np.zeros(n)                                   # the main song's own chorus: only "aaj ki mehfil mein, muqabla"
a0, a1 = int(6.75 * SR), int(10.5 * SR)
m[a0:a1] = 1
f = int(0.06 * SR)
m[a0:a0 + f] = np.linspace(0, 1, f)
m[a1 - f:a1] = np.linspace(1, 0, f)
bed[:len(voc)] += voc * m[:len(voc), None]
main_beats = np.load(ROOT / "audio/song/beats_v3.npy")

W = json.loads((ROOT / "audio/song/verse_words.json").read_text(encoding="utf-8"))
CAP = {"g_bhejo": "Post aate hi bhej do, sabki daak mein rakh do, kholo toh sab taiyaar, pehle se taiyaar!",
       "g_maango": "Kuch mat bhejo, kuch mat bhejo, kholo tab maang lo, likhna sasta, likhna sasta, jab chaaho maango!"}
# caption words -> sung word index (Scribe merged "Post aate" and "kholo toh" into one sung word each in Bhejo's verse)
MAP = {"g_bhejo": [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 13, 14], "g_maango": list(range(17))}
song_lines = [{"id": "s1", "who": "song", "scene": "song", "start": 7.04, "end": 10.42, "dur": 3.38, "phrases": [
    {"cap": "Aaj ki mehfil mein,", "t0": 7.04, "t1": 8.96, "words": [{"w": "Aaj", "t0": 7.04, "t1": 7.44}, {"w": "ki", "t0": 7.54, "t1": 7.78},
                                                                     {"w": "mehfil", "t0": 7.86, "t1": 8.5}, {"w": "mein,", "t0": 8.6, "t1": 8.96}]},
    {"cap": "muqabla!", "t0": 9.04, "t1": 10.42, "words": [{"w": "muqabla!", "t0": 9.04, "t1": 10.42}]}]}]
for vid in ("g_bhejo", "g_maango"):
    clip = load(ROOT / f"audio/song/verse_{vid}.mp3")
    ws = W[vid]
    first, last = ws[0][0], ws[-1][1]
    off = L[vid]["start"] + 0.3 - first
    y22 = librosa.to_mono(clip.T.astype(np.float32))
    cb = librosa.beat.beat_track(y=librosa.resample(y22, orig_sr=SR, target_sr=22050), sr=22050, units="time")[1]
    bc = cb[np.argmin(np.abs(cb - first))]                     # the clip's beat at the singing start
    bm = main_beats[np.argmin(np.abs(main_beats - (bc + off)))]
    off += bm - (bc + off)                                    # onto the main song's grid
    # level match: the clip's lead-in vs the main bed just before it
    ref = bed[int((off + 1.0) * SR):int((off + 2.5) * SR)]
    cl = clip[int(1.0 * SR):int(2.5 * SR)]
    g = np.sqrt(np.mean(ref ** 2) / max(1e-12, np.mean(cl ** 2)))
    clip = clip * min(2.0, max(0.5, g))
    x_in0, x_in1 = off + 2.2, off + 2.8                       # crossfade in inside the clip's lead-in
    x_out0, x_out1 = off + last + 0.35, off + last + 0.95     # out in its tail, after the last sung word
    env = np.zeros(n)
    i0, i1, o0, o1 = (int(v * SR) for v in (x_in0, x_in1, x_out0, x_out1))
    env[i0:i1] = np.sin(np.linspace(0, np.pi / 2, i1 - i0)) ** 2
    env[i1:o0] = 1
    env[o0:o1] = np.cos(np.linspace(0, np.pi / 2, o1 - o0)) ** 2
    lay = np.zeros((n, 2))
    s0 = int(off * SR)
    lay[max(0, s0):s0 + len(clip)] = clip[max(0, -s0):max(0, -s0) + len(lay[max(0, s0):s0 + len(clip)])]
    bed = bed * (1 - env[:, None]) + lay * env[:, None]
    caps = CAP[vid].split()
    words = []
    for k, w in enumerate(caps):
        j = MAP[vid][k]
        t0, t1 = ws[j][0] + off, ws[j][1] + off
        share = [kk for kk in range(len(caps)) if MAP[vid][kk] == j]
        if len(share) > 1:                                     # split a merged sung word between its caption words
            q = share.index(k)
            t0, t1 = t0 + (t1 - t0) * q / len(share), t0 + (t1 - t0) * (q + 1) / len(share)
        words.append({"w": w, "t0": round(t0, 3), "t1": round(t1, 3)})
    cut = next(k for k, w in enumerate(caps) if w.endswith("do,") and k > 5) + 1 if vid == "g_bhejo" else 10
    ph = [{"cap": " ".join(caps[:cut]), "t0": words[0]["t0"], "t1": words[cut - 1]["t1"], "words": words[:cut]},
          {"cap": " ".join(caps[cut:]), "t0": words[cut]["t0"], "t1": words[-1]["t1"], "words": words[cut:]}]
    song_lines.append({"id": vid, "who": "song", "party": L[vid].get("party"), "scene": L[vid]["scene"], "start": L[vid]["start"],
                       "end": L[vid]["end"], "dur": L[vid]["dur"], "phrases": ph})
    print(f"{vid}: clip offset {off:.3f} s, sung {first + off:.2f}-{last + off:.2f} s (window {L[vid]['start']:.2f}-{L[vid]['end']:.2f}), gain {g:.2f}")
bed = bed[:N]
fo = int(1.4 * SR)
bed[-fo:] *= (0.2 + 0.8 * np.linspace(1, 0, fo) ** 1.5)[:, None]
out = ROOT / f"public/audio/song_bed{SUFFIX}.wav"
sf.write(out, bed.astype(np.float32), SR, subtype="FLOAT")
(OUT / "song_lines.json").write_text(json.dumps(song_lines, ensure_ascii=False, indent=1), encoding="utf-8")
print("bed:", out, f"{N / SR:.2f} s")
