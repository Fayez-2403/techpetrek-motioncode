"""ElevenLabs Scribe read-back of every VO line (the main STT check; faster-whisper in stt_check.py is the second opinion).
Key: HKCU ELEVENLABS_API_KEY, read from the registry first, never printed.
    python -X utf8 -P scripts/audio/scribe_check.py [--only id,id]
"""
import json, os, pathlib, sys, uuid, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
LANG = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "hi"
LINESF = sys.argv[sys.argv.index("--lines") + 1] if "--lines" in sys.argv else "scripts/audio/vo_lines.json"
VODIR = sys.argv[sys.argv.index("--vo") + 1] if "--vo" in sys.argv else "audio/vo"
only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None


def key():
    k = None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h: k = winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0]
    except OSError: pass
    return (k or os.environ.get("ELEVENLABS_API_KEY") or "").strip()


def scribe(path):
    b = uuid.uuid4().hex; data = path.read_bytes()
    body = b"".join([f"--{b}\r\nContent-Disposition: form-data; name=\"model_id\"\r\n\r\nscribe_v1\r\n".encode(),
                     f"--{b}\r\nContent-Disposition: form-data; name=\"language_code\"\r\n\r\nhi\r\n".encode(),
                     f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{path.name}\"\r\nContent-Type: audio/wav\r\n\r\n".encode(), data, f"\r\n--{b}--\r\n".encode()])
    req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body, headers={"xi-api-key": key(), "Content-Type": f"multipart/form-data; boundary={b}"})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())["text"]


for l in json.loads((ROOT / LINESF).read_text(encoding="utf-8"))["lines"]:
    l.setdefault("caption", " ".join(c.get("ur") or c.get("hi", "") for c in l.get("chunks", [])))
    if only and l["id"] not in only: continue
    print(f"{l['id']:9s} heard: {scribe(ROOT / VODIR / f"{l['id']}.wav")}\n          wrote: {l.get('roman') or l.get('caption')}")
