"""Scribe read-back of a whole mix (voice under the nasheed and foley): does every line still come through?
    python -X utf8 -P scripts/audio/mix_scribe.py audio/mix_ur_m.wav --lang ur     -> prints the transcript, writes <mix>.scribe.txt
Key: HKCU ELEVENLABS_API_KEY via song.key(), never printed.
"""
import json, pathlib, subprocess, sys, uuid, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from song import key
mix = pathlib.Path(sys.argv[1]); lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "en"
mp3 = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mix), "-ac", "1", "-b:a", "96k", "-f", "mp3", "-"], capture_output=True, check=True).stdout
b = uuid.uuid4().hex
body = (f"--{b}\r\nContent-Disposition: form-data; name=\"model_id\"\r\n\r\nscribe_v1\r\n--{b}\r\nContent-Disposition: form-data; name=\"language_code\"\r\n\r\n{lang}\r\n"
        f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"mix.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n").encode() + mp3 + f"\r\n--{b}--\r\n".encode()
req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body, headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={b}"})
with urllib.request.urlopen(req, timeout=600) as r: txt = json.loads(r.read())["text"]
mix.with_suffix(".scribe.txt").write_text(txt, encoding="utf-8"); print(txt)
