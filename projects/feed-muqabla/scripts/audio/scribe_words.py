"""Scribe speech-to-text with word times (ElevenLabs, scribe_v1, Hindi). Key from HKCU via vo.key(), never printed."""
import json, pathlib, subprocess, sys, uuid, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from vo import key  # noqa: E402

CRLF = "\r\n"


def scribe(path):
    """-> (text, [{"t0", "t1", "w"}]) for any audio file ffmpeg can read."""
    wav = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-f", "wav", "-ac", "1", "pipe:1"], capture_output=True, check=True).stdout
    bd = uuid.uuid4().hex
    parts = [f"--{bd}", 'Content-Disposition: form-data; name="model_id"', "", "scribe_v1",
             f"--{bd}", 'Content-Disposition: form-data; name="language_code"', "", "hin",
             f"--{bd}", 'Content-Disposition: form-data; name="file"; filename="t.wav"', "Content-Type: audio/wav", "", ""]
    body = CRLF.join(parts).encode() + wav + (CRLF + f"--{bd}--" + CRLF).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body,
                                 headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={bd}"})
    d = json.loads(urllib.request.urlopen(req, timeout=300).read())
    return d.get("text", ""), [{"t0": w["start"], "t1": w["end"], "w": w["text"]} for w in d.get("words", []) if w.get("type") == "word"]
