"""Instant voice clone of the Frames of Deen narrator (projects/frames-of-deen/delivery/Voiceover.wav, which is Kokoro-82M
bm_george, Apache-2.0) on the user's ElevenLabs account, as the user asked ("clone in the voice from the earlier reel").
Silences are cut out first, so the clone hears only speech. Writes audio/voice/voice.json (voice id, not a secret).
Key: HKCU ELEVENLABS_API_KEY, never printed.
    python -X utf8 -P scripts/audio/clone_voice.py
"""
import json, os, pathlib, subprocess, sys, uuid, urllib.request
import numpy as np, soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT.parent / "frames-of-deen/delivery/Voiceover.wav"
OUT = ROOT / "audio/voice"; OUT.mkdir(parents=True, exist_ok=True)


def key():
    k = None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h: k = winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0]
    except OSError: pass
    k = (k or os.environ.get("ELEVENLABS_API_KEY") or "").strip()
    if not k: sys.exit("ELEVENLABS_API_KEY is not set")
    return k


x, sr = sf.read(SRC, dtype="float32")
if x.ndim > 1: x = x.mean(1)
hop = int(0.02 * sr); n = len(x) // hop
rms = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
on = rms > 10 ** (-45 / 20)
on = np.convolve(on.astype(float), np.ones(9), "same") > 0          # keep 80 ms around speech
segs, cur = [], None
for i, v in enumerate(on):
    if v and cur is None: cur = i
    if not v and cur is not None: segs.append((cur, i)); cur = None
if cur is not None: segs.append((cur, n))
gap = np.zeros(int(0.35 * sr), np.float32)
speech = np.concatenate(sum([[x[a * hop:b * hop], gap] for a, b in segs], []))
clip = OUT / "clone_source_speech.wav"; sf.write(clip, speech, sr, subtype="PCM_16")
print(f"source {len(x)/sr:.1f} s -> speech {len(speech)/sr:.1f} s in {len(segs)} pieces")

b = uuid.uuid4().hex
fields = {"name": "Frames of Deen narrator (clone of Kokoro bm_george)",
          "description": "Clone of the Frames of Deen 'Ramadan Is Calling' narration (Kokoro-82M bm_george, Apache-2.0).",
          "remove_background_noise": "false"}
body = b"".join(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode() for k, v in fields.items())
body += f"--{b}\r\nContent-Disposition: form-data; name=\"files\"; filename=\"{clip.name}\"\r\nContent-Type: audio/wav\r\n\r\n".encode() + clip.read_bytes() + f"\r\n--{b}--\r\n".encode()
req = urllib.request.Request("https://api.elevenlabs.io/v1/voices/add", data=body, headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={b}"})
try:
    r = json.loads(urllib.request.urlopen(req, timeout=180).read())
except urllib.error.HTTPError as e:
    sys.exit(f"clone failed: {e.code} {e.read().decode(errors='replace')[:300]}")
(OUT / "voice.json").write_text(json.dumps({"voice_id": r["voice_id"], "name": fields["name"], "source": str(SRC.relative_to(ROOT.parent.parent)), "speech_seconds": round(len(speech) / sr, 1)}, indent=1))
print("voice ->", r["voice_id"])
