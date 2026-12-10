"""The song bed for v2, from ElevenLabs Music take 3 (audio/song/song_v2_take3.mp3) split by Demucs (htdemucs, two stems).
The instrumental stem plays everywhere. The vocal stem plays only where its chorus sings "aaj ki mehfil mein, muqabla"
(the gap after the hook), because take 3 keeps singing that line under the dialogue. The bed is trimmed to the film, with a
fade-out at the end. It also writes the sung line as a caption-only line (audio/out/v2/song_lines.json; its word times come from
Scribe on the vocal stem).

    python scripts/audio/song_bed.py --version v2
"""
import json, pathlib, sys
import numpy as np, soundfile as sf
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from version import OUT, TIMINGS, SUFFIX  # noqa: E402
ROOT = HERE.parent.parent
ST = ROOT / "audio/song/stems/htdemucs/song_v2_take3"
inst, sr = sf.read(ST / "no_vocals.wav", dtype="float64")
voc, _ = sf.read(ST / "vocals.wav", dtype="float64")
total = json.loads(TIMINGS.read_text(encoding="utf-8"))["total"]
V0, V1 = 5.98, 9.86                                   # the sung phrase, with breath room (word times: aaj 6.14 ... muqabla 9.66)
n = len(inst)
g = np.zeros(n)
i0, i1 = int(V0 * sr), int(V1 * sr)
g[i0:i1] = 1.0
f = int(0.06 * sr)
g[i0:i0 + f] = np.linspace(0, 1, f)
g[i1 - f:i1] = np.linspace(1, 0, f)
bed = inst + voc * g[:, None]
N = int(total * sr)
bed = bed[:N] if len(bed) >= N else np.vstack([bed, np.zeros((N - len(bed), bed.shape[1]))])
fo = int(1.4 * sr)
bed[-fo:] *= (0.2 + 0.8 * np.linspace(1, 0, fo) ** 1.5)[:, None]
out = ROOT / f"public/audio/song_bed{SUFFIX}.wav"
sf.write(out, bed.astype(np.float32), sr, subtype="FLOAT")
words = [("Aaj", 6.14, 6.36), ("ki", 6.6, 6.82), ("mehfil", 6.9, 7.74), ("mein,", 7.82, 8.0), ("muqabla!", 8.1, 9.66)]
ph = [{"cap": "Aaj ki mehfil mein,", "t0": 6.14, "t1": 8.0, "words": [{"w": w, "t0": a, "t1": b} for w, a, b in words[:4]]},
      {"cap": "muqabla!", "t0": 8.1, "t1": 9.66, "words": [{"w": w, "t0": a, "t1": b} for w, a, b in words[4:]]}]
(OUT / "song_lines.json").write_text(json.dumps([{"id": "s1", "who": "song", "scene": "song", "start": 6.14, "end": 9.66, "dur": 3.52,
                                                  "phrases": ph}], ensure_ascii=False, indent=1), encoding="utf-8")
print("bed:", out, f"{N / sr:.2f} s;  sung line s1 6.14-9.66")
