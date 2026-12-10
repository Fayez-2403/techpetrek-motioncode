"""Scribe read-back of each nasheed section (sung words where planned, none under the narration).
    python -X utf8 -P scripts/audio/song_check.py audio/song/nasheed_1.mp3
"""
import json, pathlib, subprocess, sys, uuid, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from song import key, ROOT  # noqa
src = ROOT / sys.argv[1]
plan = json.loads(src.with_suffix(".plan.json").read_text())
cuts = plan["cuts"]; names = [s["section_name"] for s in plan["plan"]["sections"]]
tmp = ROOT / "audio/song/_seg.wav"
for n, a, b in zip(names, cuts[:-1], cuts[1:]):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", str(src), "-ac", "1", "-ar", "16000", str(tmp)], check=True)
    bd = uuid.uuid4().hex
    body = b"".join([f"--{bd}\r\nContent-Disposition: form-data; name=\"model_id\"\r\n\r\nscribe_v1\r\n".encode(),
                     f"--{bd}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"s.wav\"\r\nContent-Type: audio/wav\r\n\r\n".encode(), tmp.read_bytes(), f"\r\n--{bd}--\r\n".encode()])
    r = json.loads(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body, headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={bd}"}), timeout=120).read())
    print(f"{a:6.2f}-{b:6.2f} {n:26s} [{r.get('language_code')}] {r['text'][:300]!r}")
tmp.unlink()
